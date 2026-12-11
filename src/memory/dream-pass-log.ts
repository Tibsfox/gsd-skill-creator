/**
 * Dream-pass audit log: one JSON line per dream pass of the runtime memory.
 *
 * ReadWriteReflect runs an advisory dream pass on reflection (feature flag
 * memory_dream_pass) and used to keep the result only in process, so it was
 * gone at exit and nothing could review it later. This module turns a
 * DreamPassResult into a small record and appends it to a JSONL file the
 * caller names (by convention <dir of the long-term JSONL>/dream-pass.jsonl).
 *
 * Why a log at all:
 *   - a memory's consolidation decisions should leave a governance record
 *     that can be audited and rolled back (arXiv 2609.33013);
 *   - forgetting decisions should be audit-logged (SCM, arXiv 2604.20943);
 *   - maintenance should keep append-only audit records (Memory as
 *     Metabolism, arXiv 2604.12034).
 *
 * COUNTS AND REASONS ONLY. A record holds how many entries were in the bank,
 * merged, dropped, kept and refused, the reason names of refused merges, the
 * probe and fact-check counts, and one row per ledger change (rationale, how
 * many sources, instability). It holds no entry id, no entry content and no
 * rule text. That is what makes the log safe to read later without a privacy
 * scrub, and why forgetting an entry needs no change to the log. The price:
 * the log says that a pass merged or dropped, not which entries; the exact
 * undo record stays in process (lastDreamPass), and undoAvailable only says
 * whether one existed.
 *
 * The three strings a record can carry are kept closed: reason and kind names
 * outside the known sets are counted under 'other', and a passId that is not
 * a short plain label is written as 'pass'. The parser rebuilds every record
 * from checked fields, so an extra key on a line never reaches a reader.
 *
 * Only appendDreamPassLog touches the disk; everything else is pure.
 *
 * @module memory/dream-pass-log
 * @see arXiv 2609.33013, 2604.20943, 2604.12034
 */

import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import type { DreamPassResult, FactGateReport } from './dream-pass.js';

// ─── Types ───────────────────────────────────────────────────────────────────

/** Conventional file name of the log, beside the long-term JSONL. */
export const DREAM_PASS_LOG_FILE = 'dream-pass.jsonl';

/** Ledger rationale as logged; a rationale this version does not know is 'other'. */
export type DreamPassLogRationale = 'failure-cluster' | 'routine-drop' | 'other';

/** One line of the dream-pass log. Counts and reasons only (see the module header). */
export interface DreamPassLogRecord {
  schema: 1;
  /** The caller's label for the pass (ReadWriteReflect: rwr-<epoch ms>). Never entry text. */
  passId: string;
  /** Pass time, epoch ms. */
  now: number;
  fired: boolean;
  committed: boolean;
  counts: {
    /** Entries in the bank the pass was given (before any change). */
    bank: number;
    region: number;
    deferred: number;
    merged: number;
    droppedRoutine: number;
    kept: number;
    rules: number;
    proposals: number;
    refusedMerges: number;
  };
  /** Refused merges per reason name; a merge with two reasons counts under both. */
  refusalReasons: Record<string, number>;
  probe: { probes: number; lost: number; distortion: number };
  facts: FactGateReport;
  /** One row per ledger change, in ledger order. */
  ledger: { rationale: DreamPassLogRationale; sources: number; instability: number | null }[];
  /** Whether the pass produced an undo record (it is not stored here). */
  undoAvailable: boolean;
}

// ─── Closed vocabularies ─────────────────────────────────────────────────────

/** MergeRefusalReason of dream-pass.ts, plus the catch-all. */
const REFUSAL_REASONS: ReadonlySet<string> = new Set([
  'judge', 'unanimity', 'coverage', 'length', 'probe-evidence', 'fact-presence', 'summarizer', 'other',
]);

/** Fact kinds of fact-tokens.ts, the three extra keys dream-pass.ts reports, plus the catch-all. */
const FACT_KINDS: ReadonlySet<string> = new Set([
  'number', 'version', 'date', 'path', 'sha', 'identifier', 'negation', 'unique', 'unsupported', 'error', 'other',
]);

const PASS_ID_SHAPE = /^[A-Za-z0-9_.:-]{1,80}$/;

/** A passId is a label; anything else is replaced so free text cannot enter through it. */
function safePassId(v: unknown): string {
  return typeof v === 'string' && PASS_ID_SHAPE.test(v) ? v : 'pass';
}

function count(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null;
}

/** Largest epoch ms a Date can hold; a pass time beyond it cannot be formatted by a reader. */
const MAX_EPOCH_MS = 8.64e15;

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Copy a name-to-count map, moving every name outside `allowed` under 'other'. */
function foldCounts(v: unknown, allowed: ReadonlySet<string>): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isObject(v)) return out;
  for (const [k, raw] of Object.entries(v)) {
    const n = count(raw);
    if (n === null) continue;
    const key = allowed.has(k) ? k : 'other';
    out[key] = (out[key] ?? 0) + n;
  }
  return out;
}

function rationaleOf(v: unknown): DreamPassLogRationale {
  return v === 'failure-cluster' || v === 'routine-drop' ? v : 'other';
}

// ─── Result to record ────────────────────────────────────────────────────────

/**
 * Reduce a dream-pass result to its log record. Pure. `bankSize` is the size
 * of the bank the pass was given: result.bank is the bank after the pass, so
 * it cannot stand in for it.
 */
export function toDreamPassLogRecord(
  result: DreamPassResult,
  meta: { passId: string; now: number; bankSize: number },
): DreamPassLogRecord {
  const reasons: Record<string, number> = {};
  for (const m of result.refusedMerges) {
    // A set, so a reason named twice for one merge still counts that merge once.
    for (const r of new Set(m.reasons)) reasons[r] = (reasons[r] ?? 0) + 1;
  }
  return {
    schema: 1,
    passId: safePassId(meta.passId),
    now: meta.now,
    fired: result.fired,
    committed: result.committed,
    counts: {
      bank: meta.bankSize,
      region: result.regionIds.length,
      deferred: result.deferredIds.length,
      merged: result.mergedIds.length,
      droppedRoutine: result.droppedRoutineIds.length,
      kept: result.keptIds.length,
      rules: result.rules.length,
      proposals: result.proposals.length,
      refusedMerges: result.refusedMerges.length,
    },
    refusalReasons: foldCounts(reasons, REFUSAL_REASONS),
    probe: {
      probes: result.probeReport.results.length,
      lost: result.probeReport.lostIds.length,
      distortion: result.probeReport.distortion,
    },
    facts: {
      checked: result.factReport.checked,
      refused: result.factReport.refused,
      missingByKind: foldCounts(result.factReport.missingByKind, FACT_KINDS),
      routineKept: result.factReport.routineKept,
    },
    ledger: result.ledger.map((l) => ({
      rationale: rationaleOf(l.rationale),
      sources: l.sourceIds.length,
      instability: l.instabilityScore,
    })),
    undoAvailable: result.undo !== null,
  };
}

// ─── Checked rebuild (shared by the parser and the append) ───────────────────

/**
 * Rebuild a record from an unknown value, field by field. Returns null when
 * the value is not a schema-1 record with the expected booleans and numbers
 * (counts finite and not negative, the pass time a valid epoch ms).
 * Keys this module does not know are left behind.
 */
function rebuildRecord(v: unknown): DreamPassLogRecord | null {
  if (!isObject(v) || v.schema !== 1) return null;
  if (typeof v.passId !== 'string') return null;
  if (typeof v.now !== 'number' || !Number.isFinite(v.now) || v.now < 0 || v.now > MAX_EPOCH_MS) return null;
  if (typeof v.fired !== 'boolean' || typeof v.committed !== 'boolean' || typeof v.undoAvailable !== 'boolean') return null;
  if (!isObject(v.counts) || !isObject(v.probe) || !isObject(v.facts) || !isObject(v.refusalReasons) || !Array.isArray(v.ledger)) return null;

  const c = v.counts;
  const bank = count(c.bank), region = count(c.region), deferred = count(c.deferred), merged = count(c.merged);
  const droppedRoutine = count(c.droppedRoutine), kept = count(c.kept), rules = count(c.rules);
  const proposals = count(c.proposals), refusedMerges = count(c.refusedMerges);
  if (bank === null || region === null || deferred === null || merged === null || droppedRoutine === null ||
      kept === null || rules === null || proposals === null || refusedMerges === null) return null;

  const probes = count(v.probe.probes), lost = count(v.probe.lost), distortion = count(v.probe.distortion);
  if (probes === null || lost === null || distortion === null) return null;

  const checked = count(v.facts.checked), refused = count(v.facts.refused), routineKept = count(v.facts.routineKept);
  if (checked === null || refused === null || routineKept === null) return null;

  const ledger: DreamPassLogRecord['ledger'] = [];
  for (const row of v.ledger) {
    if (!isObject(row)) return null;
    const sources = count(row.sources);
    const instability = row.instability === null ? null : count(row.instability);
    if (sources === null || (row.instability !== null && instability === null)) return null;
    ledger.push({ rationale: rationaleOf(row.rationale), sources, instability });
  }

  return {
    schema: 1,
    passId: safePassId(v.passId),
    now: v.now,
    fired: v.fired,
    committed: v.committed,
    counts: { bank, region, deferred, merged, droppedRoutine, kept, rules, proposals, refusedMerges },
    refusalReasons: foldCounts(v.refusalReasons, REFUSAL_REASONS),
    probe: { probes, lost, distortion },
    facts: { checked, refused, missingByKind: foldCounts(v.facts.missingByKind, FACT_KINDS), routineKept },
    ledger,
    undoAvailable: v.undoAvailable,
  };
}

// ─── Append ──────────────────────────────────────────────────────────────────

/**
 * Append one record as one JSON line, creating the directory when needed.
 * Append-only: this module never rewrites or truncates the file.
 *
 * The record is rebuilt from its checked fields first, so only counts and
 * known names reach the disk whatever the caller passed. Throws on a record
 * that does not pass the check and on any file-system error; a caller on a
 * hot path (ReadWriteReflect) catches, so reflection is never affected.
 */
export function appendDreamPassLog(path: string, record: DreamPassLogRecord): void {
  const clean = rebuildRecord(record);
  if (clean === null) throw new Error('dream-pass log: record failed the shape check, nothing written');
  mkdirSync(dirname(path), { recursive: true });
  appendFileSync(path, JSON.stringify(clean) + '\n', 'utf8');
}

// ─── Parse ───────────────────────────────────────────────────────────────────

/**
 * Parse the text of a dream-pass log. Tolerant: blank lines, lines that are
 * not JSON, other schema versions and records with a missing or non-numeric
 * field are skipped. Records come back in file order.
 */
export function parseDreamPassLog(text: string): DreamPassLogRecord[] {
  const out: DreamPassLogRecord[] = [];
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let v: unknown;
    try {
      v = JSON.parse(trimmed);
    } catch {
      continue;
    }
    const rec = rebuildRecord(v);
    if (rec !== null) out.push(rec);
  }
  return out;
}
