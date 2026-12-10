import { totalCargoUnits } from '../engine/inventoryLedger';
import type {
  AwardRecord,
  Bid,
  CallForProposals,
  CargoBundle,
  CooldownBan,
  DepotInventory,
  GraphEdge,
  GuardianHold,
  VehicleState,
  ZoneDemand,
} from '../types/domain';
import { findSafeRoute, type RouteCache } from './routeSolver';

export const GUARDIAN_RISK_THRESHOLD = 0.50;
export const GUARDIAN_EXPIRY_MARGIN_MIN = 12;
export const GUARDIAN_FUEL_MIN_PCT = 15;

export function buildCallForProposals(
  zones: Readonly<Record<string, ZoneDemand>>,
  simMinute: number,
): CallForProposals[] {
  const cfps: CallForProposals[] = [];

  for (const zone of Object.values(zones)) {
    const unmet: CargoBundle = {
      coldChain: Math.max(0, zone.required.coldChain - zone.delivered.coldChain - zone.inTransit.coldChain),
      medical: Math.max(0, zone.required.medical - zone.delivered.medical - zone.inTransit.medical),
      food: Math.max(0, zone.required.food - zone.delivered.food - zone.inTransit.food),
    };
    if (totalCargoUnits(unmet) <= 0) continue;

    cfps.push({
      orderId: `ORD-${zone.nodeId}-${simMinute}`,
      zoneId: zone.nodeId,
      priority: zone.priority,
      vulnerableCount: zone.vulnerableCount,
      requested: unmet,
      issuedAtSimMin: simMinute,
    });
  }

  cfps.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    if (b.vulnerableCount !== a.vulnerableCount) return b.vulnerableCount - a.vulnerableCount;
    return b.requested.coldChain - a.requested.coldChain;
  });

  return cfps;
}

function allocateCargoForVehicle(
  requested: CargoBundle,
  available: CargoBundle,
  vehicle: VehicleState,
): CargoBundle {
  const maxCold = vehicle.coldChainCapable
    ? Math.min(requested.coldChain, available.coldChain, vehicle.capacity)
    : 0;
  let remainingCap = vehicle.capacity - maxCold;
  const maxMed = Math.min(requested.medical, available.medical, remainingCap);
  remainingCap -= maxMed;
  const maxFood = Math.min(requested.food, available.food, remainingCap);

  return {
    coldChain: maxCold,
    medical: maxMed,
    food: maxFood,
  };
}

export function evaluateGuardianGate(
  bid: Bid,
  simMinute: number,
): GuardianHold | null {
  const reasons: string[] = [];

  if (bid.maxRisk >= GUARDIAN_RISK_THRESHOLD) {
    reasons.push(`Route flood risk ${(bid.maxRisk * 100).toFixed(0)}% >= 50% threshold`);
  }
  if (bid.minExpiryMargin < GUARDIAN_EXPIRY_MARGIN_MIN) {
    reasons.push(`Route expiry margin ${bid.minExpiryMargin.toFixed(1)} min < 12 min safety buffer`);
  }
  if (bid.projectedArrivalFuel < GUARDIAN_FUEL_MIN_PCT) {
    reasons.push(`Projected arrival fuel ${bid.projectedArrivalFuel.toFixed(0)}% < 15% reserve`);
  }
  if (bid.coldChainThermalRisk) {
    reasons.push('Cold-chain thermal excursion risk on non-refrigerated carrier');
  }

  if (reasons.length === 0) return null;

  return {
    holdId: `HOLD-${bid.orderId}-${bid.vehicleId}`,
    orderId: bid.orderId,
    bid,
    reasons,
    createdAtSimMin: simMinute,
    status: 'pending',
    rationale: `Guardian intercepted ${bid.vehicleId} -> ${bid.zoneId}: ${reasons.join('; ')}.`,
  };
}

export function runContractNetCycle(params: {
  cfp: CallForProposals;
  depots: Readonly<Record<string, DepotInventory>>;
  vehicles: readonly VehicleState[];
  edges: readonly GraphEdge[];
  simMinute: number;
  weatherDegraded: boolean;
  cache: RouteCache;
  bans: readonly CooldownBan[];
}): { award: AwardRecord | null; hold: GuardianHold | null; rejectedBids: Bid[] } {
  const { cfp, depots, vehicles, edges, simMinute, weatherDegraded, cache, bans } = params;

  const feasibleBids: Bid[] = [];
  const rejectedBids: Bid[] = [];

  const idleVehicles = vehicles.filter((v) => v.status === 'idle');

  for (const vehicle of idleVehicles) {
    const isBanned = bans.some(
      (b) =>
        b.vehicleId === vehicle.id &&
        b.zoneId === cfp.zoneId &&
        b.expiresAtSimMin > simMinute,
    );
    if (isBanned) {
      rejectedBids.push({
        bidId: `BID-${cfp.orderId}-${vehicle.id}-BAN`,
        orderId: cfp.orderId,
        depotId: vehicle.currentNodeId,
        vehicleId: vehicle.id,
        zoneId: cfp.zoneId,
        cargo: { coldChain: 0, medical: 0, food: 0 },
        etaMin: Number.POSITIVE_INFINITY,
        maxRisk: 1,
        minExpiryMargin: 0,
        projectedArrivalFuel: vehicle.fuelPct,
        coldChainThermalRisk: false,
        compositeScore: Number.POSITIVE_INFINITY,
        routeNodeIds: [],
        routeEdgeIds: [],
        rejectedReason: 'Cooldown ban after Commander veto',
      });
      continue;
    }

    for (const depot of Object.values(depots)) {
      if (!depot.online) continue;
      if (totalCargoUnits(depot.available) <= 0) continue;

      const cargo = allocateCargoForVehicle(cfp.requested, depot.available, vehicle);
      const units = totalCargoUnits(cargo);
      if (units <= 0) continue;

      // Vehicles pick up from their current node if it's the depot, or transit to depot first
      const pickupRoute = findSafeRoute(
        vehicle.currentNodeId,
        depot.nodeId,
        vehicle,
        edges,
        simMinute,
        weatherDegraded,
        cache,
      );
      if (!pickupRoute.feasible) {
        rejectedBids.push({
          bidId: `BID-${cfp.orderId}-${vehicle.id}-${depot.nodeId}`,
          orderId: cfp.orderId,
          depotId: depot.nodeId,
          vehicleId: vehicle.id,
          zoneId: cfp.zoneId,
          cargo,
          etaMin: Number.POSITIVE_INFINITY,
          maxRisk: 1,
          minExpiryMargin: -1,
          projectedArrivalFuel: vehicle.fuelPct,
          coldChainThermalRisk: false,
          compositeScore: Number.POSITIVE_INFINITY,
          routeNodeIds: [],
          routeEdgeIds: [],
          rejectedReason: pickupRoute.rejectionReason ?? 'Cannot reach depot',
        });
        continue;
      }

      const deliveryRoute = findSafeRoute(
        depot.nodeId,
        cfp.zoneId,
        {
          mode: vehicle.mode,
          speedKmh: vehicle.speedKmh,
          fuelPct: pickupRoute.projectedArrivalFuel,
        },
        edges,
        simMinute + pickupRoute.etaMin,
        weatherDegraded,
        cache,
      );

      if (!deliveryRoute.feasible) {
        rejectedBids.push({
          bidId: `BID-${cfp.orderId}-${vehicle.id}-${depot.nodeId}`,
          orderId: cfp.orderId,
          depotId: depot.nodeId,
          vehicleId: vehicle.id,
          zoneId: cfp.zoneId,
          cargo,
          etaMin: Number.POSITIVE_INFINITY,
          maxRisk: 1,
          minExpiryMargin: -1,
          projectedArrivalFuel: pickupRoute.projectedArrivalFuel,
          coldChainThermalRisk: false,
          compositeScore: Number.POSITIVE_INFINITY,
          routeNodeIds: [],
          routeEdgeIds: [],
          rejectedReason: deliveryRoute.rejectionReason ?? 'No safe delivery route',
        });
        continue;
      }

      const combinedNodeIds = [
        ...pickupRoute.nodeIds,
        ...deliveryRoute.nodeIds.slice(1),
      ];
      const combinedEdgeIds = [
        ...pickupRoute.edgeIds,
        ...deliveryRoute.edgeIds,
      ];
      const totalEta = pickupRoute.etaMin + deliveryRoute.etaMin;
      const maxRisk = Math.max(pickupRoute.maxRisk, deliveryRoute.maxRisk);
      const minMargin = Math.min(
        pickupRoute.minExpiryMargin,
        deliveryRoute.minExpiryMargin,
      );

      // Lower compositeScore is better: favors fast ETA, low risk, high cargo fill, and cold-chain match
      const coldChainThermalRisk = cargo.coldChain > 0 && !vehicle.coldChainCapable;
      const fillBonus = units * 1.4 + cargo.coldChain * 2.5;
      const compositeScore = totalEta + maxRisk * 45 - fillBonus;

      feasibleBids.push({
        bidId: `BID-${cfp.orderId}-${vehicle.id}-${depot.nodeId}`,
        orderId: cfp.orderId,
        depotId: depot.nodeId,
        vehicleId: vehicle.id,
        zoneId: cfp.zoneId,
        cargo,
        etaMin: totalEta,
        maxRisk,
        minExpiryMargin: minMargin,
        projectedArrivalFuel: deliveryRoute.projectedArrivalFuel,
        coldChainThermalRisk,
        compositeScore,
        routeNodeIds: combinedNodeIds,
        routeEdgeIds: combinedEdgeIds,
      });
    }
  }

  if (feasibleBids.length === 0) {
    return { award: null, hold: null, rejectedBids };
  }

  feasibleBids.sort((a, b) => a.compositeScore - b.compositeScore);
  const winningBid = feasibleBids[0];
  if (!winningBid) {
    return { award: null, hold: null, rejectedBids };
  }

  const losingBids = feasibleBids.slice(1).map((b) => ({
    ...b,
    rejectedReason: `Outscored by ${winningBid.vehicleId} (${winningBid.compositeScore.toFixed(1)} vs ${b.compositeScore.toFixed(1)})`,
  }));

  const hold = evaluateGuardianGate(winningBid, simMinute);

  const award: AwardRecord = {
    orderId: cfp.orderId,
    winningBid,
    rejectedBids: [...losingBids, ...rejectedBids].slice(0, 6),
    simMinute,
    guardianHoldId: hold ? hold.holdId : null,
  };

  return { award, hold, rejectedBids };
}
