import type React from 'react';
import type { UiDictionary } from '../data/i18n';
import type { GuardianHold, Role } from '../types/domain';

interface GuardianQueueProps {
  readonly dict: UiDictionary;
  readonly holds: readonly GuardianHold[];
  readonly role: Role;
  readonly onApprove: (holdId: string) => void;
  readonly onVeto: (holdId: string) => void;
}

export const GuardianQueue: React.FC<GuardianQueueProps> = ({
  dict,
  holds,
  role,
  onApprove,
  onVeto,
}) => {
  const pendingHolds = holds.filter((h) => h.status === 'pending');

  return (
    <section
      aria-label={dict.guardianTitle}
      className="rounded-lg border border-mesh-border bg-mesh-panel p-3"
    >
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          {dict.guardianTitle}
        </h2>
        <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200">
          {pendingHolds.length} pending
        </span>
      </div>

      {pendingHolds.length === 0 ? (
        <p className="text-xs text-mesh-muted">{dict.noHolds}</p>
      ) : (
        <ul className="space-y-2">
          {pendingHolds.map((hold) => (
            <li
              key={hold.holdId}
              className="rounded border border-red-700/70 bg-red-950/30 p-2.5 text-xs"
            >
              <div className="flex items-center justify-between font-semibold text-red-200">
                <span>
                  {hold.bid.vehicleId} → {hold.bid.zoneId} ({hold.holdId})
                </span>
                <span>T+{hold.createdAtSimMin}m</span>
              </div>
              <ul className="mt-1 list-disc pl-4 text-red-100/90">
                {hold.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onApprove(hold.holdId);
                  }}
                  className="rounded bg-emerald-700 px-2.5 py-1 font-semibold text-white hover:bg-emerald-600"
                >
                  {dict.approve}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onVeto(hold.holdId);
                  }}
                  className="rounded bg-red-700 px-2.5 py-1 font-semibold text-white hover:bg-red-600"
                >
                  {dict.veto}
                </button>
                {role !== 'Commander' && (
                  <span className="text-[11px] text-amber-300">
                    Commander role required
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
