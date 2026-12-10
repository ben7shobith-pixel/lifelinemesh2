import type React from 'react';
import { useState } from 'react';
import type { UiDictionary } from '../data/i18n';
import type { Language, Role } from '../types/domain';

interface CommandHeaderProps {
  readonly dict: UiDictionary;
  readonly simMinute: number;
  readonly floodSeverity: number;
  readonly weatherDegraded: boolean;
  readonly playing: boolean;
  readonly speed: number;
  readonly role: Role;
  readonly language: Language;
  readonly lowBandwidth: boolean;
  readonly llmOffline: boolean;
  readonly llmHasKey: boolean;
  readonly onTogglePlay: () => void;
  readonly onSpeedChange: (speed: number) => void;
  readonly onReset: () => void;
  readonly onRoleChange: (role: Role) => void;
  readonly onLanguageChange: (lang: Language) => void;
  readonly onToggleLowBandwidth: () => void;
  readonly onToggleLlm: (offline: boolean, apiKey?: string) => void;
  readonly onOpenAudit: () => void;
  readonly onOpenSelfTest: () => void;
  readonly onOpenShortcuts: () => void;
}

export const CommandHeader: React.FC<CommandHeaderProps> = ({
  dict,
  simMinute,
  floodSeverity,
  weatherDegraded,
  playing,
  speed,
  role,
  language,
  lowBandwidth,
  llmOffline,
  llmHasKey,
  onTogglePlay,
  onSpeedChange,
  onReset,
  onRoleChange,
  onLanguageChange,
  onToggleLowBandwidth,
  onToggleLlm,
  onOpenAudit,
  onOpenSelfTest,
  onOpenShortcuts,
}) => {
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [tempKey, setTempKey] = useState('');
  const liveClock = new Date().toLocaleTimeString('en-IN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <header className="border-b border-mesh-border bg-mesh-panel px-4 py-3">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg font-bold tracking-tight text-white">
              {dict.appTitle}
            </h1>
            <span
              className={`flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-semibold border ${
                playing
                  ? 'bg-emerald-950/80 text-emerald-200 border-emerald-600'
                  : 'bg-slate-800 text-slate-300 border-slate-600'
              }`}
            >
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  playing ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'
                }`}
              />
              {playing ? 'LIVE' : 'PAUSED'} · {liveClock} IST
            </span>
            <span className="rounded bg-sky-900/60 px-2 py-0.5 text-xs font-semibold text-sky-200 border border-sky-700/60">
              Elapsed +{simMinute}m
            </span>
            <span
              className={`rounded px-2 py-0.5 text-xs font-semibold border ${
                floodSeverity >= 0.65
                  ? 'bg-red-950/80 text-red-200 border-red-700'
                  : floodSeverity >= 0.35
                    ? 'bg-amber-950/80 text-amber-200 border-amber-700'
                    : 'bg-emerald-950/80 text-emerald-200 border-emerald-700'
              }`}
            >
              Musi H(t): {(floodSeverity * 100).toFixed(0)}%
            </span>
            {weatherDegraded && (
              <span className="rounded bg-amber-900/70 px-2 py-0.5 text-xs font-semibold text-amber-100 border border-amber-600">
                Weather Degraded
              </span>
            )}
          </div>
          <p className="text-xs text-mesh-muted">{dict.appSubtitle}</p>
        </div>

        <nav
          aria-label="Simulation and system controls"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={onTogglePlay}
            className="rounded bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
          >
            {playing ? dict.pause : dict.play} (Space)
          </button>

          <label className="flex items-center gap-1 text-xs text-mesh-muted">
            <span>{dict.speed}</span>
            <select
              aria-label={dict.speed}
              value={speed}
              onChange={(e) => {
                onSpeedChange(Number(e.target.value));
              }}
              className="rounded border border-mesh-border bg-mesh-card px-2 py-1 text-xs text-white"
            >
              <option value={1}>1x</option>
              <option value={2}>2x</option>
              <option value={4}>4x</option>
            </select>
          </label>

          <button
            type="button"
            onClick={onReset}
            className="rounded border border-mesh-border bg-mesh-card px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            {dict.reset}
          </button>

          <label className="flex items-center gap-1 text-xs text-mesh-muted">
            <span>{dict.role}</span>
            <select
              aria-label={dict.role}
              value={role}
              onChange={(e) => {
                onRoleChange(e.target.value as Role);
              }}
              className="rounded border border-mesh-border bg-mesh-card px-2 py-1 text-xs text-white"
            >
              <option value="Commander">Commander</option>
              <option value="Operator">Operator</option>
              <option value="Viewer">Viewer</option>
            </select>
          </label>

          <label className="flex items-center gap-1 text-xs text-mesh-muted">
            <span>{dict.language}</span>
            <select
              aria-label={dict.language}
              value={language}
              onChange={(e) => {
                onLanguageChange(e.target.value as Language);
              }}
              className="rounded border border-mesh-border bg-mesh-card px-2 py-1 text-xs text-white"
            >
              <option value="en">English</option>
              <option value="te">తెలుగు</option>
              <option value="hi">हिन्दी</option>
            </select>
          </label>

          <button
            type="button"
            aria-pressed={lowBandwidth}
            onClick={onToggleLowBandwidth}
            className={`rounded border px-2.5 py-1.5 text-xs font-medium ${
              lowBandwidth
                ? 'border-amber-500 bg-amber-950/70 text-amber-100'
                : 'border-mesh-border bg-mesh-card text-slate-200 hover:bg-slate-800'
            }`}
          >
            {dict.lowBandwidth}
          </button>

          <button
            type="button"
            aria-pressed={!llmOffline}
            onClick={() => {
              if (llmOffline && !llmHasKey) {
                setShowKeyInput((prev) => !prev);
              } else {
                onToggleLlm(!llmOffline);
              }
            }}
            className={`rounded border px-2.5 py-1.5 text-xs font-medium ${
              llmOffline
                ? 'border-mesh-border bg-mesh-card text-slate-200 hover:bg-slate-800'
                : 'border-emerald-500 bg-emerald-950/70 text-emerald-100'
            }`}
          >
            {dict.llmMode}: {llmOffline ? dict.llmOffline : dict.llmOnline}
          </button>

          <button
            type="button"
            onClick={onOpenAudit}
            className="rounded border border-mesh-border bg-mesh-card px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            {dict.auditLog}
          </button>

          <button
            type="button"
            onClick={onOpenSelfTest}
            className="rounded border border-sky-700 bg-sky-950/60 px-2.5 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-900/60"
          >
            {dict.selfTest}
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            className="rounded border border-mesh-border bg-mesh-card px-2 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            {dict.shortcuts}
          </button>
        </nav>
      </div>

      {showKeyInput && (
        <div className="mx-auto mt-2 flex max-w-[1600px] flex-wrap items-center gap-2 rounded border border-mesh-border bg-mesh-card p-2 text-xs">
          <label htmlFor="gemini-volatile-key" className="text-slate-200">
            Optional Gemini API Key (volatile memory only, never saved):
          </label>
          <input
            id="gemini-volatile-key"
            type="password"
            value={tempKey}
            onChange={(e) => {
              setTempKey(e.target.value);
            }}
            placeholder="AIza..."
            className="rounded border border-mesh-border bg-mesh-bg px-2 py-1 text-white"
          />
          <button
            type="button"
            onClick={() => {
              onToggleLlm(false, tempKey);
              setTempKey('');
              setShowKeyInput(false);
            }}
            className="rounded bg-emerald-700 px-2.5 py-1 font-semibold text-white hover:bg-emerald-600"
          >
            Enable Gemini Flash
          </button>
          <button
            type="button"
            onClick={() => {
              setShowKeyInput(false);
            }}
            className="rounded border border-mesh-border px-2 py-1 text-slate-300"
          >
            Cancel
          </button>
        </div>
      )}
    </header>
  );
};
