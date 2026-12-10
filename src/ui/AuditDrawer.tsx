import type React from 'react';
import { useEffect, useState } from 'react';
import type { AuditLogChain } from '../security/auditLog';

interface AuditDrawerProps {
  readonly open: boolean;
  readonly auditLog: AuditLogChain;
  readonly onClose: () => void;
}

export const AuditDrawer: React.FC<AuditDrawerProps> = ({
  open,
  auditLog,
  onClose,
}) => {
  const [verifyResult, setVerifyResult] = useState<{
    valid: boolean;
    corruptedSeq: number | null;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setVerifyResult(auditLog.verifyIntegrity());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [open, auditLog, onClose]);

  if (!open) return null;

  const entries = [...auditLog.getAll()].reverse();

  const handleDownload = () => {
    const blob = new Blob([auditLog.exportJson()], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lifeline-mesh-audit-log.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tamper-Evident Audit Chain"
      className="fixed inset-0 z-50 flex justify-end bg-black/70"
    >
      <div className="flex h-full w-full max-w-xl flex-col border-l border-mesh-border bg-mesh-panel p-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-mesh-border pb-3">
          <h2 className="text-base font-bold text-white">
            Tamper-Evident Hash-Chained Audit Log
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-mesh-border px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800"
          >
            Close (Esc)
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setVerifyResult(auditLog.verifyIntegrity());
            }}
            className="rounded bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"
          >
            Verify Integrity Chain
          </button>
          <button
            type="button"
            onClick={() => {
              auditLog.simulateTamper();
              setVerifyResult(auditLog.verifyIntegrity());
            }}
            className="rounded bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
          >
            Simulate Tamper
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="rounded border border-mesh-border bg-mesh-card px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
          >
            Download JSON
          </button>
        </div>

        {verifyResult && (
          <div
            role="status"
            className={`mt-3 rounded border p-2 text-xs font-semibold ${
              verifyResult.valid
                ? 'border-emerald-600 bg-emerald-950/60 text-emerald-200'
                : 'border-red-600 bg-red-950/60 text-red-200'
            }`}
          >
            {verifyResult.valid
              ? `Chain Verified: All ${entries.length} entries intact.`
              : `TAMPER DETECTED at seq #${verifyResult.corruptedSeq ?? 'unknown'}! Hash mismatch.`}
          </div>
        )}

        <ul className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1 text-xs">
          {entries.map((entry) => (
            <li
              key={entry.seq}
              className="rounded border border-mesh-border bg-mesh-card p-2"
            >
              <div className="flex justify-between font-semibold text-sky-300">
                <span>
                  #{entry.seq} · {entry.action} ({entry.actorRole})
                </span>
                <span>T+{entry.simMinute}m</span>
              </div>
              <div className="mt-0.5 text-slate-200">{entry.detail}</div>
              <div className="mt-1 font-mono text-[10px] text-mesh-muted">
                hash: {entry.entryHash} | prev: {entry.prevHash}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
