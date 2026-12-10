import type {
  GraphEdge,
  GraphNode,
  VehicleState,
} from '../types/domain';

export const GPS_STALE_THRESHOLD_MIN = 8;

export interface FleetStepResult {
  readonly vehicles: VehicleState[];
  readonly arrivedVehicles: VehicleState[];
  readonly newlyStaleVehicleIds: string[];
}

/**
 * Advances active vehicles along their assigned route edges for `deltaMin` simulation minutes.
 * Handles fuel burn, GPS staleness detection (> 8 sim-min -> dead-reckoning), and position interpolation.
 */
export function stepFleet(
  vehicles: readonly VehicleState[],
  nodesById: Readonly<Record<string, GraphNode>>,
  edgesById: Readonly<Record<string, GraphEdge>>,
  simMinute: number,
  deltaMin: number,
  frozenGpsVehicleId: string | null,
): FleetStepResult {
  const arrivedVehicles: VehicleState[] = [];
  const newlyStaleVehicleIds: string[] = [];

  const nextVehicles = vehicles.map((v): VehicleState => {
    const isFrozen = frozenGpsVehicleId === v.id;
    const lastGpsSimMinute = isFrozen ? v.lastGpsSimMinute : simMinute;
    const gpsAge = simMinute - lastGpsSimMinute;
    const deadReckoning = gpsAge > GPS_STALE_THRESHOLD_MIN;

    if (deadReckoning && !v.deadReckoning) {
      newlyStaleVehicleIds.push(v.id);
    }

    if (v.status !== 'en_route' && v.status !== 'returning') {
      return {
        ...v,
        lastGpsSimMinute,
        deadReckoning,
      };
    }

    const currentEdgeId = v.routeEdgeIds[v.edgeIndex];
    const currentEdge = currentEdgeId ? edgesById[currentEdgeId] : undefined;

    if (!currentEdge) {
      const targetId = v.targetNodeId ?? v.currentNodeId;
      const targetNode = nodesById[targetId];
      const finished: VehicleState = {
        ...v,
        currentNodeId: targetId,
        targetNodeId: null,
        routeNodeIds: [],
        routeEdgeIds: [],
        edgeIndex: 0,
        edgeProgress: 0,
        etaMin: 0,
        lastGpsSimMinute,
        deadReckoning,
        x: targetNode?.x ?? v.x,
        y: targetNode?.y ?? v.y,
      };
      if (v.status === 'en_route') {
        arrivedVehicles.push(finished);
      }
      return {
        ...finished,
        status: 'idle',
      };
    }

    const kmPerMin = v.speedKmh / 60;
    const distanceMovedKm = kmPerMin * deltaMin;
    const progressDelta = distanceMovedKm / Math.max(0.5, currentEdge.lengthKm);
    const fuelBurn = distanceMovedKm * (v.mode === 'air' ? 1.1 : 0.75);
    const nextFuel = Math.max(0, v.fuelPct - fuelBurn);

    let nextEdgeIndex = v.edgeIndex;
    let nextProgress = v.edgeProgress + progressDelta;

    while (nextProgress >= 1 && nextEdgeIndex < v.routeEdgeIds.length) {
      nextProgress -= 1;
      nextEdgeIndex += 1;
    }

    if (nextEdgeIndex >= v.routeEdgeIds.length) {
      const targetId = v.targetNodeId ?? currentEdge.to;
      const targetNode = nodesById[targetId];
      const completed: VehicleState = {
        ...v,
        currentNodeId: targetId,
        targetNodeId: null,
        routeNodeIds: [],
        routeEdgeIds: [],
        edgeIndex: 0,
        edgeProgress: 0,
        fuelPct: nextFuel,
        etaMin: 0,
        lastGpsSimMinute,
        deadReckoning,
        x: targetNode?.x ?? v.x,
        y: targetNode?.y ?? v.y,
        status: 'idle',
      };
      if (v.status === 'en_route') {
        arrivedVehicles.push(completed);
      }
      return completed;
    }

    const activeEdgeId = v.routeEdgeIds[nextEdgeIndex];
    const activeEdge = (activeEdgeId ? edgesById[activeEdgeId] : undefined) ?? currentEdge;
    const fromNodeId = v.routeNodeIds[nextEdgeIndex] ?? activeEdge.from;
    const toNodeId = v.routeNodeIds[nextEdgeIndex + 1] ?? activeEdge.to;
    const fromNode = nodesById[fromNodeId];
    const toNode = nodesById[toNodeId];

    const interpX =
      fromNode && toNode
        ? fromNode.x + (toNode.x - fromNode.x) * nextProgress
        : v.x;
    const interpY =
      fromNode && toNode
        ? fromNode.y + (toNode.y - fromNode.y) * nextProgress
        : v.y;

    let remainingKm = activeEdge.lengthKm * (1 - nextProgress);
    for (let i = nextEdgeIndex + 1; i < v.routeEdgeIds.length; i += 1) {
      const eid = v.routeEdgeIds[i];
      const e = eid ? edgesById[eid] : undefined;
      if (e) remainingKm += e.lengthKm;
    }

    return {
      ...v,
      currentNodeId: fromNodeId,
      edgeIndex: nextEdgeIndex,
      edgeProgress: nextProgress,
      fuelPct: nextFuel,
      etaMin: Math.ceil(remainingKm / kmPerMin),
      lastGpsSimMinute,
      deadReckoning,
      x: interpX,
      y: interpY,
    };
  });

  return {
    vehicles: nextVehicles,
    arrivedVehicles,
    newlyStaleVehicleIds,
  };
}
