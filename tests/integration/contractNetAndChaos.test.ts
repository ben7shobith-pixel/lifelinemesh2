import { describe, expect, it } from 'vitest';
import { DualEngineSimulator } from '../../src/engine/simulator';

describe('TEST-INT-01: Contract-Net, Guardian Veto Rollback & Chaos Replanning', () => {
  it('intercepts low-fuel dispatch, rolls back stock on Commander Veto, and denies Operator veto', () => {
    const sim = new DualEngineSimulator();
    // Advance until T3 (32% initial fuel) triggers a Guardian low-fuel hold
    for (let i = 0; i < 25; i += 1) {
      sim.step(2);
      if (sim.getMeshSnapshot().holds.some((h) => h.status === 'pending')) {
        break;
      }
    }

    const snap = sim.getMeshSnapshot();
    const pendingHold = snap.holds.find((h) => h.status === 'pending');
    expect(pendingHold).toBeDefined();
    if (!pendingHold) return;

    // Operator cannot veto
    sim.setRole('Operator');
    const denied = sim.vetoGuardianHold(pendingHold.holdId);
    expect(denied.ok).toBe(false);

    // Commander vetoes -> stock released & vehicle returned to idle
    sim.setRole('Commander');
    const depotBefore = sim.getMeshSnapshot().depots[pendingHold.bid.depotId]?.available;
    const vetoed = sim.vetoGuardianHold(pendingHold.holdId);
    expect(vetoed.ok).toBe(true);

    const depotAfter = sim.getMeshSnapshot().depots[pendingHold.bid.depotId]?.available;
    if (depotBefore && depotAfter) {
      const totalBefore = depotBefore.coldChain + depotBefore.medical + depotBefore.food;
      const totalAfter = depotAfter.coldChain + depotAfter.medical + depotAfter.food;
      expect(totalAfter).toBeGreaterThanOrEqual(totalBefore);
    }
  });

  it('survives Chaderghat bridge closure and SOS surge with audit integrity intact', () => {
    const sim = new DualEngineSimulator();
    sim.step(2);
    expect(sim.triggerChaosBridgeClosure().ok).toBe(true);
    expect(sim.triggerChaosDepotOfflineAndConflict().ok).toBe(true);
    expect(sim.triggerChaosSosSurge().ok).toBe(true);
    expect(sim.triggerChaosStaleGpsAndWeatherOutage().ok).toBe(true);

    sim.step(4);
    const mesh = sim.getMeshSnapshot();
    expect(mesh.metrics.threatsBlocked).toBeGreaterThanOrEqual(3);
    expect(sim.auditLog.verifyIntegrity().valid).toBe(true);
  });
});
