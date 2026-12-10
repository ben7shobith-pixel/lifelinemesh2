import type {
  EdgeHazardSnapshot,
  GraphEdge,
  TransportMode,
} from '../types/domain';

export const MODE_SPEED_KMH: Record<TransportMode, number> = {
  road: 36,
  water: 24,
  air: 58,
};

export const CLOSURE_RISK_THRESHOLD = 0.85;
export const BASE_SAFETY_MARGIN_MIN = 10;
export const DEGRADED_SAFETY_MARGIN_MIN = 15;
export const WEATHER_OUTAGE_UNCERTAINTY_PENALTY = 0.15;

/**
 * Computes flood severity H(t) in [0.1, 0.98] for a given simulation minute.
 * Rises steadily toward peak around simMinute 80-110, then recedes slowly.
 */
export function computeFloodSeverity(simMinute: number): number {
  if (simMinute <= 0) return 0.12;
  const rise = 0.12 + 0.78 * (1 - Math.exp(-simMinute / 55));
  const recession = simMinute > 120 ? (simMinute - 120) * 0.0025 : 0;
  return Math.max(0.1, Math.min(0.96, rise - recession));
}

export function computeEdgeRiskAtSeverity(
  edge: GraphEdge,
  severity: number,
): number {
  return Math.min(0.98, edge.baseRisk + edge.floodSensitivity * severity);
}

export function computeEdgeUncertainty(
  edge: GraphEdge,
  weatherDegraded: boolean,
): number {
  const baseUncertainty = 0.04 + edge.floodSensitivity * 0.06;
  return weatherDegraded
    ? baseUncertainty + WEATHER_OUTAGE_UNCERTAINTY_PENALTY
    : baseUncertainty;
}

/**
 * Earliest future simulation minute when r_e(t) + sigma_e(t) >= 0.85.
 * Returns Infinity if the edge stays below threshold for the next 240 minutes.
 */
export function computeClosureExpiryMin(
  edge: GraphEdge,
  currentSimMin: number,
  weatherDegraded: boolean,
): number {
  if (edge.closed) {
    return currentSimMin;
  }
  const uncertainty = computeEdgeUncertainty(edge, weatherDegraded);
  for (let m = currentSimMin; m <= currentSimMin + 240; m += 1) {
    const severity = computeFloodSeverity(m);
    const risk = computeEdgeRiskAtSeverity(edge, severity);
    if (risk + uncertainty >= CLOSURE_RISK_THRESHOLD) {
      return m;
    }
  }
  return Number.POSITIVE_INFINITY;
}

export function evaluateEdgeHazard(
  edge: GraphEdge,
  simMinute: number,
  weatherDegraded: boolean,
): EdgeHazardSnapshot {
  const severity = computeFloodSeverity(simMinute);
  const risk = computeEdgeRiskAtSeverity(edge, severity);
  const uncertainty = computeEdgeUncertainty(edge, weatherDegraded);
  const totalRisk = Math.min(1, risk + uncertainty);
  const closureExpiryMin = computeClosureExpiryMin(
    edge,
    simMinute,
    weatherDegraded,
  );
  const speedKmPerMin = MODE_SPEED_KMH[edge.mode] / 60;
  const travelMin = edge.lengthKm / speedKmPerMin;
  const cost = travelMin + 150 * Math.pow(totalRisk, 2);
  const passable = !edge.closed && totalRisk < CLOSURE_RISK_THRESHOLD;

  return {
    edgeId: edge.id,
    risk,
    uncertainty,
    totalRisk,
    closureExpiryMin,
    cost,
    passable,
  };
}

export function evaluateAllEdgeHazards(
  edges: readonly GraphEdge[],
  simMinute: number,
  weatherDegraded: boolean,
): Record<string, EdgeHazardSnapshot> {
  const result: Record<string, EdgeHazardSnapshot> = {};
  for (const edge of edges) {
    result[edge.id] = evaluateEdgeHazard(edge, simMinute, weatherDegraded);
  }
  return result;
}
