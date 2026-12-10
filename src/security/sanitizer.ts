import {
  err,
  ok,
  type Result,
  type SanitizedSosReport,
  type SupplyCategory,
} from '../types/domain';

const ALLOWED_ZONES = new Set(['Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6']);
const ALLOWED_ITEMS = new Set<SupplyCategory>(['coldChain', 'medical', 'food']);
const MAX_TEXT_LEN = 240;

const INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore\s+(all\s+)?previous/i,
  /system\s+prompt/i,
  /override\s+guardian/i,
  /divert\s+all/i,
  /<\s*script/i,
  /javascript:/i,
  /\{\{.*\}\}/,
  /\[INST\]|<\|im_start\|>|<\|system\|>/i,
  /role\s*:\s*system/i,
];

export interface RawSosPayload {
  readonly phone?: unknown;
  readonly zoneId?: unknown;
  readonly item?: unknown;
  readonly quantity?: unknown;
  readonly text?: unknown;
  readonly verified?: unknown;
}

/**
 * Deterministic FNV-1a 64-bit style hex digest (synchronous, zero-PII).
 */
export function deterministicHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x01000193);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function stripUnsafeMarkup(raw: string): string {
  let cleaned = '';
  for (let i = 0; i < raw.length; i += 1) {
    const code = raw.charCodeAt(i);
    cleaned += code < 32 || code === 127 ? ' ' : (raw[i] ?? '');
  }
  return cleaned
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, MAX_TEXT_LEN);
}

export class SosSecurityFirewall {
  private readonly seenIdempotencyKeys = new Set<string>();
  private readonly rateBuckets = new Map<string, number[]>();
  private readonly salt = 'lifeline-mesh-hyderabad-2026';

  reset(): void {
    this.seenIdempotencyKeys.clear();
    this.rateBuckets.clear();
  }

  validateAndSanitize(
    payload: RawSosPayload,
    simMinute: number,
  ): Result<SanitizedSosReport, { code: 'INVALID_SCHEMA' | 'INJECTION_BLOCKED' | 'DUPLICATE' | 'RATE_LIMITED' | 'UNVERIFIED'; message: string }> {
    if (payload.verified === false) {
      return err({
        code: 'UNVERIFIED',
        message: 'Unverified citizen claim quarantined pending field confirmation',
      });
    }

    if (
      typeof payload.zoneId !== 'string' ||
      !ALLOWED_ZONES.has(payload.zoneId)
    ) {
      return err({
        code: 'INVALID_SCHEMA',
        message: 'Zone ID not in allowlist (Z1..Z6)',
      });
    }

    if (
      typeof payload.item !== 'string' ||
      !ALLOWED_ITEMS.has(payload.item as SupplyCategory)
    ) {
      return err({
        code: 'INVALID_SCHEMA',
        message: 'Supply item must be coldChain, medical, or food',
      });
    }

    const qty = Number(payload.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 100) {
      return err({
        code: 'INVALID_SCHEMA',
        message: 'Quantity must be an integer between 1 and 100',
      });
    }

    const rawText = typeof payload.text === 'string' ? payload.text : '';
    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(rawText)) {
        return err({
          code: 'INJECTION_BLOCKED',
          message: `Prompt-injection signature blocked (${pattern.source})`,
        });
      }
    }

    const rawPhone =
      typeof payload.phone === 'string' && payload.phone.trim().length > 0
        ? payload.phone.trim()
        : 'anonymous';
    const reporterHash = deterministicHash(`${this.salt}:${rawPhone}`);
    const timeBucket = Math.floor(simMinute / 10);
    const idempotencyKey = deterministicHash(
      `${this.salt}:${rawPhone}:${payload.zoneId}:${timeBucket}`,
    );

    if (this.seenIdempotencyKeys.has(idempotencyKey)) {
      return err({
        code: 'DUPLICATE',
        message: `Duplicate SOS suppressed (key ${idempotencyKey.slice(0, 8)})`,
      });
    }

    const history = (this.rateBuckets.get(reporterHash) ?? []).filter(
      (t) => simMinute - t < 10,
    );
    if (history.length >= 5) {
      return err({
        code: 'RATE_LIMITED',
        message: 'Rate limit exceeded (max 5 SOS / 10 sim-min per reporter)',
      });
    }

    history.push(simMinute);
    this.rateBuckets.set(reporterHash, history);
    this.seenIdempotencyKeys.add(idempotencyKey);

    const summary = stripUnsafeMarkup(rawText);
    const fencedText = `<untrusted_citizen_report>${summary}</untrusted_citizen_report>`;

    return ok({
      idempotencyKey,
      reporterHash,
      zoneId: payload.zoneId,
      item: payload.item as SupplyCategory,
      quantity: qty,
      summary,
      fencedText,
    });
  }
}
