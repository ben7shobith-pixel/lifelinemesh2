import { describe, expect, it } from 'vitest';
import {
  createInitialDepots,
  INITIAL_NODES,
} from '../../src/data/hyderabadScenario';
import { stepFleet } from '../../src/engine/fleetTracker';
import {
  applyMutualAidRestock,
  reconcileConflictingStock,
  releaseDepotStock,
  reserveDepotStock,
} from '../../src/engine/inventoryLedger';
import type { VehicleState } from '../../src/types/domain';

describe('TEST-UNIT-02, TEST-UNIT-03 & TEST-EDGE-01: Inventory Ledger & Fleet Tracker', () => {
  it('performs atomic reserve, release rollback, and conservative reconciliation (TEST-UNIT-02, TEST-UNIT-03)', () => {
    const depots = createInitialDepots();
    const res1 = reserveDepotStock(depots, 'D1', { coldChain: 5, medical: 10, food: 0 });
    expect(res1.ok).toBe(true);
    if (!res1.ok) return;

    expect(res1.value['D1']?.available.coldChain).toBe(15);
    expect(res1.value['D1']?.reserved.coldChain).toBe(5);

    const rel = releaseDepotStock(res1.value, 'D1', { coldChain: 5, medical: 10, food: 0 });
    expect(rel.ok).toBe(true);
    if (!rel.ok) return;
    expect(rel.value['D1']?.available.coldChain).toBe(20);
    expect(rel.value['D1']?.reserved.coldChain).toBe(0);

    const rec = reconcileConflictingStock(rel.value, 'D1', {
      coldChain: 12,
      medical: 50,
      food: 40,
    });
    expect(rec.ok).toBe(true);
    if (!rec.ok) return;
    expect(rec.value['D1']?.available.coldChain).toBe(12);
    expect(rec.value['D1']?.available.medical).toBe(40);
    expect(rec.value['D1']?.conflictDetected).toBe(true);

    const restocked = applyMutualAidRestock(rec.value, 'D3', 'coldChain', 12);
    expect(restocked['D3']?.available.coldChain).toBe(12);
  });

  it('flags dead-reckoning when GPS heartbeat is stale > 8 sim-min (TEST-EDGE-01)', () => {
    const nodesById = Object.fromEntries(INITIAL_NODES.map((n) => [n.id, n]));
    const vehicle: VehicleState = {
      id: 'T1',
      callsign: 'Reefer-1',
      type: 'refrigerated_truck',
      mode: 'road',
      capacity: 30,
      coldChainCapable: true,
      fuelPct: 100,
      speedKmh: 38,
      homeNodeId: 'D1',
      currentNodeId: 'D1',
      targetNodeId: null,
      sourceDepotId: null,
      routeNodeIds: [],
      routeEdgeIds: [],
      edgeIndex: 0,
      edgeProgress: 0,
      cargo: { coldChain: 0, medical: 0, food: 0 },
      status: 'idle',
      activeOrderId: null,
      lastGpsSimMinute: 0,
      deadReckoning: false,
      etaMin: 0,
      x: 420,
      y: 95,
    };

    const res = stepFleet([vehicle], nodesById, {}, 10, 2, 'T1');
    expect(res.newlyStaleVehicleIds).toContain('T1');
    expect(res.vehicles[0]?.deadReckoning).toBe(true);
  });
});
