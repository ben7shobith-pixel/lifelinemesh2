import type React from 'react';
import { useState } from 'react';
import type { SupplyCategory } from '../types/domain';

interface SosIntakePanelProps {
  readonly onSubmitSos: (payload: {
    phone: string;
    zoneId: string;
    item: SupplyCategory;
    quantity: number;
    text: string;
  }) => { ok: boolean; message: string };
}

export const SosIntakePanel: React.FC<SosIntakePanelProps> = ({
  onSubmitSos,
}) => {
  const [zoneId, setZoneId] = useState('Z1');
  const [item, setItem] = useState<SupplyCategory>('medical');
  const [quantity, setQuantity] = useState(5);
  const [phone, setPhone] = useState('');
  const [text, setText] = useState('');
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onSubmitSos({
      phone: phone.trim() || '+919849000099',
      zoneId,
      item,
      quantity,
      text: text.trim() || `Field SOS request for ${quantity} ${item} at ${zoneId}`,
    });
    setFeedback(res);
    if (res.ok) {
      setText('');
    }
  };

  return (
    <section
      aria-label="Live Citizen and Field SOS Intake"
      className="rounded-lg border border-mesh-border bg-mesh-panel p-3 text-xs"
    >
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          Live SOS &amp; Relief Dispatch Intake
        </h2>
        <span className="rounded bg-emerald-950/70 px-2 py-0.5 text-[11px] text-emerald-200 border border-emerald-700/60">
          Firewall + Zero-PII Active
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-mesh-muted">
          <span>Zone</span>
          <select
            aria-label="SOS Zone"
            value={zoneId}
            onChange={(e) => {
              setZoneId(e.target.value);
            }}
            className="rounded border border-mesh-border bg-mesh-card px-2 py-1 text-white"
          >
            <option value="Z1">Z1 — Osmania Hospital</option>
            <option value="Z2">Z2 — Gandhi Hospital</option>
            <option value="Z3">Z3 — Dilsukhnagar Camp</option>
            <option value="Z4">Z4 — LB Nagar Camp</option>
            <option value="Z5">Z5 — Kukatpally Camp</option>
            <option value="Z6">Z6 — Nandigama Isolated</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-mesh-muted">
          <span>Supply Category</span>
          <select
            aria-label="SOS Supply Category"
            value={item}
            onChange={(e) => {
              setItem(e.target.value as SupplyCategory);
            }}
            className="rounded border border-mesh-border bg-mesh-card px-2 py-1 text-white"
          >
            <option value="coldChain">Cold-Chain (Insulin/Vaccines)</option>
            <option value="medical">Medical Trauma Kits</option>
            <option value="food">Food &amp; Water Rations</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-mesh-muted">
          <span>Quantity (1–100)</span>
          <input
            aria-label="SOS Quantity"
            type="number"
            min={1}
            max={100}
            value={quantity}
            onChange={(e) => {
              setQuantity(Number(e.target.value));
            }}
            className="rounded border border-mesh-border bg-mesh-card px-2 py-1 text-white"
          />
        </label>

        <label className="flex flex-col gap-1 text-mesh-muted">
          <span>Reporter Contact (Hashed, Never Stored)</span>
          <input
            aria-label="Reporter Contact"
            type="text"
            placeholder="+919849XXXXXX"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
            }}
            className="rounded border border-mesh-border bg-mesh-card px-2 py-1 text-white"
          />
        </label>

        <label className="flex flex-col gap-1 text-mesh-muted sm:col-span-2">
          <span>Field Situation Report (max 240 chars)</span>
          <input
            aria-label="Field Situation Report"
            type="text"
            maxLength={240}
            placeholder="e.g., Ward 3 insulin cold-storage backup failing, need 6 units"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
            }}
            className="rounded border border-mesh-border bg-mesh-card px-2 py-1 text-white"
          />
        </label>

        <div className="flex items-center justify-between gap-2 sm:col-span-2">
          <button
            type="submit"
            className="rounded bg-sky-600 px-3 py-1.5 font-semibold text-white hover:bg-sky-500"
          >
            Dispatch Verified SOS
          </button>
          {feedback && (
            <span
              role="status"
              className={feedback.ok ? 'text-emerald-300' : 'text-red-300'}
            >
              {feedback.message}
            </span>
          )}
        </div>
      </form>
    </section>
  );
};
