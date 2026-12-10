import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { I18N } from './data/i18n';
import { DualEngineSimulator } from './engine/simulator';
import type { AgentEvent, Language, Role } from './types/domain';
import { AgentFeed } from './ui/AgentFeed';
import { AuditDrawer } from './ui/AuditDrawer';
import { BenchmarkPanel } from './ui/BenchmarkPanel';
import { ChaosBar } from './ui/ChaosBar';
import { CommandHeader } from './ui/CommandHeader';
import { CommsPanel } from './ui/CommsPanel';
import { GuardianQueue } from './ui/GuardianQueue';
import { InspectorPanel, type InspectorSelection } from './ui/InspectorPanel';
import { MapCanvas } from './ui/MapCanvas';
import { SelfTestModal } from './ui/SelfTestModal';
import { SosIntakePanel } from './ui/SosIntakePanel';
import { TacticalTable } from './ui/TacticalTable';

export const App: React.FC = () => {
  const simRef = useRef<DualEngineSimulator>(new DualEngineSimulator());
  const sim = simRef.current;

  const [meshSnapshot, setMeshSnapshot] = useState(() => sim.getMeshSnapshot());
  const [naiveSnapshot, setNaiveSnapshot] = useState(() => sim.getNaiveSnapshot());
  const [agentEvents, setAgentEvents] = useState<readonly AgentEvent[]>(() =>
    sim.agentBus.getEvents(),
  );

  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [role, setRole] = useState<Role>('Commander');
  const [language, setLanguage] = useState<Language>('en');
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [tableView, setTableView] = useState(false);
  const [activeEngine, setActiveEngine] = useState<'mesh' | 'naive'>('mesh');
  const [llmOffline, setLlmOffline] = useState(true);
  const [llmHasKey, setLlmHasKey] = useState(false);

  const [selection, setSelection] = useState<InspectorSelection>(null);
  const [auditOpen, setAuditOpen] = useState(false);
  const [selfTestOpen, setSelfTestOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [politeStatus, setPoliteStatus] = useState('');
  const [assertiveAlert, setAssertiveAlert] = useState('');

  const dict = I18N[language];

  const syncState = useCallback(() => {
    const nextMesh = sim.getMeshSnapshot();
    const nextNaive = sim.getNaiveSnapshot();
    const nextEvents = [...sim.agentBus.getEvents()];
    setMeshSnapshot(nextMesh);
    setNaiveSnapshot(nextNaive);
    setAgentEvents(nextEvents);

    const latest = nextEvents[nextEvents.length - 1];
    if (latest) {
      if (latest.level === 'alert' || latest.level === 'security') {
        setAssertiveAlert(`[${latest.agent}] ${latest.message}`);
      } else {
        setPoliteStatus(`[${latest.agent}] ${latest.message}`);
      }
    }
  }, [sim]);

  useEffect(() => {
    if (!playing) return;
    const intervalMs = Math.max(250, Math.floor(900 / speed));
    const timer = window.setInterval(() => {
      sim.step(2);
      syncState();
    }, intervalMs);
    return () => {
      window.clearInterval(timer);
    };
  }, [playing, speed, sim, syncState]);

  const handleApprove = useCallback(
    (holdId: string) => {
      const res = sim.approveGuardianHold(holdId);
      if (!res.ok) {
        setAssertiveAlert(res.error);
      }
      syncState();
    },
    [sim, syncState],
  );

  const handleVeto = useCallback(
    (holdId: string) => {
      const res = sim.vetoGuardianHold(holdId);
      if (!res.ok) {
        setAssertiveAlert(res.error);
      }
      syncState();
    },
    [sim, syncState],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === '1') {
        setActiveEngine('mesh');
      } else if (e.key === '2') {
        setActiveEngine('naive');
      } else if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setShortcutsOpen(false);
      } else if (e.key.toLowerCase() === 'a') {
        const firstHold = meshSnapshot.holds.find((h) => h.status === 'pending');
        if (firstHold) handleApprove(firstHold.holdId);
      } else if (e.key.toLowerCase() === 'v') {
        const firstHold = meshSnapshot.holds.find((h) => h.status === 'pending');
        if (firstHold) handleVeto(firstHold.holdId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [meshSnapshot.holds, handleApprove, handleVeto]);

  const displayedSnapshot =
    activeEngine === 'mesh' ? meshSnapshot : naiveSnapshot;
  const showTable = lowBandwidth || tableView;

  const selectedId =
    selection?.kind === 'node'
      ? selection.item.id
      : selection?.kind === 'edge'
        ? selection.item.id
        : selection?.kind === 'vehicle'
          ? selection.item.id
          : null;

  return (
    <div
      className={`min-h-screen bg-mesh-bg text-mesh-text ${
        lowBandwidth ? 'reduced-motion' : ''
      }`}
    >
      <a href="#main-command-view" className="sr-only-skip">
        {dict.skipToMain}
      </a>

      {/* ARIA live regions for screen readers */}
      <div role="status" aria-live="polite" className="sr-only">
        {politeStatus}
      </div>
      <div role="alert" aria-live="assertive" className="sr-only">
        {assertiveAlert}
      </div>

      <CommandHeader
        dict={dict}
        simMinute={meshSnapshot.simMinute}
        floodSeverity={meshSnapshot.floodSeverity}
        weatherDegraded={meshSnapshot.weatherDegraded}
        playing={playing}
        speed={speed}
        role={role}
        language={language}
        lowBandwidth={lowBandwidth}
        llmOffline={llmOffline}
        llmHasKey={llmHasKey}
        onTogglePlay={() => {
          setPlaying((p) => !p);
        }}
        onSpeedChange={setSpeed}
        onReset={() => {
          setPlaying(false);
          sim.reset();
          setSelection(null);
          syncState();
        }}
        onRoleChange={(nextRole) => {
          setRole(nextRole);
          sim.setRole(nextRole);
          syncState();
        }}
        onLanguageChange={(nextLang) => {
          setLanguage(nextLang);
          document.documentElement.lang = nextLang;
        }}
        onToggleLowBandwidth={() => {
          setLowBandwidth((prev) => !prev);
        }}
        onToggleLlm={(offline, apiKey) => {
          sim.llmAdapter.setMode(offline, apiKey);
          const status = sim.llmAdapter.getStatus();
          setLlmOffline(status.offlineFallback);
          setLlmHasKey(status.hasKey);
        }}
        onOpenAudit={() => {
          setAuditOpen(true);
        }}
        onOpenSelfTest={() => {
          setSelfTestOpen(true);
        }}
        onOpenShortcuts={() => {
          setShortcutsOpen(true);
        }}
      />

      <ChaosBar
        dict={dict}
        role={role}
        llmOffline={llmOffline}
        onCloseBridge={() => {
          const res = sim.triggerChaosBridgeClosure();
          if (!res.ok) setAssertiveAlert(res.error);
          syncState();
        }}
        onDepotConflict={() => {
          const res = sim.triggerChaosDepotOfflineAndConflict();
          if (!res.ok) setAssertiveAlert(res.error);
          syncState();
        }}
        onSosSurge={() => {
          const res = sim.triggerChaosSosSurge();
          if (!res.ok) setAssertiveAlert(res.error);
          syncState();
        }}
        onStaleGpsWeather={() => {
          const res = sim.triggerChaosStaleGpsAndWeatherOutage();
          if (!res.ok) setAssertiveAlert(res.error);
          syncState();
        }}
        onToggleLlm={() => {
          const nextOffline = !llmOffline;
          sim.llmAdapter.setMode(nextOffline);
          setLlmOffline(sim.llmAdapter.getStatus().offlineFallback);
        }}
        onRunVerification={() => {
          setSelfTestOpen(true);
        }}
      />

      <main
        id="main-command-view"
        className="mx-auto max-w-[1600px] space-y-4 p-4"
      >
        <BenchmarkPanel
          dict={dict}
          mesh={meshSnapshot.metrics}
          naive={naiveSnapshot.metrics}
          activeEngine={activeEngine}
          onSwitchEngine={setActiveEngine}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <section
            aria-label="Operational Theater"
            className="space-y-3 lg:col-span-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                {activeEngine === 'mesh' ? dict.meshView : dict.naiveView} —{' '}
                {showTable ? dict.tableView : dict.mapView}
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sim.step(2);
                    syncState();
                  }}
                  className="rounded border border-mesh-border bg-mesh-card px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800"
                >
                  Step +2m
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTableView((prev) => !prev);
                  }}
                  className="rounded border border-mesh-border bg-mesh-card px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800"
                >
                  {showTable ? dict.mapView : dict.tableView}
                </button>
              </div>
            </div>

            {showTable ? (
              <TacticalTable snapshot={displayedSnapshot} />
            ) : (
              <MapCanvas
                snapshot={displayedSnapshot}
                selectedId={selectedId}
                onSelectNode={(item) => {
                  setSelection({ kind: 'node', item });
                }}
                onSelectEdge={(item) => {
                  setSelection({ kind: 'edge', item });
                }}
                onSelectVehicle={(item) => {
                  setSelection({ kind: 'vehicle', item });
                }}
              />
            )}

            <InspectorPanel
              dict={dict}
              snapshot={displayedSnapshot}
              selection={selection}
            />

            <SosIntakePanel
              onSubmitSos={(payload) => {
                const res = sim.submitSosReport(payload);
                syncState();
                return res.ok
                  ? { ok: true, message: `SOS accepted & queued for ${payload.zoneId}.` }
                  : { ok: false, message: res.error };
              }}
            />
          </section>

          <aside
            aria-label="Guardian, Comms, and Agent Telemetry"
            className="space-y-4 lg:col-span-5"
          >
            <GuardianQueue
              dict={dict}
              holds={meshSnapshot.holds}
              role={role}
              onApprove={handleApprove}
              onVeto={handleVeto}
            />

            <CommsPanel
              dict={dict}
              language={language}
              comms={meshSnapshot.comms}
              onSyncQueue={() => {
                sim.syncOfflineZ6Queue();
                syncState();
              }}
              onAckComms={(id) => {
                sim.acknowledgeComms(id);
                syncState();
              }}
            />

            <AgentFeed dict={dict} events={agentEvents} />
          </aside>
        </div>
      </main>

      <AuditDrawer
        open={auditOpen}
        auditLog={sim.auditLog}
        onClose={() => {
          setAuditOpen(false);
        }}
      />

      <SelfTestModal
        open={selfTestOpen}
        onClose={() => {
          setSelfTestOpen(false);
        }}
      />

      {shortcutsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Keyboard Shortcuts"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-md rounded-lg border border-mesh-border bg-mesh-panel p-4 text-xs">
            <div className="flex items-center justify-between border-b border-mesh-border pb-2">
              <h2 className="text-sm font-bold text-white">
                Keyboard Shortcuts
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShortcutsOpen(false);
                }}
                className="rounded border border-mesh-border px-2 py-1 text-slate-200"
              >
                Close (Esc)
              </button>
            </div>
            <ul className="mt-3 space-y-1.5 text-slate-200">
              <li><kbd className="rounded bg-slate-800 px-1.5 py-0.5">Space</kbd> — Play / Pause simulation</li>
              <li><kbd className="rounded bg-slate-800 px-1.5 py-0.5">1</kbd> / <kbd className="rounded bg-slate-800 px-1.5 py-0.5">2</kbd> — Switch Mesh vs Naive view</li>
              <li><kbd className="rounded bg-slate-800 px-1.5 py-0.5">A</kbd> / <kbd className="rounded bg-slate-800 px-1.5 py-0.5">V</kbd> — Approve / Veto active Guardian hold</li>
              <li><kbd className="rounded bg-slate-800 px-1.5 py-0.5">?</kbd> — Toggle shortcuts dialog</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
