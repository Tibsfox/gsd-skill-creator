/**
 * Input fingerprint of a dream (improvements note item 6): hashes of what the
 * dream read, so a dream whose inputs and engine match the previous one can be
 * saved as a stub, and eval can tell an engine change from an input change.
 *
 * Hashes only. No memory id, file name, path or text is stored: every value is
 * a sha256 digest over sorted inputs, so a withheld memory cannot be
 * recovered from a fingerprint.
 *
 * @module dream/fingerprint
 */

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ensureProcessAllowed } from '../security/process-context.js';
import type { DreamInputFingerprint, MemoryDoc } from './types.js';

/**
 * The record fingerprint plus one hash over the remaining inputs that change a
 * record (operator decisions, idea seeds, src terms, full/incremental, config).
 * Defined here rather than in types.ts; the extra key is optional, so records
 * written with the plain DreamInputFingerprint still type-check.
 */
export interface DreamFingerprint extends DreamInputFingerprint {
  /** sha256 over decisions, seeds, src terms, the full flag and the session config. */
  inputs?: string;
}

function sha(parts: readonly string[]): string {
  const h = createHash('sha256');
  for (const p of parts) { h.update(p); h.update('\0'); }
  return h.digest('hex');
}

/** Stable JSON: object keys sorted, so the same value always hashes the same. */
function stable(v: unknown): string {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (v instanceof Set) return stable([...v].map(String).sort());
  if (v instanceof Map) return stable([...v.entries()].sort((a, b) => (String(a[0]) < String(b[0]) ? -1 : 1)));
  if (v !== null && typeof v === 'object') {
    return '{' + Object.keys(v as Record<string, unknown>).sort().map((k) => JSON.stringify(k) + ':' + stable((v as Record<string, unknown>)[k])).join(',') + '}';
  }
  return JSON.stringify(v) ?? 'null';
}

/**
 * Hash of the memory store: per doc a hash of its id, frontmatter fields the
 * engine reads (name, description, type, declared keys, withheld, missing
 * fields), modification time and body; the per-doc hashes sorted, plus the
 * raw MEMORY.md text. Withheld docs are included (their change must count),
 * but only as digests.
 */
export function memoryFingerprint(docs: readonly MemoryDoc[], indexRaw: string): string {
  const per = docs.map((d) => sha([d.id, d.name, d.description, d.type, String(d.modifiedMs), String(d.withheld), stable(d.missingFields), stable(d.declared ?? null), d.body])).sort();
  return sha(['memory/v1', sha([indexRaw]), ...per]);
}

/**
 * Hash of every session stream and tool trace in the directory (all *.jsonl,
 * by name, size and mtime). The whole directory, not the replay window: the
 * window moves with the last dream, so a windowed hash would never match.
 */
export function sessionsFingerprint(sessionsDir: string): string {
  const rows: string[] = [];
  if (existsSync(sessionsDir)) {
    for (const f of readdirSync(sessionsDir).sort()) {
      // The live observe session (current.*) grows while a dream runs; hashing it would make every dream look changed.
      if (!f.endsWith('.jsonl') || f.startsWith('current.')) continue;
      try {
        const st = statSync(join(sessionsDir, f));
        if (st.isFile()) rows.push(f + ':' + st.size + ':' + Math.round(st.mtimeMs));
      } catch { /* vanished between list and stat */ }
    }
  }
  return sha(['sessions/v1', ...rows]);
}

/** Repo HEAD sha, or undefined without git or a repository. */
export function repoHeadOf(repoRoot: string): string | undefined {
  const args = ['rev-parse', '--verify', '-q', 'HEAD'];
  ensureProcessAllowed(undefined, 'dream/fingerprint', 'exec-file-sync', 'git', args);
  try {
    const out = execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return /^[0-9a-f]{7,64}$/.test(out) ? out : undefined;
  } catch {
    return undefined;
  }
}

/** Hash of the other inputs that change a record. */
export function inputsFingerprint(parts: { decisions?: unknown; seeds?: unknown; srcTerms?: ReadonlySet<string>; full?: boolean; config?: unknown; transcripts?: unknown; runtimePasses?: unknown }): string {
  const base = ['inputs/v1', stable(parts.decisions ?? null), stable(parts.seeds ?? null), stable(parts.srcTerms ? [...parts.srcTerms].sort() : null), String(parts.full === true), stable(parts.config ?? null)];
  // Transcript facts (session-facts.ts) only when given, so dreams without them keep their old hash.
  const withTranscripts = parts.transcripts === undefined ? base : [...base, stable(parts.transcripts)];
  // Runtime dream-pass log lines (runtime-passes phase), tagged so they cannot collide with the transcript part.
  return sha(parts.runtimePasses === undefined ? withTranscripts : [...withTranscripts, 'runtime-passes', stable(parts.runtimePasses)]);
}

/** True when two fingerprints have the same value for every key (a missing key matches only a missing key). */
export function sameFingerprint(a: DreamFingerprint | undefined, b: DreamFingerprint | undefined): boolean {
  if (!a || !b) return false;
  return a.memory === b.memory && a.sessions === b.sessions && a.repoHead === b.repoHead && a.inputs === b.inputs;
}
