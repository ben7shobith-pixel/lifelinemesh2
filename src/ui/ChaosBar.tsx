import type React from 'react';
import type { UiDictionary } from '../data/i18n';
import type { Role } from '../types/domain';

interface ChaosBarProps {
  readonly dict: UiDictionary;
  readonly role: Role;
  readonly llmOffline: boolean;
  readonly onCloseBridge: () => void;
  readonly onDepotConflict: () => void;
  readonly onSosSurge: () => void;
  readonly onStaleGpsWeather: () => void;
  readonly onToggleLlm: () => void;
  readonly onRunVerification: () => void;
}

export const ChaosBar: React.FC<ChaosBarProps> = ({
  dict,
  role,
  llmOffline,
  onCloseBridge,
  onDepotConflict,
  onSosSurge,
  onStaleGpsWeather,
  onToggleLlm,
  onRunVerification,
}) => {
  const isCommander = role === 'Commander';

  return (
    <section
      aria-label={dict.chaosTitle}
      className="border-b border-mesh-border bg-mesh-panel/70 px-4 py-2"
    >
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
          {dict.chaosTitle}:
        </span>
        <button
          type="button"
          onClick={onCloseBridge}
          className="rounded border border-red-700/80 bg-red-950/60 px-2.5 py-1 text-xs font-medium text-red-100 hover:bg-red-900/70"
        >
          1. Close Chaderghat Bridge
        </button>
        <button
          type="button"
          onClick={onDepotConflict}
          className="rounded border border-amber-700/80 bg-amber-950/60 px-2.5 py-1 text-xs font-medium text-amber-100 hover:bg-amber-900/70"
        >
          2. Depot Offline / Stock Conflict
        </button>
        <button
          type="button"
          onClick={onSosSurge}
          className="rounded border border-purple-700/80 bg-purple-950/60 px-2.5 py-1 text-xs font-medium text-purple-100 hover:bg-purple-900/70"
        >
          3. SOS Surge + Injection Attack
        </button>
        <button
          type="button"
          onClick={onStaleGpsWeather}
          className="rounded border border-orange-700/80 bg-orange-950/60 px-2.5 py-1 text-xs font-medium text-orange-100 hover:bg-orange-900/70"
        >
          4. Stale GPS & Weather Outage
        </button>
        <button
          type="button"
          onClick={onToggleLlm}
          className="rounded border border-sky-700/80 bg-sky-950/60 px-2.5 py-1 text-xs font-medium text-sky-100 hover:bg-sky-900/70"
        >
          5. LLM Fallback ({llmOffline ? 'Offline' : 'Online'})
        </button>
        <button
          type="button"
          onClick={onRunVerification}
          className="ml-auto rounded border border-emerald-600 bg-emerald-950/70 px-2.5 py-1 text-xs font-semibold text-emerald-100 hover:bg-emerald-900/80"
        >
          {dict.selfTest}
        </button>
        {!isCommander && (
          <span className="text-[11px] text-amber-300">
            (RBAC: {role} triggers audited as 403)
          </span>
        )}
      </div>
    </section>
  );
};
