import type { AuditEntry, Role } from '../types/domain';
import { deterministicHash } from './sanitizer';

const MAX_AUDIT_ENTRIES = 1000;
const GENESIS_HASH = '0000000000000000';

export function computeAuditHashSync(input: string): string {
  return deterministicHash(input);
}

export async function computeSha256Hex(input: string): Promise<string> {
  if (typeof globalThis.crypto?.subtle !== 'undefined') {
    const encoded = new TextEncoder().encode(input);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return computeAuditHashSync(input);
}

export class AuditLogChain {
  private entries: AuditEntry[] = [];
  private seqCounter = 0;

  getAll(): readonly AuditEntry[] {
    return this.entries;
  }

  clear(): void {
    this.entries = [];
    this.seqCounter = 0;
  }

  append(params: {
    simMinute: number;
    actorRole: Role;
    action: string;
    detail: string;
  }): AuditEntry {
    this.seqCounter += 1;
    const prevHash =
      this.entries.length > 0
        ? (this.entries[this.entries.length - 1]?.entryHash ?? GENESIS_HASH)
        : GENESIS_HASH;

    const payloadHash = computeAuditHashSync(
      `${params.simMinute}|${params.actorRole}|${params.action}|${params.detail}`,
    );
    const entryHash = computeAuditHashSync(
      `${this.seqCounter}|${prevHash}|${payloadHash}`,
    );

    const entry: AuditEntry = {
      seq: this.seqCounter,
      simMinute: params.simMinute,
      actorRole: params.actorRole,
      action: params.action,
      payloadHash,
      prevHash,
      entryHash,
      detail: params.detail,
    };

    this.entries.push(entry);
    if (this.entries.length > MAX_AUDIT_ENTRIES) {
      this.entries = this.entries.slice(this.entries.length - MAX_AUDIT_ENTRIES);
    }
    return entry;
  }

  verifyIntegrity(): { valid: boolean; corruptedSeq: number | null } {
    if (this.entries.length === 0) {
      return { valid: true, corruptedSeq: null };
    }

    let expectedPrevHash = GENESIS_HASH;
    // If ring buffer wrapped, anchor on first entry's prevHash
    if (this.entries[0] && this.entries[0].seq > 1) {
      expectedPrevHash = this.entries[0].prevHash;
    }

    for (const entry of this.entries) {
      if (entry.prevHash !== expectedPrevHash) {
        return { valid: false, corruptedSeq: entry.seq };
      }
      const expectedPayload = computeAuditHashSync(
        `${entry.simMinute}|${entry.actorRole}|${entry.action}|${entry.detail}`,
      );
      const expectedHash = computeAuditHashSync(
        `${entry.seq}|${entry.prevHash}|${expectedPayload}`,
      );
      if (
        entry.payloadHash !== expectedPayload ||
        entry.entryHash !== expectedHash
      ) {
        return { valid: false, corruptedSeq: entry.seq };
      }
      expectedPrevHash = entry.entryHash;
    }

    return { valid: true, corruptedSeq: null };
  }

  simulateTamper(): number | null {
    if (this.entries.length === 0) return null;
    const targetIdx = Math.floor(this.entries.length / 2);
    const target = this.entries[targetIdx];
    if (!target) return null;
    this.entries[targetIdx] = {
      ...target,
      detail: `${target.detail} [TAMPERED]`,
    };
    return target.seq;
  }

  exportJson(): string {
    return JSON.stringify(this.entries, null, 2);
  }
}
