/**
 * Verdict integrity (dream phase 'verdict-integrity'): checks over the
 * history of reviewer verdicts on dream findings, so that a verdict is not
 * counted at face value when the record behind it is unreliable.
 *
 * New module beside verdicts.ts. verdicts.ts writes the ledger
 * (findings-decisions.json, the latest verdict per key) and the append-only
 * history (findings-verdict-log.jsonl, one verdictLogLine per dream judge),
 * but nothing reads the history back. This module reads both. It reuses
 * parseVerdicts (the validity rules of a stored verdict) and rulePrecision
 * (per-rule precision) from verdicts.ts and adds no identity or hash helper.
 *
 * Rules and their sources:
 * - Flip-flops: a key whose verdict changed two or more times, for example
 *   real -> false-positive -> real. The verdict history is a record the dream
 *   plans from; FalseLead (arXiv 2612.23467) audits such records because a
 *   self-improving loop that plans from wrong conclusions in its own record
 *   goes down bad paths, so the record is audited before it is used.
 * - Bulk bursts: maximal runs of verdicts, in time order, where each verdict
 *   is within windowMs of the previous one (a gap equal to windowMs stays in
 *   the run) and the run holds at least minCount verdicts. The defaults, 15
 *   minutes and 10, are CHOSEN values, not paper values: the dream's own
 *   provenance findings showed rule precision fall from 28.1% to 18.5% in two
 *   days of bulk review with no code change.
 * - Reopened: keys whose verdict a burst replaced with a different verdict
 *   (the replaced verdict is the line's previous field when present, else
 *   the key's earlier line). Like a flip-flop this is a claim the record
 *   itself does not settle (arXiv 2612.23467).
 * - Instrument changed: a carried verdict (the latest verdict per key) whose
 *   finding came from a dream run on an engine version other than the
 *   current one. The Darwin Godel Machine (arXiv 2505.22954) reports a score
 *   that rose because a variant removed the logging its detector read: a
 *   score can move because the instrument changed. A verdict given on what an
 *   older detector produced may not apply to what the current one produces.
 *   A verdict with no dreamId, or whose dream has no known engine, is not
 *   flagged and is counted apart.
 * - Precision with and without burst verdicts, per rule: an info finding
 *   when leaving out the ledger verdicts given inside a burst moves a rule's
 *   precision by 10 points or more (compared in points rounded to one
 *   decimal, so 0.6 against 0.5 counts as 10). A rule whose precision rests
 *   on burst verdicts alone has no value without them; it is counted in the
 *   stat 'burst-only rules', not raised as a finding. FalseLead's UNSUPPORTED class
 *   (arXiv 2612.23467): a conclusion that rests on less of the record than
 *   it appears to.
 * - Evidence cutoff (arXiv 2612.23467, evidence only from records available
 *   at the cutoff): the phase uses only verdicts judged at or before nowMs.
 *   Later verdicts are counted in 'after cutoff', never used. The log is
 *   append-only, but the ledger keeps only each key's latest verdict, so a
 *   key re-judged after nowMs has lost its verdict at nowMs from the ledger.
 *   ledgerAsOf rebuilds it: the previous field of the key's first log line
 *   after nowMs (the ledger entry that line replaced) when that verdict was
 *   judged at or before nowMs and is newer than the key's latest line at or
 *   before nowMs, else that latest line; with neither, the key had no
 *   verdict at nowMs. The timeline and the precision checks both read this
 *   as-of ledger, so re-running the phase for a past dream gives the same
 *   findings and every stat but 'after cutoff' again, provided every verdict
 *   given since the log began was logged. One difference remains: a verdict
 *   known only from a previous field carries no dreamId, so the engine check
 *   counts it under 'unknown-dream lines', where the ledger entry it
 *   reconstructs may have named its dream.
 * - Parsing (arXiv 2611.38501, a gate must give the same verdict on CRLF
 *   line ends and surrounding whitespace): CRLF, blank lines and surrounding
 *   whitespace do not change what parseVerdictLog returns; a line that is not
 *   a well-formed verdictLogLine is counted and skipped.
 *
 * Coverage: the log began after the ledger, so most ledger verdicts have no
 * log line. The phase adds each ledger entry with no log line of the same key
 * and time to its timeline as a line without previous, so bursts and engine
 * versions are still seen in verdicts recorded before the log existed.
 *
 * Re-keyed verdicts: a log line keeps the key it was written under, but the
 * ledger re-keys an entry (`dream judge --migrate`, or a new verdict that
 * replaces the finding's entry under its finding/v2 key). Before any check,
 * keyAliases maps each old key to the ledger key that holds the verdict now
 * and every line is read under that key, so a re-keyed verdict is one verdict
 * of one key, not a logged line plus a ledger-only line. The map comes from
 * the entries' formerKeys; for a ledger re-keyed before formerKeys was
 * recorded, an old key is matched by the verdict itself: same judgment time,
 * verdict, phase and rule (and dream when both name one) as a ledger entry
 * or as the previous field of a line of the ledger key (that key re-judged
 * since), counted only when the match is one-to-one.
 *
 * Finding ids are short and stable: flip-<n> and reopen-<n> are numbered in
 * the time order of the line that made them (the second change, the in-burst
 * replacement), so appending to the log does not renumber earlier findings;
 * 'engine' is one grouped finding; precision-<rule> uses the rule with any
 * character outside [a-z0-9-] replaced (a '/' would read as a phase prefix),
 * and precision-<phase>-<rule> when two phases of the ledger share a rule
 * name (counted over the whole ledger, so the id does not depend on which
 * rules moved this run).
 *
 * Privacy: a reviewer note is never read into a parsed line, so no note can
 * reach a finding. Findings name keys (hashes), phase ids, rules, verdicts,
 * engine versions and dates; memoryIds and evidence are always empty.
 *
 * Pure: no fs, no clock, no randomness. The caller supplies nowMs.
 *
 * @module dream/verdict-integrity
 */

import type { DreamFinding, DreamPhase, PaperRef } from './types.js';
import { FINDING_VERDICTS, parseVerdicts, rulePrecision, type FindingVerdict, type FindingVerdicts } from './verdicts.js';

/** One line of findings-verdict-log.jsonl as verdictLogLine writes it, without the note, digest or unit fields. */
export interface VerdictLogLine {
  key: string;
  verdict: FindingVerdict;
  judgedAt: string;
  phase: string;
  rule: string;
  dreamId?: string;
  /** The verdict this one replaced in the ledger, when there was one. */
  previous?: { verdict: FindingVerdict; judgedAt: string };
}

/** A key whose verdict changed two or more times, with its verdicts in time order. */
export interface FlipFlop {
  key: string;
  sequence: FindingVerdict[];
}

/** A maximal run of verdicts each within windowMs of the previous one, holding at least minCount verdicts. */
export interface BulkBurst {
  /** judgedAt of the first and last verdict of the run. */
  start: string;
  end: string;
  count: number;
  /** Distinct keys judged in the run, sorted. */
  keys: string[];
}

/** A verdict replaced by a different verdict inside a burst (the first such replacement of its key). */
export interface ReopenedVerdict {
  key: string;
  from: FindingVerdict;
  to: FindingVerdict;
  judgedAt: string;
  phase: string;
  rule: string;
  /** Index of the burst in the bursts array passed in. */
  burst: number;
}

/** A carried verdict whose finding came from another engine version. */
export interface InstrumentChange {
  key: string;
  dreamId: string;
  engine: string;
}

/** One rule's precision over the whole ledger and with the excluded keys left out (rulePrecision both times). */
export interface PrecisionShift {
  rule: string;
  phase: string;
  /** null when the rule has no real, stale or false-positive verdict (rulePrecision). */
  all: number | null;
  withoutExcluded: number | null;
  nAll: number;
  nWithout: number;
}

/** CHOSEN: verdicts closer together than this belong to one review session (15 minutes). */
export const DEFAULT_BURST_WINDOW_MS = 15 * 60_000;
/** CHOSEN: a session of at least this many verdicts is a bulk burst. */
export const DEFAULT_BURST_MIN_COUNT = 10;
/** A precision move of this many points or more, burst verdicts left out, is reported. */
export const PRECISION_MOVE_POINTS = 10;

// ─── Parsing ─────────────────────────────────────────────────────────────────

function isTime(s: unknown): s is string {
  return typeof s === 'string' && !Number.isNaN(Date.parse(s));
}

function toLogLine(o: unknown): VerdictLogLine | null {
  if (o === null || typeof o !== 'object' || Array.isArray(o)) return null;
  const { key, previous, ...rest } = o as Record<string, unknown>;
  if (typeof key !== 'string') return null;
  // The rest of a line is a VerdictEntry: the ledger's own validity rules decide it.
  const entry = parseVerdicts({ [key]: rest })[key];
  if (!entry) return null;
  const line: VerdictLogLine = { key, verdict: entry.verdict, judgedAt: entry.judgedAt, phase: entry.phase, rule: entry.rule };
  if (entry.dreamId !== undefined) line.dreamId = entry.dreamId;
  if (previous !== undefined) {
    if (previous === null || typeof previous !== 'object' || Array.isArray(previous)) return null;
    const p = previous as Record<string, unknown>;
    if (!FINDING_VERDICTS.includes(p.verdict as FindingVerdict) || !isTime(p.judgedAt)) return null;
    line.previous = { verdict: p.verdict as FindingVerdict, judgedAt: p.judgedAt };
  }
  return line;
}

/**
 * Parse findings-verdict-log.jsonl. Blank lines are skipped and not counted;
 * a line that is not JSON, or not a verdict as verdictLogLine writes it (key,
 * verdict, judgedAt, digest, phase, rule, optional dreamId and previous), is
 * counted in errors and skipped. Lines come back in file order. The note is
 * never copied.
 */
export function parseVerdictLog(text: string): { lines: VerdictLogLine[]; errors: number } {
  const lines: VerdictLogLine[] = [];
  let errors = 0;
  for (const raw of text.split('\n')) {
    const s = raw.trim();
    if (s === '') continue;
    let o: unknown;
    try { o = JSON.parse(s); } catch { errors++; continue; }
    const line = toLogLine(o);
    if (line) lines.push(line); else errors++;
  }
  return { lines, errors };
}

// ─── Checks ──────────────────────────────────────────────────────────────────

interface Timed { line: VerdictLogLine; t: number; i: number }

/** Lines in time order, file order breaking ties; lines with an unreadable time are dropped. */
function chronological(lines: readonly VerdictLogLine[]): Timed[] {
  return lines
    .map((line, i) => ({ line, t: Date.parse(line.judgedAt), i }))
    .filter((x) => Number.isFinite(x.t))
    .sort((a, b) => a.t - b.t || a.i - b.i);
}

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Number of changes between consecutive verdicts of a sequence. */
export function verdictChanges(sequence: readonly string[]): number {
  let n = 0;
  for (let i = 1; i < sequence.length; i++) if (sequence[i] !== sequence[i - 1]) n++;
  return n;
}

/**
 * Keys whose verdict changed two or more times. The sequence is the key's
 * verdicts in time order, preceded by the previous verdict of its first line
 * when that line records one (a verdict given before the log began). Ordered
 * by the time of the second change.
 */
export function flipFlops(lines: readonly VerdictLogLine[]): FlipFlop[] {
  const seq = new Map<string, FindingVerdict[]>();
  const changes = new Map<string, number>();
  const made: { key: string; t: number; i: number }[] = [];
  for (const { line, t, i } of chronological(lines)) {
    let s = seq.get(line.key);
    if (!s) { s = line.previous ? [line.previous.verdict] : []; seq.set(line.key, s); }
    const last = s[s.length - 1];
    s.push(line.verdict);
    if (last !== undefined && last !== line.verdict) {
      const n = (changes.get(line.key) ?? 0) + 1;
      changes.set(line.key, n);
      if (n === 2) made.push({ key: line.key, t, i });
    }
  }
  made.sort((a, b) => a.t - b.t || a.i - b.i || cmp(a.key, b.key));
  return made.map((m) => ({ key: m.key, sequence: [...seq.get(m.key)!] }));
}

/**
 * Maximal runs of verdicts, in time order, where each verdict is within
 * windowMs of the previous one (inclusive) and the run holds at least
 * minCount verdicts. Defaults: 15 minutes and 10.
 */
export function bulkBursts(lines: readonly VerdictLogLine[], opts: { windowMs?: number; minCount?: number } = {}): BulkBurst[] {
  const windowMs = opts.windowMs !== undefined && Number.isFinite(opts.windowMs) && opts.windowMs >= 0 ? opts.windowMs : DEFAULT_BURST_WINDOW_MS;
  const minCount = opts.minCount !== undefined && Number.isFinite(opts.minCount) ? Math.max(1, Math.ceil(opts.minCount)) : DEFAULT_BURST_MIN_COUNT;
  const out: BulkBurst[] = [];
  let run: Timed[] = [];
  const flush = () => {
    if (run.length >= minCount) {
      out.push({ start: run[0]!.line.judgedAt, end: run[run.length - 1]!.line.judgedAt, count: run.length, keys: [...new Set(run.map((x) => x.line.key))].sort() });
    }
  };
  for (const x of chronological(lines)) {
    if (run.length > 0 && x.t - run[run.length - 1]!.t > windowMs) { flush(); run = []; }
    run.push(x);
  }
  flush();
  return out;
}

function burstSpans(bursts: readonly Pick<BulkBurst, 'start' | 'end'>[]): [number, number][] {
  return bursts.map((b) => [Date.parse(b.start), Date.parse(b.end)] as [number, number]);
}

function burstAt(spans: readonly [number, number][], t: number): number {
  return spans.findIndex(([s, e]) => t >= s && t <= e);
}

/**
 * Verdicts replaced by a different verdict inside a burst, one per key (its
 * first such replacement), in time order. The replaced verdict is the line's
 * previous field when present, else the key's earlier line; a first verdict
 * replaces nothing.
 */
export function reopenedVerdicts(lines: readonly VerdictLogLine[], bursts: readonly Pick<BulkBurst, 'start' | 'end'>[]): ReopenedVerdict[] {
  const spans = burstSpans(bursts);
  const last = new Map<string, FindingVerdict>();
  const seen = new Set<string>();
  const out: ReopenedVerdict[] = [];
  for (const { line, t } of chronological(lines)) {
    const prior = line.previous?.verdict ?? last.get(line.key);
    last.set(line.key, line.verdict);
    if (prior === undefined || prior === line.verdict || seen.has(line.key)) continue;
    const b = burstAt(spans, t);
    if (b < 0) continue;
    seen.add(line.key);
    out.push({ key: line.key, from: prior, to: line.verdict, judgedAt: line.judgedAt, phase: line.phase, rule: line.rule, burst: b });
  }
  return out;
}

/** Keys whose verdict was replaced by a different verdict inside a burst. */
export function reopened(lines: readonly VerdictLogLine[], bursts: readonly Pick<BulkBurst, 'start' | 'end'>[]): string[] {
  return reopenedVerdicts(lines, bursts).map((r) => r.key);
}

/** The latest line of each key (time order, file order breaking ties), sorted by key. */
export function latestPerKey(lines: readonly VerdictLogLine[]): VerdictLogLine[] {
  const m = new Map<string, VerdictLogLine>();
  for (const { line } of chronological(lines)) m.set(line.key, line);
  return [...m.values()].sort((a, b) => cmp(a.key, b.key));
}

/**
 * Carried verdicts (the latest line per key) whose finding came from a dream
 * run on an engine version other than currentEngine, and the number of
 * carried verdicts that could not be checked (no dreamId, or a dream with no
 * known engine). Sorted by key.
 */
export function instrumentCheck(lines: readonly VerdictLogLine[], engineByDream: ReadonlyMap<string, string>, currentEngine: string): { changed: InstrumentChange[]; unknown: number } {
  const changed: InstrumentChange[] = [];
  let unknown = 0;
  for (const l of latestPerKey(lines)) {
    const engine = l.dreamId === undefined ? undefined : engineByDream.get(l.dreamId);
    if (l.dreamId === undefined || engine === undefined) { unknown++; continue; }
    if (engine !== currentEngine) changed.push({ key: l.key, dreamId: l.dreamId, engine });
  }
  return { changed, unknown };
}

/** Carried verdicts whose finding came from another engine version than currentEngine (see instrumentCheck). */
export function instrumentChanged(lines: readonly VerdictLogLine[], engineByDream: ReadonlyMap<string, string>, currentEngine: string): InstrumentChange[] {
  return instrumentCheck(lines, engineByDream, currentEngine).changed;
}

/** Carried verdicts with no dreamId or a dream with no known engine: not flagged by instrumentChanged, counted here. */
export function unknownDreamLines(lines: readonly VerdictLogLine[], engineByDream: ReadonlyMap<string, string>): number {
  return instrumentCheck(lines, engineByDream, '').unknown;
}

/** Per rule: rulePrecision over the whole ledger and over the ledger without the excluded keys. Rows in rulePrecision order. */
export function precisionWithAndWithout(ledgerAll: FindingVerdicts, excludedKeys: ReadonlySet<string>): PrecisionShift[] {
  const kept: FindingVerdicts = {};
  for (const [k, e] of Object.entries(ledgerAll)) if (!excludedKeys.has(k)) kept[k] = e;
  const without = new Map(rulePrecision(kept).map((r) => [r.phase + '\u0000' + r.rule, r]));
  return rulePrecision(ledgerAll).map((r) => {
    const w = without.get(r.phase + '\u0000' + r.rule);
    return { rule: r.rule, phase: r.phase, all: r.precision, withoutExcluded: w ? w.precision : null, nAll: r.n, nWithout: w ? w.n : 0 };
  });
}

/** Ledger keys whose stored (latest) verdict was given inside a burst. */
export function burstVerdictKeys(ledger: FindingVerdicts, bursts: readonly Pick<BulkBurst, 'start' | 'end'>[]): Set<string> {
  const spans = burstSpans(bursts);
  const out = new Set<string>();
  for (const [k, e] of Object.entries(ledger)) {
    const t = Date.parse(e.judgedAt);
    if (Number.isFinite(t) && burstAt(spans, t) >= 0) out.add(k);
  }
  return out;
}

/**
 * The ledger as it stood at nowMs. An entry judged at or before nowMs is kept
 * as it is (the ledger holds each key's latest verdict, so it was already the
 * verdict then). For an entry judged after nowMs, the key's verdict at nowMs
 * is the previous field of its first log line after nowMs (the ledger entry
 * that line replaced) when that verdict was judged at or before nowMs and is
 * newer than the key's latest log line at or before nowMs; otherwise that
 * latest line; with neither, the key is left out (no verdict at nowMs). A
 * rebuilt entry takes verdict and judgedAt from that source and phase and
 * rule from the log line, keeps the current entry's digest and member count
 * (this module reads neither) and carries a dreamId only when it comes from a
 * log line. Keys only the log holds are not added: precision is over the
 * ledger. Pure; the input is not mutated.
 */
export function ledgerAsOf(ledger: FindingVerdicts, lines: readonly VerdictLogLine[], nowMs: number): FindingVerdicts {
  const byKey = new Map<string, Timed[]>();
  for (const x of chronological(lines)) {
    const own = byKey.get(x.line.key);
    if (own) own.push(x); else byKey.set(x.line.key, [x]);
  }
  const out: FindingVerdicts = {};
  for (const k of Object.keys(ledger).sort()) {
    const e = ledger[k]!;
    const t = Date.parse(e.judgedAt);
    if (!Number.isFinite(t)) continue;
    if (t <= nowMs) { out[k] = e; continue; }
    let before: Timed | undefined;
    let first: Timed | undefined;
    for (const x of byKey.get(k) ?? []) {
      if (x.t <= nowMs) before = x;
      else if (!first) first = x;
    }
    const prev = first?.line.previous;
    const prevT = prev ? Date.parse(prev.judgedAt) : Number.NaN;
    if (first && prev && prevT <= nowMs && (!before || prevT > before.t)) {
      out[k] = { verdict: prev.verdict, judgedAt: prev.judgedAt, digest: e.digest, phase: first.line.phase, rule: first.line.rule, members: e.members };
    } else if (before) {
      const l = before.line;
      out[k] = { verdict: l.verdict, judgedAt: l.judgedAt, digest: e.digest, phase: l.phase, rule: l.rule, members: e.members, ...(l.dreamId !== undefined ? { dreamId: l.dreamId } : {}) };
    }
  }
  return out;
}

/** Ledger entries with no log line of the same key and time, as lines without previous (verdicts the log does not hold). Sorted by key. */
export function ledgerOnlyLines(ledger: FindingVerdicts, lines: readonly VerdictLogLine[]): VerdictLogLine[] {
  const logged = new Set(lines.map((l) => l.key + '\u0000' + Date.parse(l.judgedAt)));
  const out: VerdictLogLine[] = [];
  for (const k of Object.keys(ledger).sort()) {
    const e = ledger[k]!;
    const t = Date.parse(e.judgedAt);
    if (!Number.isFinite(t) || logged.has(k + '\u0000' + t)) continue;
    out.push({ key: k, verdict: e.verdict, judgedAt: e.judgedAt, phase: e.phase, rule: e.rule, ...(e.dreamId !== undefined ? { dreamId: e.dreamId } : {}) });
  }
  return out;
}

/**
 * Old key to current ledger key, for log lines written under a key the ledger
 * has since re-keyed. First the ledger entries' formerKeys (an old key that is
 * still a ledger key, or that two entries claim, is not mapped). Then, for entries re-keyed before formerKeys was
 * recorded: a claim is an identity v3 ledger entry, or the previous field of
 * a log line of an identity v3 ledger key, whose key has no log line at that
 * time; it matches a log line whose key is neither a ledger key nor mapped
 * when time (to the millisecond), verdict, phase and rule are equal, and
 * dreamId too when both have one. An old key is mapped only when exactly one
 * ledger key's claims match it and one of those claims matches no other old
 * key; anything ambiguous stays as it is. Pure.
 */
export function keyAliases(ledger: FindingVerdicts, lines: readonly VerdictLogLine[]): Map<string, string> {
  const alias = new Map<string, string>();
  const ledgerKeys = Object.keys(ledger).sort();
  const inLedger = new Set(ledgerKeys);
  const claimedBy = new Map<string, Set<string>>();
  for (const k of ledgerKeys) {
    for (const f of ledger[k]!.formerKeys ?? []) {
      if (inLedger.has(f)) continue;
      const s = claimedBy.get(f);
      if (s) s.add(k); else claimedBy.set(f, new Set([k]));
    }
  }
  for (const [f, by] of claimedBy) if (by.size === 1) alias.set(f, [...by][0]!);
  const keyOf = (k: string) => alias.get(k) ?? k;
  // Times at which each (current) key already has a line: a claim at such a time is held under its own key.
  const heldAt = new Set<string>();
  for (const l of lines) heldAt.add(keyOf(l.key) + '\u0000' + Date.parse(l.judgedAt));
  const orphans = lines.filter((l) => !inLedger.has(l.key) && !alias.has(l.key));
  if (orphans.length === 0) return alias;
  type Claim = { key: string; t: number; verdict: FindingVerdict; phase: string; rule: string; dreamId?: string };
  const claims: Claim[] = [];
  for (const k of ledgerKeys) {
    const e = ledger[k]!;
    if (e.identity !== 3) continue;
    claims.push({ key: k, t: Date.parse(e.judgedAt), verdict: e.verdict, phase: e.phase, rule: e.rule, ...(e.dreamId !== undefined ? { dreamId: e.dreamId } : {}) });
  }
  for (const l of lines) {
    const k = keyOf(l.key);
    if (!l.previous || !inLedger.has(k) || ledger[k]!.identity !== 3) continue;
    claims.push({ key: k, t: Date.parse(l.previous.judgedAt), verdict: l.previous.verdict, phase: l.phase, rule: l.rule });
  }
  const matches = new Map<Claim, Set<string>>();
  const ledgerKeysOf = new Map<string, Set<string>>();
  for (const c of claims) {
    if (!Number.isFinite(c.t) || heldAt.has(c.key + '\u0000' + c.t)) continue;
    const olds = new Set<string>();
    for (const o of orphans) {
      if (Date.parse(o.judgedAt) !== c.t || o.verdict !== c.verdict || o.phase !== c.phase || o.rule !== c.rule) continue;
      if (c.dreamId !== undefined && o.dreamId !== undefined && c.dreamId !== o.dreamId) continue;
      olds.add(o.key);
    }
    if (olds.size === 0) continue;
    matches.set(c, olds);
    for (const o of olds) {
      const s = ledgerKeysOf.get(o);
      if (s) s.add(c.key); else ledgerKeysOf.set(o, new Set([c.key]));
    }
  }
  for (const [c, olds] of matches) {
    if (olds.size !== 1) continue;
    const o = [...olds][0]!;
    if (ledgerKeysOf.get(o)!.size === 1) alias.set(o, c.key);
  }
  return alias;
}

/** Lines with each key read through keyAliases (a line of an old key becomes a line of the ledger key that holds its verdict now). */
export function canonicalLines(lines: readonly VerdictLogLine[], aliases: ReadonlyMap<string, string>): VerdictLogLine[] {
  return lines.map((l) => { const k = aliases.get(l.key); return k === undefined ? l : { ...l, key: k }; });
}

/** Precision move in points, rounded to one decimal; null when either side is null. */
export function precisionMovePoints(s: Pick<PrecisionShift, 'all' | 'withoutExcluded'>): number | null {
  if (s.all === null || s.withoutExcluded === null) return null;
  return Math.round((s.withoutExcluded - s.all) * 1000) / 10;
}

// ─── Phase ───────────────────────────────────────────────────────────────────

export const VERDICT_INTEGRITY_PAPERS: readonly PaperRef[] = Object.freeze([
  { arxiv: '2612.23467', use: 'Audit the verdict record before the dream plans from it: verdicts that flip-flop or are replaced inside a bulk burst are claims the record does not settle, a precision that moves when burst verdicts are left out rests on less than it appears to, and only verdicts judged by the cutoff (nowMs) are used.' },
  { arxiv: '2505.22954', use: 'A score can move because the instrument changed: a carried verdict whose finding came from another engine version is reported rather than counted at face value.' },
  { arxiv: '2611.38501', use: 'A gate must give the same result on CRLF line ends and surrounding whitespace: the verdict log parser does.' },
]) as readonly PaperRef[];

export interface VerdictIntegrityInput {
  /** Text of findings-verdict-log.jsonl ('' when there is none). */
  logText: string;
  /** The ledger (findings-decisions.json through parseVerdicts). */
  ledger: FindingVerdicts;
  /** Engine version of each known dream record (DreamSessionRecord.engineVersion by dreamId). */
  engineByDream: ReadonlyMap<string, string>;
  /** ENGINE_VERSION of the running engine. */
  currentEngine: string;
  /** The dream's time: the evidence cutoff. */
  nowMs: number;
}

function txt(s: string): string {
  return s.replace(/\s+/g, ' ').trim().slice(0, 80);
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'rule';
}

function pct(x: number): string {
  return (Math.round(x * 1000) / 10).toFixed(1) + '%';
}

function plural(n: number, one: string, many: string): string {
  return n + ' ' + (n === 1 ? one : many);
}

/** Run the verdict-integrity checks and shape them as a dream phase. Pure. */
export function verdictIntegrityPhase(input: VerdictIntegrityInput): DreamPhase {
  const parsed = parseVerdictLog(input.logText);
  // Lines written under a key the ledger has since re-keyed are read under the current key (keyAliases).
  const lines = canonicalLines(parsed.lines, keyAliases(input.ledger, parsed.lines));
  const inCut = (s: string) => { const t = Date.parse(s); return Number.isFinite(t) && t <= input.nowMs; };
  // The ledger as it stood at nowMs: a key re-judged after the cutoff is read with its verdict then.
  const ledger = ledgerAsOf(input.ledger, lines, input.nowMs);
  // Every as-of entry is judged at or before nowMs, so its ledger-only lines all fall inside the cutoff.
  const extra = ledgerOnlyLines(ledger, lines);
  const timeline = [...lines.filter((l) => inCut(l.judgedAt)), ...extra];
  const afterCutoff = lines.filter((l) => !inCut(l.judgedAt)).length
    + ledgerOnlyLines(input.ledger, lines).filter((l) => !inCut(l.judgedAt)).length;
  const ledgerOnly = extra.length;

  const flips = flipFlops(timeline);
  const bursts = bulkBursts(timeline);
  const reop = reopenedVerdicts(timeline, bursts);
  const inst = instrumentCheck(timeline, input.engineByDream, input.currentEngine);
  const allShifts = precisionWithAndWithout(ledger, burstVerdictKeys(ledger, bursts));
  const shifts = allShifts.filter((s) => { const p = precisionMovePoints(s); return p !== null && Math.abs(p) >= PRECISION_MOVE_POINTS; });
  // A rule with a precision whose every real, stale or false-positive verdict was given in a burst has no "without" value to move to.
  const burstOnly = allShifts.filter((s) => s.all !== null && s.withoutExcluded === null).length;
  const latest = new Map(latestPerKey(timeline).map((l) => [l.key, l]));

  const findings: DreamFinding[] = [];
  flips.forEach((f, n) => {
    const l = latest.get(f.key)!;
    findings.push({
      id: 'flip-' + (n + 1),
      title: 'Verdict changed ' + verdictChanges(f.sequence) + ' times on one ' + txt(l.phase) + '/' + txt(l.rule) + ' finding',
      detail: 'Key ' + f.key + ' was judged ' + f.sequence.join(' -> ') + '. A verdict that keeps changing is not counted at face value.',
      memoryIds: [], evidence: [],
      action: 'Settle the verdict once, with the reasoning written where the next reviewer reads it, before the rule\'s precision is used.',
      severity: 'review',
    });
  });
  reop.forEach((r, n) => {
    const b = bursts[r.burst]!;
    findings.push({
      id: 'reopen-' + (n + 1),
      title: 'Verdict on a ' + txt(r.phase) + '/' + txt(r.rule) + ' finding replaced inside a bulk review burst',
      detail: 'Key ' + r.key + ': ' + r.from + ' replaced by ' + r.to + ' at ' + r.judgedAt + ', inside a burst of ' + b.count + ' verdicts from ' + b.start + ' to ' + b.end + '.',
      memoryIds: [], evidence: [],
      action: 'Re-check this verdict outside a bulk session before it is counted.',
      severity: 'review',
    });
  });
  if (inst.changed.length > 0) {
    const byEngine = new Map<string, number>();
    for (const c of inst.changed) byEngine.set(c.engine, (byEngine.get(c.engine) ?? 0) + 1);
    const groups = [...byEngine.entries()].sort((a, b) => cmp(a[0], b[0])).map(([e, n]) => txt(e) + ' (' + n + ')').join(', ');
    findings.push({
      id: 'engine',
      title: plural(inst.changed.length, 'carried verdict was', 'carried verdicts were') + ' given on findings from another engine version',
      detail: 'Current engine ' + txt(input.currentEngine) + '; engine that produced the judged finding: ' + groups + '. '
        + plural(inst.unknown, 'carried verdict names', 'carried verdicts name') + ' no dream or a dream with no recorded engine and ' + (inst.unknown === 1 ? 'was' : 'were') + ' not checked.',
      memoryIds: [], evidence: [],
      action: 'Before counting these verdicts, re-judge the findings of rules whose detector changed since the engine that produced them.',
      severity: 'info',
    });
  }
  // Collisions are counted over every rule in the ledger, not only the rules reported this run, so an id does not change when another phase's rule of the same name starts to move.
  const slugCount = new Map<string, number>();
  for (const s of allShifts) slugCount.set(slug(s.rule), (slugCount.get(slug(s.rule)) ?? 0) + 1);
  const used = new Set<string>();
  for (const s of shifts) {
    let id = 'precision-' + (slugCount.get(slug(s.rule))! > 1 ? slug(s.phase) + '-' : '') + slug(s.rule);
    while (used.has(id)) id += '-x';
    used.add(id);
    const p = precisionMovePoints(s)!;
    findings.push({
      id,
      title: 'Precision of ' + txt(s.phase) + '/' + txt(s.rule) + ' moves ' + (p > 0 ? '+' : '') + p.toFixed(1) + ' points without burst verdicts',
      detail: 'All verdicts: ' + pct(s.all!) + ' (n=' + s.nAll + '); without the ' + (s.nAll - s.nWithout) + ' given inside bulk review bursts: ' + pct(s.withoutExcluded!) + ' (n=' + s.nWithout + ').',
      memoryIds: [], evidence: [],
      action: 'Read this rule\'s precision as resting on bulk review; re-judge a sample outside a burst before acting on it.',
      severity: 'info',
    });
  }

  return {
    id: 'verdict-integrity', title: 'Verdict integrity', stage: 'Hypnagogia',
    summary: 'Audits the verdict history for verdicts that flip-flopped, verdicts replaced inside bulk review bursts, verdicts given on findings from another engine version and rules whose precision rests on burst verdicts, so a verdict whose record is unreliable is not counted at face value.',
    papers: VERDICT_INTEGRITY_PAPERS.map((p) => ({ ...p })),
    findings,
    stats: {
      verdicts: timeline.length,
      keys: new Set(timeline.map((l) => l.key)).size,
      'flip-flops': flips.length,
      bursts: bursts.length,
      'burst verdicts': bursts.reduce((a, b) => a + b.count, 0),
      reopened: reop.length,
      'instrument-changed': inst.changed.length,
      'unknown-dream lines': inst.unknown,
      'burst-only rules': burstOnly,
      'bad lines': parsed.errors,
      'ledger-only verdicts': ledgerOnly,
      'after cutoff': afterCutoff,
    },
  };
}
