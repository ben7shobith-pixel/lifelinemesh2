import { describe, expect, it } from 'vitest';
import { DualEngineSimulator } from '../../src/engine/simulator';

describe('TEST-SIM-01: Deterministic Replay & Mesh-vs-Naive Benchmark', () => {
  it('replays identically from seed and maintains < 50ms replan latency', () => {
    const simA = new DualEngineSimulator(20260915);
    const simB = new DualEngineSimulator(20260915);

    for (let i = 0; i < 20; i += 1) {
      simA.step(2);
      simB.step(2);
    }

    const snapA = simA.getMeshSnapshot();
    const snapB = simB.getMeshSnapshot();

    expect(snapA.simMinute).toBe(40);
    expect(snapA.metrics.demandServedPct).toBeCloseTo(snapB.metrics.demandServedPct, 5);
    expect(snapA.prePositioned).toBe(true);
    expect(snapA.metrics.lastReplanComputeMs).toBeLessThan(50);

    const naiveA = simA.getNaiveSnapshot();
    expect(snapA.metrics.coldChainSpoilagePrevented).toBeGreaterThan(
      naiveA.metrics.coldChainSpoilagePrevented,
    );
  });
});
