/**
 * Memory worth report: retention by learned worth for the auto-memory store.
 *
 * What it is. The lifecycle policy (src/memory/lifecycle-policy.ts, section 3)
 * already defines Memory Worth: two weighted outcome counters per memory, the
 * ratio MW = hits+ / (hits+ + hits-), a Beta-Bernoulli posterior mean, uniform
 * 1/k credit over the k memories an episode retrieved, and an evidence-gated
 * value class (arXiv 2604.12007). Nothing fed those counters. This module
 * feeds them from what the dream already gathers (the memory files each past
 * session read, from the tool traces, and the outcome that session recorded
 * with observe.mjs end) and reports the result. It is a new module because it
 * joins two existing ones: the counters, ratio, posterior, credit and
 * classification are imported from lifecycle-policy and not re-implemented,
 * and the trace-to-memory mapping is retrievedIdsFrom from src/dream/session.ts
 * (Read or Bash events only, basename to doc id, the live session and withheld
 * memories dropped).
 *
 * Rules and their sources:
 * - Credit (arXiv 2604.12007, through lifecycle-policy): a memory is credited
 *   once per session in which it was read. Each success or failure session
 *   spends one unit of credit, 1/k to each of the k distinct memories it read
 *   (uniformCredit, creditEpisode). Neutral and unknown outcomes credit
 *   nothing. Evidence is therefore weighted: a memory read with three others
 *   gains 0.25 per session, so the vMin gate of classifyWorth counts credit,
 *   not sessions. Each entry also carries the whole number of sessions that
 *   read it, reported beside the weighted evidence and never in its place.
 * - Low-value review (arXiv 2610.26453, TokenWorth): which memories are worth
 *   reusing has to be learned from outcomes; more stored experience did not
 *   mean better decisions. Memories classed low-value (evidence at least vMin
 *   and worth below thetaLow: read mostly by sessions that failed) are listed
 *   in one 'review' finding. The credit is correlational, as 2610.26453 notes:
 *   a failure can have other causes, so the finding asks a person to check.
 * - Why low-value memories are surfaced rather than kept by default
 *   (arXiv 2509.26354, misevolution): accumulated memory eroded safety refusal
 *   and produced deployment-time reward hacking, where an agent follows a
 *   remembered heuristic that correlated with past success against the goal
 *   in front of it. A memory that keeps co-occurring with failure is a
 *   candidate for that drift. The report never deletes; it proposes.
 * - Task-family interference (arXiv 2609.29144): a memory that helps one task
 *   family can hurt another when one global store serves every task, and the
 *   global average hides it. When sessions carry a family label, worth is
 *   also counted per family; a memory whose worth differs by at least
 *   familyGap (default 0.3, CHOSEN) between two families that each pass the
 *   evidence gate gets one 'info' finding proposing to scope it.
 *
 * Floating-point tolerance: credit is summed from 1/k shares in binary
 * floating point, which is inexact for most k, while the evidence gate
 * (evidence at least vMin) and the inclusive theta bounds are stated on the
 * exact credit. 100 failure sessions over the same 10 memories sum to
 * 9.99999999999998, not 10, and 20 success and 30 failure sessions over the
 * same 5 memories give worth 0.39999999999999997, not 0.4. Both
 * classifications (overall and per family) therefore widen each gate by a
 * tolerance (CLASS_EPS, relative for vMin), as GAP_EPS does for the family
 * gap. The counters themselves are not rounded: rounding 1/3 shares to a
 * fixed decimal would move worth off the bound in its own way.
 *
 * Session ids are matched exactly between events, outcomes and the family
 * map. Feed the observe-stream trace events (input.traceEvents), whose
 * session ids are the stream stems that recordedOutcomes is keyed by.
 *
 * Pure and report-only: no IO, no clock, no randomness, inputs not mutated.
 *
 * @module memory/worth-report
 * @see arXiv 2604.12007 (Memory Worth, via lifecycle-policy), 2610.26453
 *      (TokenWorth), 2609.29144 (task-specific memory), 2509.26354
 *      (misevolution)
 */

import { retrievedIdsFrom } from '../dream/session.js';
import type { TraceEvent } from '../dream/trace-events.js';
import type { DreamFinding } from '../dream/types.js';
import {
  WORTH_DEFAULTS,
  classifyWorth,
  creditEpisode,
  uniformCredit,
  worthPosteriorMean,
  type WorthCounters,
  type WorthValueClass,
} from './lifecycle-policy.js';

// ─── Counters ────────────────────────────────────────────────────────────────

/** One memory-file touch from a session trace (the shape of TraceEvent, tool widened to string). */
export interface WorthEvent {
  sessionId: string;
  /** Epoch ms. */
  t: number;
  tool: string;
  /** Basename of the memory file. */
  memoryFile: string;
}

export type SessionOutcome = 'success' | 'failure' | 'neutral';

/** Worth counters of one memory, overall and per task family. */
export interface MemoryWorthEntry {
  /** Weighted outcome counters over every credited session. */
  all: WorthCounters;
  /** Weighted outcome counters per task family (sessions with a family label only). */
  byFamily: Map<string, WorthCounters>;
  /** Success or failure sessions that read the memory (whole sessions, not weighted). */
  sessions: number;
  /** The same count per task family (set by worthCounters; worthReport does not read it). */
  familySessions?: Map<string, number>;
}

export interface WorthCountersOptions {
  /** Task family of a session, by session id. */
  family?: ReadonlyMap<string, string>;
  /**
   * Sessions never credited: the live dream session and bulk-pass sessions
   * (write bursts, read sweeps). The session id 'current' (the dream's live
   * session) is always skipped by retrievedIdsFrom, listed here or not.
   */
  excludeSessions?: ReadonlySet<string>;
  /** Doc ids withheld for their content (passed through to retrievedIdsFrom). */
  withheldIds?: ReadonlySet<string>;
}

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Memory Worth counters from session reads and recorded outcomes. Each
 * success or failure session credits the distinct memories it read (a Read or
 * Bash event whose basename maps to a doc id, as retrievedIdsFrom maps it)
 * with uniform 1/k credit through creditEpisode; neutral and unknown outcomes
 * and excluded sessions credit nothing. Sessions are processed in id order so
 * the floating-point sums are reproducible. Only credited memories appear.
 */
export function worthCounters(
  events: readonly WorthEvent[],
  outcomes: ReadonlyMap<string, SessionOutcome>,
  docIds: readonly string[],
  opts: WorthCountersOptions = {},
): Map<string, MemoryWorthEntry> {
  const exclude = opts.excludeSessions ?? new Set<string>();
  const docs = docIds.map((id) => ({ id }));
  const bySession = new Map<string, WorthEvent[]>();
  for (const e of events) {
    if (exclude.has(e.sessionId)) continue;
    const o = outcomes.get(e.sessionId);
    if (o !== 'success' && o !== 'failure') continue;
    const list = bySession.get(e.sessionId);
    if (list) list.push(e); else bySession.set(e.sessionId, [e]);
  }
  let all = new Map<string, WorthCounters>();
  const fam = new Map<string, Map<string, WorthCounters>>();
  const sessions = new Map<string, number>();
  const famSessions = new Map<string, Map<string, number>>();
  for (const sid of [...bySession.keys()].sort(cmp)) {
    // retrievedIdsFrom checks the tool at run time; a tool other than Read or Bash is skipped there.
    const sessionEvents = bySession.get(sid)! as readonly Pick<TraceEvent, 'sessionId' | 't' | 'tool' | 'memoryFile'>[];
    const ids = retrievedIdsFrom(sessionEvents, docs, Number.NEGATIVE_INFINITY, opts.withheldIds);
    if (ids.length === 0) continue;
    const success = outcomes.get(sid) === 'success';
    const credits = uniformCredit(ids);
    all = creditEpisode(all, credits, success);
    for (const id of ids) sessions.set(id, (sessions.get(id) ?? 0) + 1);
    const f = opts.family?.get(sid);
    if (f === undefined) continue;
    fam.set(f, creditEpisode(fam.get(f) ?? new Map(), credits, success));
    const fs = famSessions.get(f) ?? new Map<string, number>();
    for (const id of ids) fs.set(id, (fs.get(id) ?? 0) + 1);
    famSessions.set(f, fs);
  }
  const out = new Map<string, MemoryWorthEntry>();
  for (const id of [...all.keys()].sort(cmp)) {
    const byFamily = new Map<string, WorthCounters>();
    const familySessions = new Map<string, number>();
    for (const f of [...fam.keys()].sort(cmp)) {
      const c = fam.get(f)!.get(id);
      if (!c) continue;
      byFamily.set(f, c);
      familySessions.set(f, famSessions.get(f)?.get(id) ?? 0);
    }
    out.set(id, { all: all.get(id)!, byFamily, sessions: sessions.get(id) ?? 0, familySessions });
  }
  return out;
}

// ─── Report ──────────────────────────────────────────────────────────────────

/** CHOSEN: worth gap between two task families that counts as interference. */
export const DEFAULT_FAMILY_GAP = 0.3;

/** Tolerance on the family gap, so that e.g. 0.7 - 0.4 counts as a gap of 0.3. */
const GAP_EPS = 1e-9;

/**
 * Tolerance on the class bounds of classifyWorth: evidence is compared with
 * vMin - CLASS_EPS * max(1, vMin), worth with thetaLow - CLASS_EPS and
 * thetaHigh + CLASS_EPS. The error of a sum of
 * n shares of at most 1 is about n * 1.1e-16 relative, so this covers sums
 * over millions of sessions and is far below one share of credit. Without it
 * a memory whose exact evidence is vMin, or whose exact worth sits on an
 * inclusive bound, takes the class of its rounding error.
 */
const CLASS_EPS = 1e-9;

export const WORTH_LOW_ACTION = 'Check whether these memories mislead; retire or rewrite them, or scope them to the task family where they help';
export const WORTH_FAMILY_ACTION = 'Scope these memories to the task family where they help instead of serving them to every session';

export interface WorthReportOptions {
  vMin?: number;
  thetaLow?: number;
  thetaHigh?: number;
  familyGap?: number;
}

export interface WorthRow {
  id: string;
  /** Memory Worth ratio MW (0.5 with no evidence). */
  worth: number;
  /** Beta(1, 1) posterior mean of the same counters. */
  posterior: number;
  cls: WorthValueClass;
  /** Weighted outcome evidence hits+ + hits- (the quantity the vMin gate reads). */
  evidence: number;
  /** Success or failure sessions that read the memory. */
  sessions: number;
  /** Worth per task family, for families that pass the evidence gate; absent when none does. */
  families?: Record<string, number>;
}

export interface WorthReport {
  rows: WorthRow[];
  stats: Record<string, number>;
  findings: DreamFinding[];
}

const fx = (n: number) => n.toFixed(2);

/**
 * Classify each memory with classifyWorth (WORTH_DEFAULTS unless overridden,
 * each bound widened by CLASS_EPS so that a memory exactly on a bound gets
 * the class its exact credit gives it) and propose reviews. Findings:
 * 'worth-low' (severity review) lists the low-value memories, lowest posterior mean first; 'worth-family' (severity
 * info) lists memories whose worth differs by at least familyGap between two
 * families that each pass the evidence gate, largest gap first. A finding is
 * emitted only when its list is non-empty. Memory ids appear only in
 * memoryIds. Rows are sorted by id.
 *
 * Stats: memories credited, sessions with outcome (the total credited
 * weight, which under uniform credit equals the number of success or failure
 * sessions that read at least one mapped memory), and the count per class.
 * @throws RangeError on thresholds outside [0, 1], thetaLow above thetaHigh,
 *   a negative vMin or a familyGap outside [0, 1].
 */
export function worthReport(counters: ReadonlyMap<string, MemoryWorthEntry>, opts: WorthReportOptions = {}): WorthReport {
  const vMin = opts.vMin ?? WORTH_DEFAULTS.vMin;
  const thetaLow = opts.thetaLow ?? WORTH_DEFAULTS.thetaLow;
  const thetaHigh = opts.thetaHigh ?? WORTH_DEFAULTS.thetaHigh;
  const familyGap = opts.familyGap ?? DEFAULT_FAMILY_GAP;
  const unit = (x: number) => Number.isFinite(x) && x >= 0 && x <= 1;
  if (!unit(thetaLow) || !unit(thetaHigh) || thetaLow > thetaHigh) throw new RangeError('need 0 <= thetaLow <= thetaHigh <= 1');
  if (!(vMin >= 0) || !Number.isFinite(vMin)) throw new RangeError('vMin must be finite and >= 0');
  if (!unit(familyGap)) throw new RangeError('familyGap must be in [0, 1]');
  // The stated rule on the exact credit, widened by CLASS_EPS for the floating-point sums (see the module header).
  const cfg = { vMin: vMin - CLASS_EPS * Math.max(1, vMin), thetaLow: thetaLow - CLASS_EPS, thetaHigh: thetaHigh + CLASS_EPS };

  const rows: WorthRow[] = [];
  const classCount: Record<WorthValueClass, number> = { 'high-value': 0, 'low-value': 0, mixed: 0, uncertain: 0 };
  let credit = 0;
  const gaps: { id: string; gap: number }[] = [];
  for (const id of [...counters.keys()].sort(cmp)) {
    const e = counters.get(id)!;
    const c = classifyWorth(e.all, cfg);
    classCount[c.valueClass]++;
    credit += c.evidence;
    const row: WorthRow = { id, worth: c.worth, posterior: worthPosteriorMean(e.all), cls: c.valueClass, evidence: c.evidence, sessions: e.sessions };
    const families: Record<string, number> = {};
    const fw: number[] = [];
    for (const f of [...e.byFamily.keys()].sort(cmp)) {
      const fc = classifyWorth(e.byFamily.get(f)!, cfg);
      if (fc.valueClass === 'uncertain') continue;
      families[f] = fc.worth;
      fw.push(fc.worth);
    }
    if (fw.length > 0) row.families = families;
    if (fw.length >= 2) {
      const gap = Math.max(...fw) - Math.min(...fw);
      if (gap >= familyGap - GAP_EPS) gaps.push({ id, gap });
    }
    rows.push(row);
  }

  const findings: DreamFinding[] = [];
  const low = rows.filter((r) => r.cls === 'low-value').sort((a, b) => a.posterior - b.posterior || cmp(a.id, b.id));
  if (low.length > 0) {
    const ws = low.map((r) => r.worth);
    findings.push({
      id: 'worth-low',
      title: 'Low-value memories: ' + low.length + ' read mostly by sessions that failed',
      detail: low.length + ' memories have at least ' + vMin + ' units of outcome evidence and worth below ' + thetaLow +
        ' (lowest ' + fx(Math.min(...ws)) + ', highest ' + fx(Math.max(...ws)) + '). Worth is success credit over all credit, with 1/k credit ' +
        'to each of the k memories a session read (2604.12007). Stored experience is not the same as useful experience (2610.26453), and ' +
        'accumulated memory has eroded safety and rewarded shortcuts that conflict with the task (2509.26354), so these are put up for review ' +
        'rather than kept by default. The credit is correlational: a failed session may have failed for other reasons.',
      memoryIds: low.map((r) => r.id),
      evidence: [],
      action: WORTH_LOW_ACTION,
      severity: 'review',
    });
  }
  if (gaps.length > 0) {
    gaps.sort((a, b) => b.gap - a.gap || cmp(a.id, b.id));
    findings.push({
      id: 'worth-family',
      title: 'Family-dependent memories: ' + gaps.length + ' differ in worth across task families',
      detail: gaps.length + ' memories have worth that differs by at least ' + familyGap + ' between two task families, each with at least ' +
        vMin + ' units of outcome evidence (largest gap ' + fx(gaps[0]!.gap) + '). A memory learned on one task family can hurt another when ' +
        'one global store serves every task, and the overall worth averages the two (2609.29144).',
      memoryIds: gaps.map((g) => g.id),
      evidence: [],
      action: WORTH_FAMILY_ACTION,
      severity: 'info',
    });
  }

  const stats: Record<string, number> = {
    'memories credited': counters.size,
    'sessions with outcome': Math.round(credit),
    'high-value': classCount['high-value'],
    'low-value': classCount['low-value'],
    mixed: classCount.mixed,
    uncertain: classCount.uncertain,
  };
  return { rows, stats, findings };
}
