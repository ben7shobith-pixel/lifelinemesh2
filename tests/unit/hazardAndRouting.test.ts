import { describe, expect, it } from 'vitest';
import { INITIAL_EDGES } from '../../src/data/hyderabadScenario';
import {
  computeClosureExpiryMin,
  computeFloodSeverity,
  evaluateEdgeHazard,
} from '../../src/engine/hazardModel';
import { findSafeRoute, RouteCache } from '../../src/solver/routeSolver';

describe('TEST-UNIT-01 & TEST-EDGE-03 & TEST-EDGE-04: Hazard Model & Expiry-Window Route Solver', () => {
  it('computes rising flood severity and earlier closure expiry under weather outage (TEST-EDGE-03)', () => {
    const bridge = INITIAL_EDGES.find((e) => e.id === 'E_BN_BS');
    expect(bridge).toBeDefined();
    if (!bridge) return;

    expect(computeFloodSeverity(80)).toBeGreaterThan(computeFloodSeverity(10));

    const normalExpiry = computeClosureExpiryMin(bridge, 10, false);
    const degradedExpiry = computeClosureExpiryMin(bridge, 10, true);
    const normalHazard = evaluateEdgeHazard(bridge, 10, false);
    const degradedHazard = evaluateEdgeHazard(bridge, 10, true);

    expect(degradedHazard.uncertainty - normalHazard.uncertainty).toBeCloseTo(0.15, 5);
    expect(degradedExpiry).toBeLessThanOrEqual(normalExpiry);
  });

  it('rejects routes violating the expiry safety margin (TEST-UNIT-01)', () => {
    const cache = new RouteCache();
    const res = findSafeRoute(
      'BN',
      'BS',
      { mode: 'road', speedKmh: 36, fuelPct: 100 },
      INITIAL_EDGES,
      80,
      false,
      cache,
    );
    expect(res.edgeIds).not.toContain('E_BN_BS');

    const bridgeOnly = INITIAL_EDGES.filter((e) => e.id === 'E_BN_BS');
    const directRes = findSafeRoute(
      'BN',
      'BS',
      { mode: 'road', speedKmh: 36, fuelPct: 100 },
      bridgeOnly,
      80,
      false,
      new RouteCache(),
    );
    expect(directRes.feasible).toBe(false);
  });

  it('enforces multimodal filtering so Z6 Nandigama is only reachable by water or air (TEST-EDGE-04)', () => {
    const cache = new RouteCache();
    const roadAttempt = findSafeRoute(
      'H',
      'Z6',
      { mode: 'road', speedKmh: 36, fuelPct: 100 },
      INITIAL_EDGES,
      0,
      false,
      cache,
    );
    const waterAttempt = findSafeRoute(
      'H',
      'Z6',
      { mode: 'water', speedKmh: 24, fuelPct: 100 },
      INITIAL_EDGES,
      0,
      false,
      cache,
    );
    const airAttempt = findSafeRoute(
      'H',
      'Z6',
      { mode: 'air', speedKmh: 58, fuelPct: 100 },
      INITIAL_EDGES,
      0,
      false,
      cache,
    );

    expect(roadAttempt.feasible).toBe(false);
    expect(waterAttempt.feasible).toBe(true);
    expect(airAttempt.feasible).toBe(true);
  });
});
