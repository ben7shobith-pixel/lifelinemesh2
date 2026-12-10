import type React from 'react';
import { useState } from 'react';
import type { EngineSnapshot } from '../types/domain';

interface TacticalTableProps {
  readonly snapshot: EngineSnapshot;
}

export const TacticalTable: React.FC<TacticalTableProps> = ({ snapshot }) => {
  const [sortBy, setSortBy] = useState<'id' | 'priority'>('priority');

  const zones = Object.values(snapshot.zones).sort((a, b) =>
    sortBy === 'priority'
      ? b.priority - a.priority
      : a.nodeId.localeCompare(b.nodeId),
  );

  const nodeName = (id: string) =>
    snapshot.nodes.find((n) => n.id === id)?.name ?? id;

  return (
    <div className="space-y-4 rounded-lg border border-mesh-border bg-mesh-panel p-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">
          Demand Zones &amp; Delivery Progress
        </h3>
        <button
          type="button"
          onClick={() => {
            setSortBy((prev) => (prev === 'priority' ? 'id' : 'priority'));
          }}
          className="rounded border border-mesh-border bg-mesh-card px-2 py-1 text-xs text-slate-200"
        >
          Sort by: {sortBy === 'priority' ? 'Priority' : 'Zone ID'}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-mesh-border text-mesh-muted">
            <tr>
              <th className="py-1.5 pr-3">Zone</th>
              <th className="py-1.5 pr-3">Priority</th>
              <th className="py-1.5 pr-3">Cold-Chain</th>
              <th className="py-1.5 pr-3">Medical</th>
              <th className="py-1.5 pr-3">Food</th>
              <th className="py-1.5">First Aid</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-mesh-border/60">
            {zones.map((z) => (
              <tr key={z.nodeId}>
                <td className="py-1.5 pr-3 font-medium text-white">
                  {z.nodeId} ({nodeName(z.nodeId)})
                </td>
                <td className="py-1.5 pr-3">
                  P{z.priority}
                  {z.vulnerableCount > 0 ? ` (${z.vulnerableCount} vuln)` : ''}
                </td>
                <td className="py-1.5 pr-3">
                  {z.delivered.coldChain}/{z.required.coldChain}
                </td>
                <td className="py-1.5 pr-3">
                  {z.delivered.medical}/{z.required.medical}
                </td>
                <td className="py-1.5 pr-3">
                  {z.delivered.food}/{z.required.food}
                </td>
                <td className="py-1.5">
                  {z.firstAidSimMinute !== null ? `T+${z.firstAidSimMinute}m` : 'Pending'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="text-sm font-semibold text-white">
        Corridor Risk &amp; Expiry Windows (Safe Until When?)
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-mesh-border text-mesh-muted">
            <tr>
              <th className="py-1.5 pr-3">Corridor</th>
              <th className="py-1.5 pr-3">Mode</th>
              <th className="py-1.5 pr-3">Risk</th>
              <th className="py-1.5 pr-3">Safe Until</th>
              <th className="py-1.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-mesh-border/60">
            {snapshot.edges.slice(0, 10).map((edge) => {
              const h = snapshot.hazards[edge.id];
              const expiry =
                h && Number.isFinite(h.closureExpiryMin)
                  ? `T+${h.closureExpiryMin}m`
                  : 'Open (>240m)';
              return (
                <tr key={edge.id}>
                  <td className="py-1.5 pr-3 text-white">{edge.label}</td>
                  <td className="py-1.5 pr-3 uppercase">{edge.mode}</td>
                  <td className="py-1.5 pr-3">
                    {h ? `${(h.totalRisk * 100).toFixed(0)}%` : '—'}
                  </td>
                  <td className="py-1.5 pr-3">{expiry}</td>
                  <td className="py-1.5">
                    {edge.closed || !h?.passable ? 'CLOSED' : 'PASSABLE'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
