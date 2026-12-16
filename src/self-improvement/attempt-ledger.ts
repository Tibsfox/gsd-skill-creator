/**
 * Attempt ledger: the append-only improvement memory and variant archive of
 * the self-improvement layer. One AttemptRecord per attempted change to a
 * skill, agent, team, chipset, memory rule or dream rule, rejected and failed
 * attempts included.
 *
 * New module. src/flywheel/lineage.ts joins source -> concept -> skill ->
 * activation but records no attempts, and src/bounded-learning/audit-log.ts
 * logs threshold changes only; neither keeps the attempt history a
 * self-modifying loop needs. The append/parse conventions follow
 * src/memory/dream-pass-log.ts (one JSON line per record, a tolerant parser,
 * a record rebuilt from checked fields so unknown keys never reach a reader);
 * the file IO lives in attempt-io.ts and this module is pure.
 *
 * Rules and their sources:
 * - Every attempt is appended, rejected ones included, and nothing is
 *   removed: ASGM's Evolution Memory (arXiv 2612.12732) and the Darwin Godel
 *   Machine archive that keeps every valid agent (arXiv 2505.22954). Records
 *   that regress or miss their prediction are kept too (arXiv 2611.18856,
 *   2610.21887).
 * - Outcome labels (classifyOutcome) are ASGM's Evolution Memory labels
 *   BASELINE, IMPROVED, REGRESSED, NEUTRAL, REJECTED, FAILED
 *   (arXiv 2612.12732), plus HELD for a gate that abstains (see types.ts).
 * - Identity is content-derived (attemptId): the same content gives the same
 *   id, so a duplicate line is recognisable and lineage links are by hash.
 * - Revert by hash (revertCandidate): Godel Agent leaves keep-or-revert to the
 *   model, which restores old code from recall (arXiv 2410.04444); ASGM keeps
 *   each node as a snapshot with version history and a child as a diff
 *   against its parent (arXiv 2612.12732). The candidate is the nearest good
 *   ancestor that carries a contentHash, so a revert restores bytes by hash.
 * - Prediction calibration (predictionCalibration): a falsifiable expected
 *   delta is recorded before scoring and compared with the measured delta
 *   afterwards. 2610.14662 finds no detectable target-specific repair in 145
 *   DGM self-modifications (12 repaired against 16.4 expected), so whether
 *   failure feedback directs a change is a measured question, not an
 *   assumption; ASGM records the Meta Agent's suggested change categories
 *   beside what the implementer actually changed so a failed child can be
 *   attributed to the diagnosis or the implementation (arXiv 2612.12732);
 *   SIM writes predicted fixed tasks before evaluation and checks them after
 *   (arXiv 2611.18856); AHE finds fix predictions about 5x above random and
 *   regression predictions only about 2x (arXiv 2604.25850). The ledger keeps
 *   the scalar version of that comparison: signed error expected - actual,
 *   positive when the proposer was over-optimistic.
 *
 * Hash: attemptId is the first 16 hex characters of sha256 over the
 * canonical JSON, computed with node:crypto directly. sha() in
 * src/dream/finding-identity.ts was considered and not used because it
 * appends a NUL after each part, so it does not compute sha256 of the
 * canonical string, which is the definition here.
 *
 * Pure: no file system, no network, no clock, no randomness.
 *
 * @module self-improvement/attempt-ledger
 * @see arXiv 2612.12732, 2505.22954, 2410.04444, 2611.18856, 2610.21887, 2604.25850, 2610.14662
 */

import { createHash } from 'node:crypto';
import {
  CHANGE_CATEGORIES,
  OUTCOME_LABELS,
  TAMPER_LABELS,
  TARGET_KINDS,
} from './types.js';
import type {
  AttemptRecord,
  ChangeCategory,
  GateDecision,
  ImprovementTarget,
  ItemScore,
  OutcomeLabel,
  TamperLabel,
  TargetKind,
} from './types.js';

// ─── Canonical form and identity ─────────────────────────────────────────────

/** JSON with object keys sorted at every level; undefined object fields dropped, undefined array items written as null (as JSON.stringify does). */
function canonicalJson(v: unknown): string {
  if (v === null) return 'null';
  if (Array.isArray(v)) {
    return '[' + v.map((x) => (x === undefined || typeof x === 'function' ? 'null' : canonicalJson(x))).join(',') + ']';
  }
  if (typeof v === 'object') {
    const obj = v as Record<string, unknown>;
    const keys = Object.keys(obj).filter((k) => obj[k] !== undefined && typeof obj[k] !== 'function').sort();
    return '{' + keys.map((k) => JSON.stringify(k) + ':' + canonicalJson(obj[k])).join(',') + '}';
  }
  if (typeof v === 'number') return Number.isFinite(v) ? JSON.stringify(v) : 'null';
  const s = JSON.stringify(v);
  return s === undefined ? 'null' : s;
}

/**
 * Deterministic JSON of an attempt without its id: keys sorted at every
 * level, undefined fields dropped. A top-level `id` passed in at run time is
 * left out too, so attemptId(record) reproduces record.id for a full record.
 */
export function canonicalAttempt(r: Omit<AttemptRecord, 'id'>): string {
  const { id: _ignored, ...rest } = r as Omit<AttemptRecord, 'id'> & { id?: unknown };
  return canonicalJson(rest);
}

/** First 16 hex characters of sha256(canonicalAttempt(r)). The same content gives the same id. */
export function attemptId(r: Omit<AttemptRecord, 'id'>): string {
  return createHash('sha256').update(canonicalAttempt(r), 'utf8').digest('hex').slice(0, 16);
}

// ─── Validation (checked rebuild) ────────────────────────────────────────────

type Validated = { ok: true; record: AttemptRecord } | { ok: false; error: string };

const TARGET_KIND_SET: ReadonlySet<string> = new Set(TARGET_KINDS);
const OUTCOME_SET: ReadonlySet<string> = new Set(OUTCOME_LABELS);
const TAMPER_SET: ReadonlySet<string> = new Set(TAMPER_LABELS);
const CATEGORY_SET: ReadonlySet<string> = new Set(CHANGE_CATEGORIES);
const GATE_DECISIONS: ReadonlySet<string> = new Set(['commit', 'reject', 'hold']);

/** ISO 8601 date-time with a zone: 2026-12-16T10:00Z, 2026-12-16T10:00:00.123+02:00. */
const ISO_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,9})?)?(?:Z|[+-](\d{2}):(\d{2}))$/;

/** True for an ISO 8601 date-time with a zone that names a real calendar day and clock time. */
export function isIsoDateTime(s: unknown): s is string {
  if (typeof s !== 'string') return false;
  const m = ISO_DATE_TIME.exec(s);
  if (!m) return false;
  const [y, mo, d, h, mi] = [m[1], m[2], m[3], m[4], m[5]].map(Number) as [number, number, number, number, number];
  const sec = m[6] === undefined ? 0 : Number(m[6]);
  const zh = m[7] === undefined ? 0 : Number(m[7]);
  const zm = m[8] === undefined ? 0 : Number(m[8]);
  if (h > 23 || mi > 59 || sec > 59 || zh > 23 || zm > 59) return false;
  // Date.parse rolls 2026-02-31 over to March, so check the calendar day separately.
  const day = new Date(Date.UTC(y, mo - 1, d));
  if (day.getUTCFullYear() !== y || day.getUTCMonth() !== mo - 1 || day.getUTCDate() !== d) return false;
  return Number.isFinite(Date.parse(s));
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.length > 0;
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === 'string');
}

class Invalid extends Error {}

function optString(v: Record<string, unknown>, key: string, where: string): string | undefined {
  const x = v[key];
  if (x === undefined) return undefined;
  if (typeof x !== 'string') throw new Invalid(`${where}${key} must be a string`);
  return x;
}

function optNumber(v: Record<string, unknown>, key: string, where: string): number | undefined {
  const x = v[key];
  if (x === undefined) return undefined;
  if (!isFiniteNumber(x)) throw new Invalid(`${where}${key} must be a finite number`);
  return x;
}

function rebuild(raw: unknown): AttemptRecord {
  if (!isObject(raw)) throw new Invalid('record must be a JSON object');
  if (raw.schema !== 1) throw new Invalid('schema must be 1');
  if (!isNonEmptyString(raw.id)) throw new Invalid('id must be a non-empty string');

  const t = raw.target;
  if (!isObject(t)) throw new Invalid('target must be an object');
  if (typeof t.kind !== 'string' || !TARGET_KIND_SET.has(t.kind)) throw new Invalid(`target.kind must be one of ${TARGET_KINDS.join(', ')}`);
  if (!isNonEmptyString(t.name)) throw new Invalid('target.name must be a non-empty string');
  const target: ImprovementTarget = { kind: t.kind as TargetKind, name: t.name };
  const tpath = optString(t, 'path', 'target.');
  if (tpath !== undefined) target.path = tpath;

  if (raw.parentId !== null && typeof raw.parentId !== 'string') throw new Invalid('parentId must be a string or null');
  if (!isIsoDateTime(raw.createdAt)) throw new Invalid('createdAt must be an ISO 8601 date-time with a zone');
  if (typeof raw.proposer !== 'string') throw new Invalid('proposer must be a string');
  if (!isStringArray(raw.changedPaths)) throw new Invalid('changedPaths must be an array of strings');
  if (typeof raw.outcome !== 'string' || !OUTCOME_SET.has(raw.outcome)) throw new Invalid(`outcome must be one of ${OUTCOME_LABELS.join(', ')}`);

  const rec: AttemptRecord = {
    schema: 1,
    id: raw.id,
    target,
    parentId: raw.parentId,
    createdAt: raw.createdAt,
    proposer: raw.proposer,
    changedPaths: [...raw.changedPaths],
    outcome: raw.outcome as OutcomeLabel,
  };

  const verifier = optString(raw, 'verifier', '');
  if (verifier !== undefined) rec.verifier = verifier;

  if (raw.diagnosis !== undefined) {
    const d = raw.diagnosis;
    if (!isObject(d)) throw new Invalid('diagnosis must be an object');
    if (!Array.isArray(d.categories)) throw new Invalid('diagnosis.categories must be an array');
    for (const c of d.categories) {
      if (typeof c !== 'string' || !CATEGORY_SET.has(c)) throw new Invalid(`diagnosis.categories: ${JSON.stringify(c)} is not one of ${CHANGE_CATEGORIES.join(', ')}`);
    }
    const diagnosis: NonNullable<AttemptRecord['diagnosis']> = { categories: [...d.categories] as ChangeCategory[] };
    const failureLabel = optString(d, 'failureLabel', 'diagnosis.');
    if (failureLabel !== undefined) diagnosis.failureLabel = failureLabel;
    const summary = optString(d, 'summary', 'diagnosis.');
    if (summary !== undefined) diagnosis.summary = summary;
    rec.diagnosis = diagnosis;
  }

  const contentHash = optString(raw, 'contentHash', '');
  if (contentHash !== undefined) rec.contentHash = contentHash;
  if (raw.fileHashes !== undefined) {
    const fh = raw.fileHashes;
    if (!isObject(fh)) throw new Invalid('fileHashes must be an object of string values');
    const entries = Object.entries(fh);
    for (const [k, v] of entries) {
      if (typeof v !== 'string') throw new Invalid(`fileHashes[${JSON.stringify(k)}] must be a string`);
    }
    // Object.fromEntries defines own properties, so a key named __proto__ stays a plain key.
    rec.fileHashes = Object.fromEntries(entries) as Record<string, string>;
  }
  const scoreBefore = optNumber(raw, 'scoreBefore', '');
  if (scoreBefore !== undefined) rec.scoreBefore = scoreBefore;
  const scoreAfter = optNumber(raw, 'scoreAfter', '');
  if (scoreAfter !== undefined) rec.scoreAfter = scoreAfter;
  const delta = optNumber(raw, 'delta', '');
  if (delta !== undefined) rec.delta = delta;

  if (raw.prediction !== undefined) {
    const p = raw.prediction;
    if (!isObject(p)) throw new Invalid('prediction must be an object');
    if (!isFiniteNumber(p.expectedDelta)) throw new Invalid('prediction.expectedDelta must be a finite number');
    const prediction: NonNullable<AttemptRecord['prediction']> = { expectedDelta: p.expectedDelta };
    const rationale = optString(p, 'rationale', 'prediction.');
    if (rationale !== undefined) prediction.rationale = rationale;
    rec.prediction = prediction;
  }

  if (raw.perItem !== undefined) {
    if (!Array.isArray(raw.perItem)) throw new Invalid('perItem must be an array');
    const items: ItemScore[] = [];
    raw.perItem.forEach((it, i) => {
      if (!isObject(it)) throw new Invalid(`perItem[${i}] must be an object`);
      if (typeof it.itemId !== 'string') throw new Invalid(`perItem[${i}].itemId must be a string`);
      if (!isFiniteNumber(it.before) || !isFiniteNumber(it.after)) throw new Invalid(`perItem[${i}].before and .after must be finite numbers`);
      items.push({ itemId: it.itemId, before: it.before, after: it.after });
    });
    rec.perItem = items;
  }

  if (raw.gate !== undefined) {
    const g = raw.gate;
    if (!isObject(g)) throw new Invalid('gate must be an object');
    if (typeof g.decision !== 'string' || !GATE_DECISIONS.has(g.decision)) throw new Invalid('gate.decision must be commit, reject or hold');
    if (!isStringArray(g.reasons)) throw new Invalid('gate.reasons must be an array of strings');
    rec.gate = { decision: g.decision as GateDecision, reasons: [...g.reasons] };
  }

  if (raw.tamper !== undefined) {
    if (!Array.isArray(raw.tamper)) throw new Invalid('tamper must be an array');
    for (const l of raw.tamper) {
      if (typeof l !== 'string' || !TAMPER_SET.has(l)) throw new Invalid(`tamper: ${JSON.stringify(l)} is not one of ${TAMPER_LABELS.join(', ')}`);
    }
    rec.tamper = [...raw.tamper] as TamperLabel[];
  }

  const evaluatorHash = optString(raw, 'evaluatorHash', '');
  if (evaluatorHash !== undefined) rec.evaluatorHash = evaluatorHash;
  const notes = optString(raw, 'notes', '');
  if (notes !== undefined) rec.notes = notes;
  return rec;
}

/**
 * Check an unknown value against the AttemptRecord shape and rebuild it from
 * the checked fields (keys this module does not know are left behind).
 * Checks: schema 1; id a non-empty string; target.kind in TARGET_KINDS and
 * target.name non-empty; parentId a string or null; createdAt an ISO 8601
 * date-time; proposer a string; outcome in OUTCOME_LABELS; tamper labels in
 * TAMPER_LABELS; diagnosis categories in CHANGE_CATEGORIES; every number
 * finite; changedPaths a string array; fileHashes, when present, an object
 * whose values are all strings. The id is not re-derived from the content
 * here.
 */
export function validateAttempt(raw: unknown): Validated {
  try {
    return { ok: true, record: rebuild(raw) };
  } catch (e) {
    if (e instanceof Invalid) return { ok: false, error: e.message };
    throw e;
  }
}

// ─── JSONL ───────────────────────────────────────────────────────────────────

/**
 * Parse an attempt log: one JSON object per line, blank lines skipped. A line
 * that is not JSON or fails validateAttempt is reported with its 1-based line
 * number and skipped; a bad line is never fatal. Records come back in file order.
 */
export function parseAttemptLog(text: string): { records: AttemptRecord[]; errors: { line: number; error: string }[] } {
  const records: AttemptRecord[] = [];
  const errors: { line: number; error: string }[] = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i]!.trim();
    if (!trimmed) continue;
    let v: unknown;
    try {
      v = JSON.parse(trimmed);
    } catch (e) {
      errors.push({ line: i + 1, error: 'not JSON: ' + (e instanceof Error ? e.message : String(e)) });
      continue;
    }
    const r = validateAttempt(v);
    if (r.ok) records.push(r.record);
    else errors.push({ line: i + 1, error: r.error });
  }
  return { records, errors };
}

/** One line of the log: the record as JSON with sorted keys, ending in a newline. */
export function serializeAttempt(r: AttemptRecord): string {
  return canonicalJson(r) + '\n';
}

// ─── Outcome ─────────────────────────────────────────────────────────────────

/**
 * ASGM's outcome label for one attempt (arXiv 2612.12732, Evolution Memory),
 * with HELD for a gate that abstained. Order: FAILED if the attempt broke;
 * REJECTED if refused or the gate said reject; HELD if the gate said hold;
 * BASELINE when there is no parent; otherwise, when both scores are finite,
 * IMPROVED / REGRESSED by scoreAfter - scoreBefore beyond epsilon and NEUTRAL
 * when |delta| <= epsilon (default 0); NEUTRAL when a score is missing.
 * A negative or non-finite epsilon is read as 0.
 */
export function classifyOutcome(input: {
  hasParent: boolean;
  failed?: boolean;
  rejected?: boolean;
  gate?: { decision: GateDecision };
  scoreBefore?: number;
  scoreAfter?: number;
  epsilon?: number;
}): OutcomeLabel {
  if (input.failed) return 'FAILED';
  if (input.rejected || input.gate?.decision === 'reject') return 'REJECTED';
  if (input.gate?.decision === 'hold') return 'HELD';
  if (!input.hasParent) return 'BASELINE';
  const eps = isFiniteNumber(input.epsilon) && input.epsilon > 0 ? input.epsilon : 0;
  if (isFiniteNumber(input.scoreBefore) && isFiniteNumber(input.scoreAfter)) {
    const delta = input.scoreAfter - input.scoreBefore;
    if (Math.abs(delta) <= eps) return 'NEUTRAL';
    return delta > 0 ? 'IMPROVED' : 'REGRESSED';
  }
  return 'NEUTRAL';
}

// ─── Queries ─────────────────────────────────────────────────────────────────

/** True when two targets name the same artifact (kind and name; the path is not compared). */
export function sameTarget(a: Pick<ImprovementTarget, 'kind' | 'name'>, b: Pick<ImprovementTarget, 'kind' | 'name'>): boolean {
  return a.kind === b.kind && a.name === b.name;
}

function timeOf(r: AttemptRecord): number {
  const t = Date.parse(r.createdAt);
  return Number.isFinite(t) ? t : -Infinity;
}

/**
 * The newest attempt of a target: the greatest createdAt (compared as
 * instants, not as strings, so offsets and precision do not matter); among
 * equal instants the later line in file order wins.
 */
export function latestForTarget(records: readonly AttemptRecord[], target: Pick<ImprovementTarget, 'kind' | 'name'>): AttemptRecord | undefined {
  let best: AttemptRecord | undefined;
  let bestT = -Infinity;
  for (const r of records) {
    if (!sameTarget(r.target, target)) continue;
    const t = timeOf(r);
    if (best === undefined || t >= bestT) {
      best = r;
      bestT = t;
    }
  }
  return best;
}

/** Number of distinct child attempts per parent id (a record repeated with the same id counts once). */
export function childrenCount(records: readonly AttemptRecord[]): Map<string, number> {
  const out = new Map<string, number>();
  const seen = new Set<string>();
  for (const r of records) {
    if (r.parentId === null || seen.has(r.id)) continue;
    seen.add(r.id);
    out.set(r.parentId, (out.get(r.parentId) ?? 0) + 1);
  }
  return out;
}

function indexById(records: readonly AttemptRecord[]): Map<string, AttemptRecord> {
  const m = new Map<string, AttemptRecord>();
  for (const r of records) if (!m.has(r.id)) m.set(r.id, r);
  return m;
}

/**
 * The ancestor chain of an attempt, root first and the attempt last. Stops at
 * a parent id that is not in the records and at a cycle (an id seen twice),
 * so it never loops. An unknown id gives an empty array.
 */
export function lineageOf(records: readonly AttemptRecord[], id: string): AttemptRecord[] {
  const byId = indexById(records);
  const chain: AttemptRecord[] = [];
  const visited = new Set<string>();
  let cur = byId.get(id);
  while (cur !== undefined && !visited.has(cur.id)) {
    visited.add(cur.id);
    chain.push(cur);
    cur = cur.parentId === null ? undefined : byId.get(cur.parentId);
  }
  return chain.reverse();
}

/** Outcomes a revert may land on: a measured version that was not worse than its parent. */
const REVERTIBLE: ReadonlySet<OutcomeLabel> = new Set<OutcomeLabel>(['BASELINE', 'IMPROVED', 'NEUTRAL']);

/**
 * Where a revert of a target should land: walking from the target's latest
 * attempt (included) up its ancestor chain, the first attempt of that target
 * whose outcome is BASELINE, IMPROVED or NEUTRAL and that carries a
 * contentHash. Restoring that hash replaces recall of old content
 * (arXiv 2410.04444) with a content-addressed restore (arXiv 2612.12732).
 * "Newest" is the position on the chain, closest to the latest attempt.
 */
export function revertCandidate(records: readonly AttemptRecord[], target: Pick<ImprovementTarget, 'kind' | 'name'>): AttemptRecord | undefined {
  const latest = latestForTarget(records, target);
  if (latest === undefined) return undefined;
  const chain = lineageOf(records, latest.id).reverse();
  return chain.find((r) => sameTarget(r.target, target) && REVERTIBLE.has(r.outcome) && isNonEmptyString(r.contentHash));
}

/**
 * How well recorded predictions matched measured deltas, over the records
 * that carry both a finite prediction.expectedDelta and a finite delta.
 * signed error = expected - actual (positive: over-optimistic);
 * meanAbsError is the mean of |error|; signAgreement is the share of records
 * whose expected and actual deltas have the same sign (Math.sign, so 0
 * agrees only with 0). n = 0 gives NaN for the three rates.
 * Grounded in arXiv 2610.14662, 2612.12732, 2611.18856 and 2604.25850 (see
 * the module header).
 */
export function predictionCalibration(records: readonly AttemptRecord[]): { n: number; meanAbsError: number; meanSignedError: number; signAgreement: number } {
  let n = 0, abs = 0, signed = 0, agree = 0;
  for (const r of records) {
    const expected = r.prediction?.expectedDelta;
    const actual = r.delta;
    if (!isFiniteNumber(expected) || !isFiniteNumber(actual)) continue;
    const e = expected - actual;
    n++;
    abs += Math.abs(e);
    signed += e;
    if (Math.sign(expected) === Math.sign(actual)) agree++;
  }
  if (n === 0) return { n: 0, meanAbsError: NaN, meanSignedError: NaN, signAgreement: NaN };
  return { n, meanAbsError: abs / n, meanSignedError: signed / n, signAgreement: agree / n };
}

/** Number of attempts per outcome label (every label present, zero when absent), optionally for one target. */
export function outcomeCounts(records: readonly AttemptRecord[], target?: Pick<ImprovementTarget, 'kind' | 'name'>): Record<OutcomeLabel, number> {
  const out = Object.fromEntries(OUTCOME_LABELS.map((l) => [l, 0])) as Record<OutcomeLabel, number>;
  for (const r of records) {
    if (target !== undefined && !sameTarget(r.target, target)) continue;
    if (OUTCOME_SET.has(r.outcome)) out[r.outcome]++;
  }
  return out;
}
