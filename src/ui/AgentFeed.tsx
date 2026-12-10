import type React from 'react';
import { useState } from 'react';
import type { UiDictionary } from '../data/i18n';
import type { AgentEvent, AgentRole } from '../types/domain';

const AGENT_ROLES: readonly ('ALL' | AgentRole)[] = [
  'ALL',
  'Sentinel',
  'SupplyScout',
  'NeedsTriage',
  'RoutePlanner',
  'Dispatcher',
  'Procurement',
  'Comms',
  'Guardian',
];

interface AgentFeedProps {
  readonly dict: UiDictionary;
  readonly events: readonly AgentEvent[];
}

export const AgentFeed: React.FC<AgentFeedProps> = ({ dict, events }) => {
  const [filter, setFilter] = useState<'ALL' | AgentRole>('ALL');

  const filtered =
    filter === 'ALL'
      ? events
      : events.filter((e) => e.agent === filter);

  return (
    <section
      aria-label={dict.agentFeedTitle}
      className="rounded-lg border border-mesh-border bg-mesh-panel p-3"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-white">
          {dict.agentFeedTitle}
        </h2>
        <select
          aria-label="Filter agent feed by role"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value as 'ALL' | AgentRole);
          }}
          className="rounded border border-mesh-border bg-mesh-card px-2 py-1 text-xs text-white"
        >
          {AGENT_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1 text-xs">
        {[...filtered].reverse().slice(0, 40).map((evt) => (
          <li
            key={evt.id}
            className={`rounded border px-2 py-1.5 ${
              evt.level === 'security'
                ? 'border-purple-700/70 bg-purple-950/40 text-purple-100'
                : evt.level === 'alert'
                  ? 'border-red-700/70 bg-red-950/40 text-red-100'
                  : evt.level === 'warn'
                    ? 'border-amber-700/70 bg-amber-950/40 text-amber-100'
                    : 'border-mesh-border/60 bg-mesh-card text-slate-200'
            }`}
          >
            <span className="font-semibold text-sky-300">
              [T+{evt.simMinute}m {evt.agent}]
            </span>{' '}
            {evt.message}
          </li>
        ))}
      </ul>
    </section>
  );
};
