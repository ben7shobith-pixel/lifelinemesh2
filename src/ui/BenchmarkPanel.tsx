import type React from 'react';
import type { UiDictionary } from '../data/i18n';
import type { EngineMetrics } from '../types/domain';

interface BenchmarkPanelProps {
  readonly dict: UiDictionary;
  readonly mesh: EngineMetrics;
  readonly naive: EngineMetrics;
  readonly activeEngine: 'mesh' | 'naive';
  readonly onSwitchEngine: (engine: 'mesh' | 'naive') => void;
}

export const BenchmarkPanel: React.FC<BenchmarkPanelProps> = ({
  dict,
  mesh,
  naive,
  activeEngine,
  onSwitchEngine,
}) => {
  const rows: Array<{
    label: string;
    meshVal: string;
    naiveVal: string;
  }> = [
    {
      label: dict.demandServed,
      meshVal: `${mesh.demandServedPct.toFixed(1)}%`,
      naiveVal: `${naive.demandServedPct.toFixed(1)}%`,
    },
    {
      label: dict.avgFirstAid,
      meshVal: `${mesh.avgTimeToFirstAidMin.toFixed(1)} min`,
      naiveVal: `${naive.avgTimeToFirstAidMin.toFixed(1)} min`,
    },
    {
      label: dict.vulnerableWait,
      meshVal: `${mesh.vulnerableWaitMin.toFixed(1)} min`,
      naiveVal: `${naive.vulnerableWaitMin.toFixed(1)} min`,
    },
    {
      label: dict.replanLatency,
      meshVal: `${mesh.lastReplanComputeMs.toFixed(2)} ms`,
      naiveVal: 'N/A (static)',
    },
    {
      label: dict.coldChainSaved,
      meshVal: `${mesh.coldChainSpoilagePrevented} units`,
      naiveVal: '0 units',
    },
    {
      label: dict.threatsBlocked,
      meshVal: `${mesh.threatsBlocked}`,
      naiveVal: '0',
    },
  ];

  return (
    <section
      aria-label={dict.benchmarkTitle}
      className="rounded-lg border border-mesh-border bg-mesh-panel p-3"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-white">
          {dict.benchmarkTitle}
        </h2>
        <div className="flex gap-1.5" role="group" aria-label="Engine view switch">
          <button
            type="button"
            aria-pressed={activeEngine === 'mesh'}
            onClick={() => {
              onSwitchEngine('mesh');
            }}
            className={`rounded px-2.5 py-1 text-xs font-semibold ${
              activeEngine === 'mesh'
                ? 'bg-sky-600 text-white'
                : 'border border-mesh-border bg-mesh-card text-slate-300'
            }`}
          >
            1. {dict.meshView}
          </button>
          <button
            type="button"
            aria-pressed={activeEngine === 'naive'}
            onClick={() => {
              onSwitchEngine('naive');
            }}
            className={`rounded px-2.5 py-1 text-xs font-semibold ${
              activeEngine === 'naive'
                ? 'bg-amber-600 text-white'
                : 'border border-mesh-border bg-mesh-card text-slate-300'
            }`}
          >
            2. {dict.naiveView}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {rows.map((r) => (
          <div
            key={r.label}
            className="rounded border border-mesh-border/70 bg-mesh-card p-2"
          >
            <div className="text-[11px] text-mesh-muted">{r.label}</div>
            <div className="mt-0.5 text-sm font-bold text-sky-300">
              {r.meshVal}
            </div>
            <div className="text-[11px] text-slate-400">
              Naive: {r.naiveVal}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
