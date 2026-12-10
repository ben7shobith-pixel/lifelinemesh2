import {
  BASE_SAFETY_MARGIN_MIN,
  DEGRADED_SAFETY_MARGIN_MIN,
  evaluateAllEdgeHazards,
} from '../engine/hazardModel';
import type {
  EdgeHazardSnapshot,
  GraphEdge,
  TransportMode,
  VehicleState,
} from '../types/domain';
import { MinHeap } from './minHeap';

export interface RouteSolution {
  readonly feasible: boolean;
  readonly nodeIds: readonly string[];
  readonly edgeIds: readonly string[];
  readonly totalCost: number;
  readonly totalDistanceKm: number;
  readonly etaMin: number;
  readonly maxRisk: number;
  readonly minExpiryMargin: number;
  readonly projectedArrivalFuel: number;
  readonly rejectionReason?: string;
}

interface AdjacencyEntry {
  readonly edge: GraphEdge;
  readonly neighborId: string;
}

export class RouteCache {
  private currentVersionKey = '';
  private hazards: Record<string, EdgeHazardSnapshot> = {};
  private routeMemo = new Map<string, RouteSolution>();

  static buildVersionKey(
    simMinute: number,
    edges: readonly GraphEdge[],
    weatherDegraded: boolean,
  ): string {
    const bucket = Math.floor(simMinute / 5);
    let closedMask = 0;
    for (let i = 0; i < edges.length; i += 1) {
      if (edges[i]?.closed) {
        closedMask |= 1 << (i % 30);
      }
    }
    return `${bucket}:${closedMask}:${weatherDegraded ? 1 : 0}`;
  }

  getHazards(
    simMinute: number,
    edges: readonly GraphEdge[],
    weatherDegraded: boolean,
  ): Record<string, EdgeHazardSnapshot> {
    const key = RouteCache.buildVersionKey(simMinute, edges, weatherDegraded);
    if (key !== this.currentVersionKey) {
      this.currentVersionKey = key;
      this.hazards = evaluateAllEdgeHazards(edges, simMinute, weatherDegraded);
      this.routeMemo.clear();
    }
    return this.hazards;
  }

  getMemoizedRoute(routeKey: string): RouteSolution | undefined {
    return this.routeMemo.get(routeKey);
  }

  setMemoizedRoute(routeKey: string, solution: RouteSolution): void {
    this.routeMemo.set(routeKey, solution);
  }

  invalidate(): void {
    this.currentVersionKey = '';
    this.routeMemo.clear();
  }
}

export function findSafeRoute(
  fromNodeId: string,
  toNodeId: string,
  vehicle: Pick<VehicleState, 'mode' | 'speedKmh' | 'fuelPct'>,
  edges: readonly GraphEdge[],
  simMinute: number,
  weatherDegraded: boolean,
  cache: RouteCache,
  ignoreExpiryWindow = false,
): RouteSolution {
  if (fromNodeId === toNodeId) {
    return {
      feasible: true,
      nodeIds: [fromNodeId],
      edgeIds: [],
      totalCost: 0,
      totalDistanceKm: 0,
      etaMin: 0,
      maxRisk: 0,
      minExpiryMargin: Number.POSITIVE_INFINITY,
      projectedArrivalFuel: vehicle.fuelPct,
    };
  }

  const hazards = cache.getHazards(simMinute, edges, weatherDegraded);
  const memoKey = `${fromNodeId}->${toNodeId}:${vehicle.mode}:${vehicle.speedKmh}:${ignoreExpiryWindow ? 'naive' : 'safe'}`;
  const cached = cache.getMemoizedRoute(memoKey);
  if (cached) {
    const fuelBurn = cached.totalDistanceKm * (vehicle.mode === 'air' ? 1.1 : 0.75);
    return {
      ...cached,
      projectedArrivalFuel: Math.max(0, vehicle.fuelPct - fuelBurn),
    };
  }

  const safetyMargin = weatherDegraded
    ? DEGRADED_SAFETY_MARGIN_MIN
    : BASE_SAFETY_MARGIN_MIN;

  const adj = new Map<string, AdjacencyEntry[]>();
  for (const edge of edges) {
    if (edge.mode !== vehicle.mode || edge.closed) continue;
    const listA = adj.get(edge.from) ?? [];
    listA.push({ edge, neighborId: edge.to });
    adj.set(edge.from, listA);

    const listB = adj.get(edge.to) ?? [];
    listB.push({ edge, neighborId: edge.from });
    adj.set(edge.to, listB);
  }

  const distCost = new Map<string, number>();
  const elapsedMin = new Map<string, number>();
  const distKm = new Map<string, number>();
  const maxRiskMap = new Map<string, number>();
  const minMarginMap = new Map<string, number>();
  const prevNode = new Map<string, string>();
  const prevEdge = new Map<string, GraphEdge>();

  const heap = new MinHeap<string>();
  distCost.set(fromNodeId, 0);
  elapsedMin.set(fromNodeId, 0);
  distKm.set(fromNodeId, 0);
  maxRiskMap.set(fromNodeId, 0);
  minMarginMap.set(fromNodeId, Number.POSITIVE_INFINITY);
  heap.push(0, fromNodeId);

  const kmPerMin = vehicle.speedKmh / 60;

  while (heap.size > 0) {
    const current = heap.pop();
    if (!current) break;
    const u = current.value;
    if (current.key > (distCost.get(u) ?? Number.POSITIVE_INFINITY)) continue;
    if (u === toNodeId) break;

    const neighbors = adj.get(u) ?? [];
    const uElapsed = elapsedMin.get(u) ?? 0;
    const uCost = distCost.get(u) ?? 0;
    const uKm = distKm.get(u) ?? 0;
    const uMaxRisk = maxRiskMap.get(u) ?? 0;
    const uMinMargin = minMarginMap.get(u) ?? Number.POSITIVE_INFINITY;

    for (const { edge, neighborId } of neighbors) {
      const hazard = hazards[edge.id];
      if (!hazard || !hazard.passable) continue;

      const edgeTravelMin = edge.lengthKm / kmPerMin;
      const etaExitMin = simMinute + uElapsed + edgeTravelMin;
      const expiryMargin = hazard.closureExpiryMin - etaExitMin;

      if (!ignoreExpiryWindow && etaExitMin + safetyMargin >= hazard.closureExpiryMin) {
        continue;
      }

      const nextCost = uCost + (ignoreExpiryWindow ? edgeTravelMin : hazard.cost);
      if (nextCost < (distCost.get(neighborId) ?? Number.POSITIVE_INFINITY)) {
        distCost.set(neighborId, nextCost);
        elapsedMin.set(neighborId, uElapsed + edgeTravelMin);
        distKm.set(neighborId, uKm + edge.lengthKm);
        maxRiskMap.set(neighborId, Math.max(uMaxRisk, hazard.totalRisk));
        minMarginMap.set(neighborId, Math.min(uMinMargin, expiryMargin));
        prevNode.set(neighborId, u);
        prevEdge.set(neighborId, edge);
        heap.push(nextCost, neighborId);
      }
    }
  }

  if (!prevNode.has(toNodeId)) {
    const infeasible: RouteSolution = {
      feasible: false,
      nodeIds: [],
      edgeIds: [],
      totalCost: Number.POSITIVE_INFINITY,
      totalDistanceKm: 0,
      etaMin: Number.POSITIVE_INFINITY,
      maxRisk: 1,
      minExpiryMargin: -1,
      projectedArrivalFuel: vehicle.fuelPct,
      rejectionReason: `No safe ${vehicle.mode} route from ${fromNodeId} to ${toNodeId} within expiry window`,
    };
    cache.setMemoizedRoute(memoKey, infeasible);
    return infeasible;
  }

  const nodeIds: string[] = [];
  const edgeIds: string[] = [];
  let cursor: string | undefined = toNodeId;
  while (cursor) {
    nodeIds.push(cursor);
    const e = prevEdge.get(cursor);
    if (e) edgeIds.push(e.id);
    cursor = prevNode.get(cursor);
  }
  nodeIds.reverse();
  edgeIds.reverse();

  const totalDistanceKm = distKm.get(toNodeId) ?? 0;
  const fuelBurn = totalDistanceKm * (vehicle.mode === 'air' ? 1.1 : 0.75);

  const solution: RouteSolution = {
    feasible: true,
    nodeIds,
    edgeIds,
    totalCost: distCost.get(toNodeId) ?? 0,
    totalDistanceKm,
    etaMin: Math.ceil(elapsedMin.get(toNodeId) ?? 0),
    maxRisk: maxRiskMap.get(toNodeId) ?? 0,
    minExpiryMargin: minMarginMap.get(toNodeId) ?? Number.POSITIVE_INFINITY,
    projectedArrivalFuel: Math.max(0, vehicle.fuelPct - fuelBurn),
  };

  cache.setMemoizedRoute(memoKey, solution);
  return solution;
}

export function canReachMode(mode: TransportMode, zoneId: string): boolean {
  if (zoneId === 'Z6') {
    return mode === 'water' || mode === 'air';
  }
  return true;
}
