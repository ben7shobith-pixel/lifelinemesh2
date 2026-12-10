# LifeLine Mesh

**Hyderabad / Telangana Musi River Flood Emergency Response & Disaster Supply-Chain Platform**

> **Core Operating Philosophy:** *Agents negotiate, solvers decide, humans approve.*

## Architecture

```mermaid
flowchart LR
    S["Sentinel (Weather & Gauge)"] --> HM["hazardModel.ts (r_e, sigma_e, T_close)"]
    SS["SupplyScout & Procurement"] --> IL["inventoryLedger.ts (Atomic Double-Entry)"]
    NT["NeedsTriage & Firewall"] --> SF["sanitizer.ts (Schema + Injection Guard)"]
    HM --> RS["routeSolver.ts (MinHeap Dijkstra + Cache)"]
    IL --> CN["contractNet.ts (CFP -> Bid -> Award)"]
    RS --> CN
    CN --> GG["Guardian Gate (Risk / Expiry / Fuel / Cold-Chain)"]
    GG -->|Hold| CMD["Commander (Approve / Veto + RBAC)"]
    GG -->|Safe| DP["Dispatcher & fleetTracker.ts"]
    DP --> CM["Comms (EN / TE / HI + Z6 Offline Queue)"]
    CMD --> AL["auditLog.ts (Hash-Chained Ledger)"]
```

## Quick Start

```bash
cd lifeline-mesh
npm install
npm run dev
```

## Verification Commands

- `npm run typecheck` — Strict TypeScript check (`strict`, `noImplicitAny`, `noUncheckedIndexedAccess`)
- `npm run lint` — ESLint + `jsx-a11y` strict rules
- `npm test` — Vitest unit, integration, simulation, and accessibility test suites
- `npm run build` — Production bundle with local Tailwind CSS (zero external CDN scripts)

## Threat Model Summary (OWASP & LLM Top 10)

| Control | Implementation |
| :--- | :--- |
| Prompt-Injection Firewall (`SEC-01`) | `src/security/sanitizer.ts` validates allowlisted zones/items, strips markup, blocks injection signatures, and fences untrusted text in `<untrusted_citizen_report>` tags. LLMs have zero write authority. |
| Zero-XSS & Strict CSP (`SEC-02`) | React JSX escaping only; strict CSP in `index.html` (`default-src 'self'`, `object-src 'none'`). |
| RBAC (`SEC-03`) | `src/security/rbac.ts` enforces `Commander` / `Operator` / `Viewer` permissions in the domain controller and logs `403` denials. |
| Tamper-Evident Audit (`SEC-04`) | `src/security/auditLog.ts` maintains a hash-chained ledger with integrity verification and tamper simulation. |
| Idempotency & Zero-PII (`SEC-05`) | Deterministic hashed reporter keys and token-bucket rate limiting (`max 5 SOS / 10 sim-min`). |
| Secrets Hygiene (`SEC-06`) | Zero hardcoded keys; optional Gemini API key lives in volatile memory only. |
