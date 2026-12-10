import type React from 'react';
import type { UiDictionary } from '../data/i18n';
import type {
  EngineSnapshot,
  GraphEdge,
  GraphNode,
  VehicleState,
} from '../types/domain';

export type InspectorSelection =
  | { kind: 'node'; item: GraphNode }
  | { kind: 'edge'; item: GraphEdge }
  | { kind: 'vehicle'; item: VehicleState }
  | null;

interface InspectorPanelProps {
  readonly dict: UiDictionary;
  readonly snapshot: EngineSnapshot;
  readonly selection: InspectorSelection;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  dict,
  snapshot,
  selection,
}) => {
  const latestAward = snapshot.awards[0];

  return (
    <section
      aria-label={dict.inspectorTitle}
      className="rounded-lg border border-mesh-border bg-mesh-panel p-3 text-xs"
    >
      <h2 className="mb-2 text-sm font-semibold text-white">
        {dict.inspectorTitle}
      </h2>

      {!selection && (
        <p className="text-mesh-muted">
          Select any Depot, Hub, Zone, Corridor, or Vehicle on the map to inspect live state and Contract-Net bids.
        </p>
      )}

      {selection?.kind === 'node' && (
        <div className="space-y-1.5 rounded border border-mesh-border bg-mesh-card p-2.5">
          <div className="font-semibold text-white">
            {selection.item.id}: {selection.item.name}
          </div>
          <div className="text-mesh-muted">
            Type: {selection.item.type.toUpperCase()} | Status: {selection.item.status}
          </div>
          {snapshot.depots[selection.item.id] && (
            <div className="text-sky-200">
              Available — Cold: {snapshot.depots[selection.item.id]?.available.coldChain}, Med:{' '}
              {snapshot.depots[selection.item.id]?.available.medical}, Food:{' '}
              {snapshot.depots[selection.item.id]?.available.food}
              {snapshot.depots[selection.item.id]?.conflictDetected
                ? ' [Stock Conflict Reconciled]'
                : ''}
            </div>
          )}
          {snapshot.zones[selection.item.id] && (
            <div className="text-emerald-200">
              Priority {snapshot.zones[selection.item.id]?.priority} | Delivered — Cold:{' '}
              {snapshot.zones[selection.item.id]?.delivered.coldChain}/
              {snapshot.zones[selection.item.id]?.required.coldChain}, Med:{' '}
              {snapshot.zones[selection.item.id]?.delivered.medical}/
              {snapshot.zones[selection.item.id]?.required.medical}, Food:{' '}
              {snapshot.zones[selection.item.id]?.delivered.food}/
              {snapshot.zones[selection.item.id]?.required.food}
            </div>
          )}
        </div>
      )}

      {selection?.kind === 'edge' && (
        <div className="space-y-1.5 rounded border border-mesh-border bg-mesh-card p-2.5">
          <div className="font-semibold text-white">{selection.item.label}</div>
          <div className="text-mesh-muted">
            Mode: {selection.item.mode.toUpperCase()} | Length: {selection.item.lengthKm} km
          </div>
          {(() => {
            const edgeHazard = snapshot.hazards[selection.item.id];
            if (!edgeHazard) return null;
            return (
              <div className="text-amber-200">
                Risk: {(edgeHazard.totalRisk * 100).toFixed(1)}% | Safe Until:{' '}
                {Number.isFinite(edgeHazard.closureExpiryMin)
                  ? `T+${edgeHazard.closureExpiryMin}m`
                  : 'Open (>240m)'}{' '}
                | {edgeHazard.passable ? 'PASSABLE' : 'CLOSED'}
              </div>
            );
          })()}
        </div>
      )}

      {selection?.kind === 'vehicle' && (
        <div className="space-y-1.5 rounded border border-mesh-border bg-mesh-card p-2.5">
          <div className="font-semibold text-white">
            {selection.item.id} ({selection.item.callsign})
          </div>
          <div className="text-mesh-muted">
            Status: {selection.item.status} | Mode: {selection.item.mode} | Fuel:{' '}
            {selection.item.fuelPct.toFixed(0)}% | Cold-Chain:{' '}
            {selection.item.coldChainCapable ? 'Yes' : 'No'}
          </div>
          <div className="text-sky-200">
            Route: {selection.item.routeNodeIds.length > 0 ? selection.item.routeNodeIds.join(' → ') : 'Stationed'} | ETA:{' '}
            {selection.item.etaMin}m
            {selection.item.deadReckoning ? ' [DEAD RECKONING]' : ''}
          </div>
        </div>
      )}

      {latestAward && (
        <div className="mt-3 rounded border border-mesh-border/80 bg-mesh-card/80 p-2">
          <div className="font-semibold text-sky-300">
            Latest Contract-Net Award: {latestAward.orderId}
          </div>
          <div className="mt-0.5 text-slate-200">
            Winner: {latestAward.winningBid.vehicleId} from {latestAward.winningBid.depotId} →{' '}
            {latestAward.winningBid.zoneId} (Score {latestAward.winningBid.compositeScore.toFixed(1)}, ETA{' '}
            {latestAward.winningBid.etaMin}m)
          </div>
          {latestAward.rejectedBids.length > 0 && (
            <div className="mt-1 text-[11px] text-mesh-muted">
              Rejected bids: {latestAward.rejectedBids.length} (e.g.,{' '}
              {latestAward.rejectedBids[0]?.vehicleId}:{' '}
              {latestAward.rejectedBids[0]?.rejectedReason})
            </div>
          )}
        </div>
      )}
    </section>
  );
};
