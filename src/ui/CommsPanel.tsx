import type React from 'react';
import type { UiDictionary } from '../data/i18n';
import type { CommsMessage, Language } from '../types/domain';

interface CommsPanelProps {
  readonly dict: UiDictionary;
  readonly language: Language;
  readonly comms: readonly CommsMessage[];
  readonly onSyncQueue: () => void;
  readonly onAckComms: (id: string) => void;
}

export const CommsPanel: React.FC<CommsPanelProps> = ({
  dict,
  language,
  comms,
  onSyncQueue,
  onAckComms,
}) => {
  const queuedCount = comms.filter(
    (c) => c.offlineQueued && c.syncedAtSimMin === null,
  ).length;

  return (
    <section
      aria-label={dict.commsTitle}
      className="rounded-lg border border-mesh-border bg-mesh-panel p-3"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-white">{dict.commsTitle}</h2>
        <div className="flex items-center gap-2">
          <span className="rounded bg-amber-950/70 px-2 py-0.5 text-[11px] text-amber-200 border border-amber-700/60">
            {dict.offlineQueue}: {queuedCount}
          </span>
          <button
            type="button"
            onClick={onSyncQueue}
            className="rounded border border-sky-600 bg-sky-950/60 px-2 py-0.5 text-[11px] font-medium text-sky-200 hover:bg-sky-900/70"
          >
            {dict.syncNow}
          </button>
        </div>
      </div>

      {comms.length === 0 ? (
        <p className="text-xs text-mesh-muted">No dispatches broadcast yet.</p>
      ) : (
        <ul className="max-h-48 space-y-2 overflow-y-auto pr-1">
          {comms.slice(0, 10).map((msg) => {
            const localizedText =
              language === 'te'
                ? msg.textTe
                : language === 'hi'
                  ? msg.textHi
                  : msg.textEn;

            return (
              <li
                key={msg.id}
                className="rounded border border-mesh-border/70 bg-mesh-card p-2 text-xs"
              >
                <p lang={language} className="text-slate-100">
                  {localizedText}
                </p>
                <div className="mt-1 flex items-center justify-between text-[11px] text-mesh-muted">
                  <span>
                    {msg.offlineQueued
                      ? msg.syncedAtSimMin !== null
                        ? `Synced T+${msg.syncedAtSimMin}m`
                        : 'Offline SMS/USSD Queued'
                      : 'Delivered Live'}
                  </span>
                  {!msg.acknowledged && (
                    <button
                      type="button"
                      onClick={() => {
                        onAckComms(msg.id);
                      }}
                      className="text-sky-300 hover:underline"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
