/**
 * Dream eval: does dreaming help? A measurement across persisted dream
 * records, read against the current memory store and the operator's idea
 * decisions. Four signals, each kept separate instead of one opaque score:
 *
 *   1. Probe answerability  Each memory a dream annotated becomes a probe (its
 *                           description). A lexical retriever over the CURRENT
 *                           store (tokenize as session.ts does, top-k by token
 *                           overlap) answers it when it returns that memory or
 *                           one whose name carries all of its name tokens. The
 *                           index holds name and body only: descriptions are
 *                           held out, else every probe would find its own text.
 *                           Reported per record, with the trend across records.
 *   2. Idea churn           Per consecutive pair of records: ideas added,
 *                           closed (now done/dismissed), faded (dropped while
 *                           still open) and persistent (open in both).
 *   3. Decision reversal    Decisions whose note says the decision was taken
 *                           back (anywhere for an open decision, at the start of
 *                           the note for a closed one), decisions set to open
 *                           for an idea a record shows closed or accepted,
 *                           ideas that were accepted or closed and later show
 *                           up open again, and new open ideas whose title
 *                           restates a closed or accepted one (IDF-weighted
 *                           Jaccard over titles with parentheticals removed,
 *                           so shared template words carry little weight).
 *   4. Finding stability    Per phase, the share of the newer dream's finding
 *                           titles that the previous dream also produced
 *                           (digits masked, as views.ts findingKey does).
 *
 * Pure and advisory: takes data as arguments, reads no clock, does no IO and
 * writes nothing. Withheld material is filtered before measuring (records go
 * through scrubRecordWithheld with the current withheld ids, docs and notes
 * through isWithheldText) and text is
 * passed through scrubHomePaths before it can reach the report.
 *
 * @module dream/eval
 */

import { tokenize } from '../memory/scorer.js';
import { isWithheldText } from './memory-docs.js';
import { scrubHomePaths } from './session.js';
import { esc, wikiNav, wikiPage } from './wiki.js';
import { scrubDreamRecord, withheldMatcher } from './privacy.js';
import { rulePrecision, type FindingVerdicts, type RulePrecision } from './verdicts.js';
import type { IdeaDecisions, IdeaEntry, IdeaStatus } from './ideation.js';
import { isStubRecord } from './types.js';
import { ideaClaimPaths } from './resolution.js';
import type { DreamSessionRecord, MemoryDoc, MemoryNote } from './types.js';
import type { ProbeSetReport, SourceStats } from './probes.js';

// ─── Configuration ───────────────────────────────────────────────────────────

/** Eval configuration. Values marked CHOSEN have no paper source. */
export interface DreamEvalConfig {
  /** CHOSEN: retriever depth; a probe is answered within the top k. */
  k: number;
  /** CHOSEN: IDF-weighted title Jaccard at which a new idea restates a closed one. */
  resurfaceThreshold: number;
  /** CHOSEN: trend deltas below this are reported as flat. */
  flatDelta: number;
  /** Cap on listed items (unanswered probes, reversals). */
  maxListed: number;
  /** From the improvements note (item 10): days after acceptance in which a commit or a close counts as yield. */
  yieldWindowDays: number;
}

export const DEFAULT_EVAL_CONFIG: Readonly<DreamEvalConfig> = Object.freeze({
  k: 5,
  resurfaceThreshold: 0.6,
  flatDelta: 0.01,
  maxListed: 25,
  yieldWindowDays: 14,
});

// ─── Report types ────────────────────────────────────────────────────────────

export interface ProbeRecordResult {
  dreamId: string;
  now: number;
  /** Memories with a non-empty, tokenizable description. */
  probes: number;
  answered: number;
  /** answered / probes, or null when there were no probes. */
  rate: number | null;
  /** Answered by the memory itself (same id). */
  exact: number;
  /** Answered only through a memory that carries its name tokens. */
  byName: number;
  /** Probed memories whose id is no longer in the current store. */
  missing: number;
  /** Memories skipped: no description, or nothing left after tokenizing. */
  unprobed: number;
}

export interface ProbeReport {
  k: number;
  perRecord: ProbeRecordResult[];
  trend: { first: number | null; last: number | null; delta: number | null; direction: 'up' | 'down' | 'flat' | 'n/a' };
  /** Unanswered probes of the latest record (name and id only), capped. */
  unanswered: Array<{ id: string; name: string }>;
}

/**
 * Why two consecutive dreams may differ, from their input fingerprints and
 * engine versions: 'input' when any fingerprint field differs (the engine may
 * also have changed), 'engine' when the fingerprints match and only the engine
 * version differs, 'none' when both match, 'unknown' when either record lacks
 * a fingerprint or the field needed to decide.
 */
export type ChangeCause = 'input' | 'engine' | 'none' | 'unknown';

export const CHANGE_CAUSES: readonly ChangeCause[] = ['input', 'engine', 'none', 'unknown'];

export interface ChurnPair {
  from: string;
  to: string;
  /** What changed between the two dreams (fingerprint and engine version). */
  cause: ChangeCause;
  /** False when either record predates ideation (no ideas field); counts are then zero. */
  comparable: boolean;
  added: number;
  closed: number;
  faded: number;
  persistent: number;
  /** Ideas present in both with the same closed status. */
  stillClosed: number;
}

export type ReversalKind = 'note' | 'status' | 'reopened' | 'resurfaced';

export interface Reversal {
  kind: ReversalKind;
  ideaId: string;
  title: string;
  detail: string;
  /** Dream where the reversal was seen (absent for decision-only reversals). */
  dreamId?: string;
}

export interface PhaseStability {
  phaseId: string;
  title: string;
  /** Per consecutive pair; null when either dream lacks the phase or has no findings in it (nothing to compare). */
  pairs: Array<{ from: string; to: string; cause: ChangeCause; repeated: number; total: number; fraction: number | null }>;
  /** Mean of the non-null pair fractions, or null. */
  mean: number | null;
  /** Mean of the non-null pair fractions per change cause (null when that cause has none). */
  meanByCause: Record<ChangeCause, number | null>;
}

/** Churn totals over the comparable pairs of one change cause. */
export interface ChurnByCause {
  pairs: number;
  added: number;
  closed: number;
  faded: number;
  persistent: number;
  stillClosed: number;
}

/** How an accepted idea fared in the yield window. */
export type YieldOutcome = 'commit' | 'closed' | 'commit+closed' | 'none' | 'pending';

export interface YieldIdea {
  ideaId: string;
  title: string;
  /** Acceptance time, epoch ms. */
  acceptedMs: number;
  /** decision: decidedAt of an accept decision; record: first dream showing the idea accepted (an upper bound). */
  acceptedFrom: 'decision' | 'record';
  outcome: YieldOutcome;
  /** Deterministic evidence (dream ids, check names, commit subjects); never seed text. */
  evidence: string[];
}

export interface YieldReport {
  windowDays: number;
  /** Ideas ever accepted (accepted in a decision or a record). A 'done' decision with no accepted state before it is triage, not counted. */
  accepted: number;
  /** Accepted ideas whose window has closed or that already yielded. */
  measured: number;
  yielded: number;
  byCommit: number;
  byClose: number;
  none: number;
  /** Window still open and nothing yet. */
  pending: number;
  /** yielded / measured, or null. */
  rate: number | null;
  /** False when no dated commits were supplied: only closes can count. */
  commitEvidence: boolean;
  ideas: YieldIdea[];
}

export interface LatencyReport {
  /** Decisions (any status but open) with a parseable decidedAt and a known first-seen dream. */
  measured: number;
  /** Decided ideas without decidedAt (hand-edited before `dream decide`). */
  withoutTimestamp: number;
  /** Decisions with decidedAt whose idea no record shows (first-seen unknown). */
  unseen: number;
  medianDays: number | null;
  meanDays: number | null;
  maxDays: number | null;
  items: Array<{ ideaId: string; title: string; status: IdeaStatus; firstSeen: string; days: number }>;
}

export interface DreamEvalReport {
  schema: 1;
  /** Dream ids in time order (stub records excluded). */
  dreams: string[];
  /** Stub records (inputs and engine matched the previous dream), skipped by every per-dream metric. */
  stubs?: string[];
  /** Churn totals split by change cause. */
  churnByCause?: Record<ChangeCause, ChurnByCause>;
  /** Accepted ideas that led to a commit or a close within the window (item 10). */
  yield?: YieldReport;
  /** Decision time minus the time of the dream that first showed the idea. */
  latency?: LatencyReport;
  currentDocs: number;
  probes: ProbeReport;
  churn: ChurnPair[];
  reversals: Reversal[];
  stability: PhaseStability[];
  /** External probes (session labels, findings, commits; probes.ts), attached by the caller when gathered. */
  externalProbes?: ProbeSetReport;
  /** Reviewer verdicts on findings, tallied per rule; present when the caller supplied the verdict ledger. */
  findingVerdicts?: FindingVerdictsReport;
}

/** Tallies of the finding-verdict ledger (verdicts.ts). A measurement only: no finding is ranked or reordered by it. */
export interface FindingVerdictsReport {
  /** Verdicts counted. */
  total: number;
  /** One row per phase and rule, sorted by phase then rule (rulePrecision). */
  byRule: RulePrecision[];
}

/** CHOSEN: a rule with fewer verdicts than this is too thin to rank; the page says so and ranks nothing. */
export const VERDICT_RANK_MIN = 5;

// ─── Helpers ─────────────────────────────────────────────────────────────────

const CLOSED: ReadonlySet<IdeaStatus> = new Set<IdeaStatus>(['done', 'dismissed']);
/**
 * Note vocabulary that says the decision itself was taken back: reopen and
 * revert verbs, "not actually done". Words that also occur in ordinary notes
 * ("no longer", "undo" as a noun, "regression") are deliberately absent.
 */
export const REVERSAL_NOTE =
  /\b(revers(?:ed|al|ing)|re-?open(?:ed|ing|s)?|revert(?:ed|ing|s)?|undid|not (?:actually |really )?(?:done|fixed|shipped)|was wrong|wrongly (?:closed|dismissed|marked)|mistakenly (?:closed|dismissed|marked)|rolled back|roll(?:ing)? back)\b/i;
/** The same vocabulary anchored to the start of the note (for closed decisions). */
const REVERSAL_LEAD = new RegExp('^\\W*' + REVERSAL_NOTE.source, 'i');

function isHidden(...texts: Array<string | undefined>): boolean {
  return texts.some((t) => isWithheldText(t));
}

function clean(s: string, max = 200): string {
  const t = scrubHomePaths(s).replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 3) + '...' : t;
}

/** Indexed text: name and body. The description is the probe, so it is held out. */
function docText(d: MemoryDoc): string {
  return d.name + '\n' + d.body;
}

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function round(x: number): number {
  return Math.round(x * 1000) / 1000;
}

function sortRecords(records: readonly DreamSessionRecord[]): DreamSessionRecord[] {
  return [...records].sort((a, b) => a.now - b.now || cmp(a.dreamId, b.dreamId));
}

function pairs<T>(xs: readonly T[]): Array<[T, T]> {
  const out: Array<[T, T]> = [];
  for (let i = 1; i < xs.length; i++) out.push([xs[i - 1], xs[i]]);
  return out;
}

// ─── 1. Probe answerability ──────────────────────────────────────────────────

interface IndexedDoc { id: string; tokens: Set<string>; nameTokens: Set<string> }

/**
 * Lexical retriever: the top k docs by the number of probe tokens they
 * contain (ties by id), docs with no overlap excluded.
 */
export function retrieveTopK(probe: ReadonlySet<string>, docs: readonly IndexedDoc[], k: number): IndexedDoc[] {
  const scored: Array<{ d: IndexedDoc; s: number }> = [];
  for (const d of docs) {
    let s = 0;
    for (const t of probe) if (d.tokens.has(t)) s++;
    if (s > 0) scored.push({ d, s });
  }
  scored.sort((a, b) => b.s - a.s || cmp(a.d.id, b.d.id));
  return scored.slice(0, k).map((x) => x.d);
}

function carriesName(memName: ReadonlySet<string>, d: IndexedDoc): boolean {
  if (memName.size === 0) return false;
  for (const t of memName) if (!d.nameTokens.has(t)) return false;
  return true;
}

function probeNotes(r: DreamSessionRecord): MemoryNote[] {
  return r.memories.filter((m) => !m.withheld && !isHidden(m.id, m.name, m.description));
}

function evalProbes(records: readonly DreamSessionRecord[], docs: readonly IndexedDoc[], cfg: DreamEvalConfig): ProbeReport {
  const ids = new Set(docs.map((d) => d.id));
  const perRecord: ProbeRecordResult[] = [];
  let lastUnanswered: Array<{ id: string; name: string }> = [];
  for (const r of records) {
    let probes = 0, answered = 0, exact = 0, byName = 0, missing = 0, unprobed = 0;
    const unanswered: Array<{ id: string; name: string }> = [];
    for (const m of probeNotes(r)) {
      const q = tokenize(m.description ?? '');
      if (q.size === 0) { unprobed++; continue; }
      probes++;
      if (!ids.has(m.id)) missing++;
      const top = retrieveTopK(q, docs, cfg.k);
      const nameTok = tokenize(m.name ?? '');
      if (top.some((d) => d.id === m.id)) { answered++; exact++; }
      else if (top.some((d) => carriesName(nameTok, d))) { answered++; byName++; }
      else unanswered.push({ id: m.id, name: clean(m.name, 120) });
    }
    perRecord.push({
      dreamId: r.dreamId, now: r.now, probes, answered,
      rate: probes > 0 ? round(answered / probes) : null,
      exact, byName, missing, unprobed,
    });
    lastUnanswered = unanswered;
  }
  const rated = perRecord.filter((p) => p.rate !== null);
  const first = rated.length > 0 ? rated[0].rate : null;
  const last = rated.length > 0 ? rated[rated.length - 1].rate : null;
  const delta = rated.length >= 2 && first !== null && last !== null ? round(last - first) : null;
  const direction = delta === null ? 'n/a' : Math.abs(delta) < cfg.flatDelta ? 'flat' : delta > 0 ? 'up' : 'down';
  lastUnanswered.sort((a, b) => cmp(a.id, b.id));
  return { k: cfg.k, perRecord, trend: { first, last, delta, direction }, unanswered: lastUnanswered.slice(0, cfg.maxListed) };
}

// ─── 2. Idea churn ───────────────────────────────────────────────────────────

/** Ideas of a record (withheld ones already removed by scrubRecord), by id. */
function ideaMap(r: DreamSessionRecord): Map<string, IdeaEntry> | null {
  if (!r.ideas) return null;
  return new Map(r.ideas.map((i) => [i.id, i] as const));
}

/** Why dream b may differ from dream a (see ChangeCause). */
export function changeCause(a: Pick<DreamSessionRecord, 'fingerprint' | 'engineVersion'>, b: Pick<DreamSessionRecord, 'fingerprint' | 'engineVersion'>): ChangeCause {
  const fa = a.fingerprint, fb = b.fingerprint;
  if (!fa || !fb) return 'unknown';
  if (fa.memory !== fb.memory || fa.sessions !== fb.sessions) return 'input';
  if ((fa.repoHead === undefined) !== (fb.repoHead === undefined)) return 'unknown';
  if (fa.repoHead !== fb.repoHead) return 'input';
  if (!a.engineVersion || !b.engineVersion) return 'unknown';
  return a.engineVersion !== b.engineVersion ? 'engine' : 'none';
}

function evalChurn(records: readonly DreamSessionRecord[]): ChurnPair[] {
  return pairs(records).map(([a, b]) => {
    const A = ideaMap(a), B = ideaMap(b);
    const base: ChurnPair = { from: a.dreamId, to: b.dreamId, cause: changeCause(a, b), comparable: !!A && !!B, added: 0, closed: 0, faded: 0, persistent: 0, stillClosed: 0 };
    if (!A || !B) return base;
    for (const [id, nb] of B) {
      const na = A.get(id);
      if (!na) { base.added++; continue; }
      const ca = CLOSED.has(na.status), cb = CLOSED.has(nb.status);
      if (!ca && cb) base.closed++;
      else if (ca && cb) base.stillClosed++;
      else if (!cb) base.persistent++;
    }
    for (const [id, na] of A) if (!B.has(id) && !CLOSED.has(na.status)) base.faded++;
    return base;
  });
}

function churnByCause(churn: readonly ChurnPair[]): Record<ChangeCause, ChurnByCause> {
  const out = {} as Record<ChangeCause, ChurnByCause>;
  for (const c of CHANGE_CAUSES) out[c] = { pairs: 0, added: 0, closed: 0, faded: 0, persistent: 0, stillClosed: 0 };
  for (const p of churn) {
    if (!p.comparable) continue;
    const t = out[p.cause];
    t.pairs++; t.added += p.added; t.closed += p.closed; t.faded += p.faded; t.persistent += p.persistent; t.stillClosed += p.stillClosed;
  }
  return out;
}

// ─── 3. Decision reversal ────────────────────────────────────────────────────

/** Title tokens without parenthetical asides (counts, "Linked from N ..."). */
function titleTokens(title: string): Set<string> {
  return tokenize(title.replace(/\([^)]*\)?/g, ' ').replace(/\.\.\.$/, ''));
}

/**
 * IDF weights over the distinct ideas of all records (one title per id), so
 * words a template puts in many titles weigh little. similarity is the
 * weighted Jaccard, and 0 unless the two share a rare token (one in at most
 * max(2, 2% of ideas) titles).
 */
function titleWeights(records: readonly DreamSessionRecord[]): { similarity(a: ReadonlySet<string>, b: ReadonlySet<string>): number } {
  const byId = new Map<string, string>();
  for (const r of records) for (const i of r.ideas ?? []) byId.set(i.id, i.title);
  const df = new Map<string, number>();
  for (const title of byId.values()) for (const t of titleTokens(title)) df.set(t, (df.get(t) ?? 0) + 1);
  const n = Math.max(byId.size, 1);
  const rareMax = Math.max(2, Math.floor(n * 0.02));
  const w = (t: string) => Math.log(1 + n / Math.max(df.get(t) ?? 1, 1));
  return {
    similarity(a, b) {
      let inter = 0, union = 0, rare = false;
      for (const t of a) {
        if (b.has(t)) { inter += w(t); if ((df.get(t) ?? 1) <= rareMax) rare = true; }
        union += w(t);
      }
      for (const t of b) if (!a.has(t)) union += w(t);
      if (union === 0) return 0;
      return rare ? inter / union : 0;
    },
  };
}

function evalReversals(records: readonly DreamSessionRecord[], decisions: IdeaDecisions, cfg: DreamEvalConfig): Reversal[] {
  const out: Reversal[] = [];
  const titles = new Map<string, string>();
  for (const r of records) for (const i of r.ideas ?? []) titles.set(i.id, i.title);
  const titleOf = (id: string) => clean(titles.get(id) ?? id, 160);

  // Earliest closed or accepted state any record shows, per idea.
  const wasSettled = new Map<string, { status: IdeaStatus; dreamId: string }>();
  for (const r of records) for (const i of r.ideas ?? []) {
    if (i.status !== 'open' && !wasSettled.has(i.id)) wasSettled.set(i.id, { status: i.status, dreamId: r.dreamId });
  }

  // (a) the decision itself says it was taken back. A closed decision's note
  // counts only when it opens with the vocabulary (a closing note may quote
  // such words as evidence); an open or status-less decision counts as set
  // back only when a record shows the idea closed or accepted before, whatever
  // its note says ('Not done yet' on a never-settled idea is no reversal).
  for (const id of Object.keys(decisions).sort()) {
    const d = decisions[id];
    if (!d) continue;
    const note = d.note ?? '';
    if (isHidden(id, note, titles.get(id))) continue;
    const closed = d.status !== undefined && CLOSED.has(d.status);
    const prior = wasSettled.get(id);
    if (note && (closed ? REVERSAL_LEAD.test(note) : prior !== undefined && REVERSAL_NOTE.test(note))) {
      out.push({ kind: 'note', ideaId: id, title: titleOf(id), detail: 'Decision note: ' + clean(note) });
    } else if (d.status === 'open' && prior) {
      out.push({
        kind: 'status', ideaId: id, title: titleOf(id),
        detail: 'Decision set back to open; was ' + prior.status + ' in ' + prior.dreamId + (note ? ': ' + clean(note) : '.'),
      });
    }
  }

  // (b) accepted or closed in one record, open in a later one.
  const seen = new Map<string, { status: IdeaStatus; dreamId: string }>();
  const flagged = new Set<string>();
  for (const r of records) {
    for (const i of r.ideas ?? []) {
      const prev = seen.get(i.id);
      if (prev && prev.status !== 'open' && i.status === 'open' && !flagged.has(i.id)) {
        flagged.add(i.id);
        out.push({
          kind: 'reopened', ideaId: i.id, title: clean(i.title, 160), dreamId: r.dreamId,
          detail: 'Was ' + prev.status + ' in ' + prev.dreamId + ', open again in ' + r.dreamId + '.',
        });
      }
      if (i.status !== 'open' || !prev) seen.set(i.id, { status: i.status, dreamId: r.dreamId });
    }
  }

  // (c) a new open idea whose title restates an accepted or closed one.
  const weigh = titleWeights(records);
  const settled = new Map<string, { title: string; tokens: Set<string>; status: IdeaStatus }>();
  const known = new Set<string>();
  for (const r of records) {
    const fresh: IdeaEntry[] = [];
    for (const i of r.ideas ?? []) {
      const st = decisions[i.id]?.status ?? i.status;
      if (!known.has(i.id) && st === 'open') fresh.push(i);
    }
    for (const i of fresh) {
      const t = titleTokens(i.title);
      let best: { id: string; j: number } | null = null;
      for (const [sid, s] of settled) {
        const j = weigh.similarity(t, s.tokens);
        if (j >= cfg.resurfaceThreshold && (!best || j > best.j)) best = { id: sid, j };
      }
      if (best) {
        const s = settled.get(best.id)!;
        out.push({
          kind: 'resurfaced', ideaId: i.id, title: clean(i.title, 160), dreamId: r.dreamId,
          detail: 'Restates ' + best.id + ' (' + s.status + ', weighted title Jaccard ' + best.j.toFixed(2) + '): ' + clean(s.title, 120),
        });
      }
    }
    for (const i of r.ideas ?? []) {
      known.add(i.id);
      const st = decisions[i.id]?.status ?? i.status;
      if (st !== 'open') settled.set(i.id, { title: i.title, tokens: titleTokens(i.title), status: st });
    }
  }
  return out.slice(0, Math.max(cfg.maxListed * 4, cfg.maxListed));
}

// ─── 4. Finding stability ────────────────────────────────────────────────────

/** Same key as views.ts findingKey: counts in a title do not make it a new finding. */
function normTitle(s: string): string {
  return s.toLowerCase().replace(/\d+/g, '#').replace(/\s+/g, ' ').trim();
}

function evalStability(records: readonly DreamSessionRecord[]): PhaseStability[] {
  const order: string[] = [];
  const titles = new Map<string, string>();
  for (const r of records) for (const p of r.phases) {
    if (!titles.has(p.id)) { order.push(p.id); titles.set(p.id, p.title); }
  }
  return order.map((phaseId) => {
    const ps = pairs(records).map(([a, b]) => {
      const pa = a.phases.find((p) => p.id === phaseId);
      const pb = b.phases.find((p) => p.id === phaseId);
      const tb = new Set((pb?.findings ?? []).map((f) => normTitle(f.title)));
      const ta = new Set((pa?.findings ?? []).map((f) => normTitle(f.title)));
      let repeated = 0;
      for (const t of tb) if (ta.has(t)) repeated++;
      const fraction = !pa || !pb || ta.size === 0 || tb.size === 0 ? null : round(repeated / tb.size);
      return { from: a.dreamId, to: b.dreamId, cause: changeCause(a, b), repeated, total: tb.size, fraction };
    });
    const meanOf = (xs: ReadonlyArray<{ fraction: number | null }>): number | null => {
      const vals = xs.map((p) => p.fraction).filter((x): x is number => x !== null);
      return vals.length > 0 ? round(vals.reduce((s, x) => s + x, 0) / vals.length) : null;
    };
    const meanByCause = {} as Record<ChangeCause, number | null>;
    for (const c of CHANGE_CAUSES) meanByCause[c] = meanOf(ps.filter((p) => p.cause === c));
    return { phaseId, title: titles.get(phaseId) ?? phaseId, pairs: ps, mean: meanOf(ps), meanByCause };
  });
}

// ─── 5. Yield and decision latency ───────────────────────────────────────────

const DAY_MS = 86_400_000;

/** A dated commit, for the yield metric (gathered by the caller; eval does no IO). */
export interface EvalCommit {
  /** Commit time, epoch ms. */
  ms: number;
  /** Commit sha (a 7-char prefix is shown as evidence). */
  sha?: string;
  /** Matched against the idea id only; never shown. */
  subject: string;
  /** Repo-relative paths the commit touched. */
  files?: readonly string[];
}

function parseTime(s: string | undefined): number | null {
  if (typeof s !== 'string' || s.trim() === '') return null;
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : null;
}

function touches(file: string, p: string): boolean {
  const s = p.replace(/\/+$/, '');
  if (!s) return false;
  return file === s || file.startsWith(s + '/') || (!s.includes('/') && file.endsWith('/' + s));
}

interface IdeaObs { now: number; dreamId: string; idea: IdeaEntry }

function observations(records: readonly DreamSessionRecord[]): Map<string, IdeaObs[]> {
  const out = new Map<string, IdeaObs[]>();
  for (const r of records) for (const i of r.ideas ?? []) {
    const xs = out.get(i.id) ?? [];
    xs.push({ now: r.now, dreamId: r.dreamId, idea: i });
    out.set(i.id, xs);
  }
  return out;
}

/**
 * Yield: of the ideas ever accepted, how many led to a commit or a close
 * within cfg.yieldWindowDays of acceptance. Acceptance time is the decidedAt
 * of a current accept decision, else the first dream that shows the idea
 * accepted (an upper bound: the decision came before that dream). A close is
 * a later dream in the window showing the idea done or its resolution check
 * likely-done (resolution.ts), or a done decision dated in the window. A
 * commit is a dated commit in the window whose subject names the idea id or
 * that touches a path the idea's seeds name (ideaClaimPaths). Ideas whose
 * window is still open at `horizon` with nothing yet are pending, not failures.
 */
function evalYield(
  records: readonly DreamSessionRecord[],
  dropped: ReadonlySet<string>,
  decisions: IdeaDecisions,
  commits: readonly EvalCommit[] | undefined,
  horizon: number,
  cfg: DreamEvalConfig,
): YieldReport {
  const win = cfg.yieldWindowDays * DAY_MS;
  const obs = observations(records);
  const ids = [...new Set([...obs.keys(), ...Object.keys(decisions)])].sort();
  const ideas: YieldIdea[] = [];
  for (const id of ids) {
    const d = decisions[id];
    const xs = obs.get(id) ?? [];
    const last = xs.length > 0 ? xs[xs.length - 1].idea : undefined;
    const rawTitle = last?.title ?? id;
    if (dropped.has(id) || isHidden(id, rawTitle, d?.note)) continue;
    let acceptedMs: number | null = null;
    let acceptedFrom: YieldIdea['acceptedFrom'] = 'decision';
    const decided = parseTime(d?.decidedAt);
    if (d?.status === 'accepted' && decided !== null) acceptedMs = decided;
    else {
      const first = xs.find((o) => o.idea.status === 'accepted');
      if (first) { acceptedMs = first.now; acceptedFrom = 'record'; }
    }
    if (acceptedMs === null) continue;
    const end = acceptedMs + win;
    const inWin = (t: number) => t > acceptedMs! && t <= end;
    // Already done or likely-done when accepted: a later done is not yield.
    const before = [...xs].reverse().find((o) => o.now <= acceptedMs!);
    const wasDone = before !== undefined && (before.idea.status === 'done' || before.idea.resolution?.status === 'likely-done');
    const closes: string[] = [];
    for (const o of xs) {
      if (wasDone || !inWin(o.now)) continue;
      if (o.idea.status === 'done') closes.push(o.dreamId + ': done');
      else if (o.idea.resolution?.status === 'likely-done') closes.push(o.dreamId + ': check ' + clean(o.idea.resolution.check, 60) + ' likely-done');
    }
    if (!wasDone && d?.status === 'done' && decided !== null && inWin(decided)) closes.push('decided done ' + new Date(decided).toISOString().slice(0, 10));
    const hits: string[] = [];
    if (commits) {
      const paths = [...new Set(xs.flatMap((o) => ideaClaimPaths(o.idea)))];
      for (const c of commits) {
        if (!inWin(c.ms)) continue;
        const named = c.subject.includes(id);
        const touched = !named && paths.some((p) => (c.files ?? []).some((f) => touches(f, p)));
        if (!named && !touched) continue;
        const sha = typeof c.sha === 'string' && /^[0-9a-f]{7,64}$/i.test(c.sha) ? ' ' + c.sha.slice(0, 7).toLowerCase() : '';
        hits.push('commit' + sha + ' ' + isoDay(c.ms) + (named ? ' names the idea' : ' touches a named path'));
      }
    }
    const outcome: YieldOutcome = hits.length && closes.length ? 'commit+closed' : hits.length ? 'commit' : closes.length ? 'closed'
      : end > horizon ? 'pending' : 'none';
    ideas.push({ ideaId: id, title: clean(rawTitle, 160), acceptedMs, acceptedFrom, outcome, evidence: [...closes, ...hits].slice(0, 5) });
  }
  const byCommit = ideas.filter((i) => i.outcome === 'commit' || i.outcome === 'commit+closed').length;
  const byClose = ideas.filter((i) => i.outcome === 'closed' || i.outcome === 'commit+closed').length;
  const pending = ideas.filter((i) => i.outcome === 'pending').length;
  const none = ideas.filter((i) => i.outcome === 'none').length;
  const yielded = ideas.length - pending - none;
  const measured = yielded + none;
  return {
    windowDays: cfg.yieldWindowDays, accepted: ideas.length, measured, yielded, byCommit, byClose, none, pending,
    rate: measured > 0 ? round(yielded / measured) : null,
    commitEvidence: commits !== undefined,
    ideas: ideas.slice(0, cfg.maxListed * 4),
  };
}

/**
 * Decision latency: decidedAt minus the pass time of the first dream that
 * showed the idea (the earliest record holding it, or its firstSeen dream when
 * that record is known). Decisions without decidedAt are counted, not timed.
 */
function evalLatency(
  records: readonly DreamSessionRecord[],
  dropped: ReadonlySet<string>,
  nowById: ReadonlyMap<string, number>,
  decisions: IdeaDecisions,
  cfg: DreamEvalConfig,
): LatencyReport {
  const first = new Map<string, { ms: number; dreamId: string; title: string }>();
  for (const r of records) for (const i of r.ideas ?? []) {
    const cands: Array<{ ms: number; dreamId: string }> = [{ ms: r.now, dreamId: r.dreamId }];
    const fsMs = i.firstSeen ? nowById.get(i.firstSeen) : undefined;
    if (fsMs !== undefined) cands.push({ ms: fsMs, dreamId: i.firstSeen });
    for (const c of cands) if (c.ms < (first.get(i.id)?.ms ?? Infinity)) first.set(i.id, { ...c, title: i.title });
  }
  let withoutTimestamp = 0, unseen = 0;
  const items: LatencyReport['items'] = [];
  for (const id of Object.keys(decisions).sort()) {
    const d = decisions[id];
    if (!d || d.status === undefined || d.status === 'open') continue;
    const fs = first.get(id);
    if (dropped.has(id) || isHidden(id, d.note, fs?.title)) continue;
    const t = parseTime(d.decidedAt);
    if (t === null) { withoutTimestamp++; continue; }
    if (!fs) { unseen++; continue; }
    items.push({ ideaId: id, title: clean(fs.title, 160), status: d.status, firstSeen: fs.dreamId, days: Math.round(Math.max(0, t - fs.ms) / DAY_MS * 10) / 10 });
  }
  const days = items.map((x) => x.days).sort((a, b) => a - b);
  const median = days.length === 0 ? null : days.length % 2 ? days[(days.length - 1) / 2] : round((days[days.length / 2 - 1] + days[days.length / 2]) / 2);
  return {
    measured: items.length, withoutTimestamp, unseen,
    medianDays: median,
    meanDays: days.length ? round(days.reduce((s, x) => s + x, 0) / days.length) : null,
    maxDays: days.length ? days[days.length - 1] : null,
    items: items.sort((a, b) => b.days - a.days || cmp(a.ideaId, b.ideaId)).slice(0, cfg.maxListed),
  };
}

// ─── Entry point ─────────────────────────────────────────────────────────────

/**
 * Measure whether dreaming helps, across every persisted record (any order;
 * sorted by pass time here) against the current store and decisions.
 */
export function evaluateDreams(
  records: readonly DreamSessionRecord[],
  current: {
    docs: readonly MemoryDoc[];
    withheldIds?: ReadonlySet<string>;
    /** Dated commits for the yield metric; without them only closes count as yield. */
    commits?: readonly EvalCommit[];
    /** End of the measured period, epoch ms, for pending yield windows; default: the latest record's pass time. */
    now?: number;
    /** Reviewer verdicts on findings (findings-decisions.json); when given, the report carries their per-rule tallies. */
    verdicts?: FindingVerdicts;
  },
  decisions: IdeaDecisions,
  config?: Partial<DreamEvalConfig>,
): DreamEvalReport {
  const cfg: DreamEvalConfig = { ...DEFAULT_EVAL_CONFIG, ...config };
  const withheld = current.withheldIds;
  const sorted = sortRecords(records);
  // Stub records repeat the dream they point at: no per-dream metric reads them.
  const stubs = sorted.filter((r) => isStubRecord(r)).map((r) => r.dreamId);
  const nowById = new Map(sorted.map((r) => [r.dreamId, r.now] as const));
  const horizon = current.now ?? (sorted.length > 0 ? sorted[sorted.length - 1].now : 0);
  const recs = sorted.filter((r) => !isStubRecord(r)).map((r) => scrubDreamRecord(r, withheld));
  // Ideas the scrub removed (withheld): a decision on one must not surface it by id.
  const kept = new Set(recs.flatMap((r) => (r.ideas ?? []).map((i) => i.id)));
  const dropped = new Set(sorted.flatMap((r) => (r.ideas ?? []).map((i) => i.id)).filter((id) => !kept.has(id)));
  const docs: IndexedDoc[] = current.docs
    .filter((d) => !d.withheld && !withheld?.has(d.id) && !isHidden(d.id, d.name, d.description))
    .map((d) => ({ id: d.id, tokens: tokenize(docText(d)), nameTokens: tokenize(d.name) }));
  const churn = evalChurn(recs);
  return {
    schema: 1,
    dreams: recs.map((r) => r.dreamId),
    currentDocs: docs.length,
    probes: evalProbes(recs, docs, cfg),
    churn,
    reversals: evalReversals(recs, decisions, cfg),
    stability: evalStability(recs),
    stubs,
    churnByCause: churnByCause(churn),
    yield: evalYield(recs, dropped, decisions, current.commits, horizon, cfg),
    latency: evalLatency(recs, dropped, nowById, decisions, cfg),
    ...(current.verdicts ? { findingVerdicts: evalFindingVerdicts(current.verdicts, withheld) } : {}),
  };
}

/**
 * Per-rule tallies of the verdict ledger. Only the phase, the rule and the
 * verdict of an entry are read (never its note). Phase and rule are text from
 * an operator-owned file, so an entry whose phase or rule falls in a withheld
 * class or names a withheld memory is left out, and home paths are scrubbed.
 */
function evalFindingVerdicts(verdicts: FindingVerdicts, withheld?: ReadonlySet<string>): FindingVerdictsReport {
  const hidden = withheldMatcher(withheld).hiddenText;
  const kept: FindingVerdicts = {};
  for (const [k, e] of Object.entries(verdicts)) {
    if (hidden(e.phase) || hidden(e.rule)) continue;
    kept[k] = { ...e, phase: clean(e.phase, 80), rule: clean(e.rule, 80) };
  }
  return { total: Object.keys(kept).length, byRule: rulePrecision(kept) };
}

// ─── Rendering ───────────────────────────────────────────────────────────────

function pct(x: number | null): string {
  return x === null ? 'n/a' : (x * 100).toFixed(1) + '%';
}

function mdCell(s: string): string {
  return s.replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

const CAUSE_LABEL: Readonly<Record<ChangeCause, string>> = {
  input: 'input changed',
  engine: 'engine only',
  none: 'no change',
  unknown: 'unknown (no fingerprint)',
};

function days(x: number | null): string {
  return x === null ? 'n/a' : x + ' d';
}

function isoDay(ms: number): string {
  return Number.isFinite(ms) ? new Date(ms).toISOString().slice(0, 10) : 'n/a';
}

function yieldSummary(y: YieldReport): string {
  return y.yielded + ' of ' + y.measured + ' measured accepted ideas led to a commit or a close within ' + y.windowDays + ' days (' + pct(y.rate) + '); ' +
    y.byCommit + ' by commit, ' + y.byClose + ' by close, ' + y.none + ' with nothing, ' + y.pending + ' still in their window (' + y.accepted + ' accepted in all).' +
    (y.commitEvidence ? '' : ' No dated commits were supplied, so only closes count.');
}

function latencySummary(l: LatencyReport): string {
  return l.measured + ' decisions timed: median ' + days(l.medianDays) + ', mean ' + days(l.meanDays) + ', max ' + days(l.maxDays) +
    ' from the dream that first showed the idea. ' + l.withoutTimestamp + ' decided without a timestamp, ' + l.unseen + ' for ideas no record shows.';
}

/** The report as markdown (for the CLI and notes). */
export function formatEvalMarkdown(report: DreamEvalReport): string {
  const L: string[] = [];
  const p = report.probes;
  L.push('# Dream eval', '');
  L.push(report.dreams.length + ' dreams measured against ' + report.currentDocs + ' current memories.' +
    ((report.stubs?.length ?? 0) > 0 ? ' ' + report.stubs!.length + ' stub records (same inputs and engine as the dream before) skipped.' : ''), '');
  L.push('## Probe answerability', '');
  L.push('Each memory description is a probe; answered when the top ' + p.k + ' lexical hits over the current store (names and bodies; descriptions held out) include the memory or one carrying its name tokens.', '');
  L.push('Trend: ' + pct(p.trend.first) + ' -> ' + pct(p.trend.last) + ' (' + p.trend.direction + (p.trend.delta === null ? '' : ', delta ' + p.trend.delta) + ')', '');
  L.push('| Dream | Probes | Answered | Rate | Exact | By name | Missing | Unprobed |', '|---|---|---|---|---|---|---|---|');
  for (const r of p.perRecord) L.push('| ' + [r.dreamId, r.probes, r.answered, pct(r.rate), r.exact, r.byName, r.missing, r.unprobed].join(' | ') + ' |');
  if (p.unanswered.length > 0) {
    L.push('', 'Unanswered in the latest dream: ' + p.unanswered.map((u) => mdCell(u.name)).join(', '));
  }
  L.push('', '## Idea churn', '');
  L.push('| From | To | Cause | Added | Closed | Faded | Persistent | Still closed |', '|---|---|---|---|---|---|---|---|');
  for (const c of report.churn) {
    const cause = CAUSE_LABEL[c.cause ?? 'unknown'];
    L.push('| ' + (c.comparable ? [c.from, c.to, cause, c.added, c.closed, c.faded, c.persistent, c.stillClosed] : [c.from, c.to, cause, 'n/a', 'n/a', 'n/a', 'n/a', 'n/a']).join(' | ') + ' |');
  }
  if (report.churnByCause) {
    L.push('', 'By cause (comparable pairs):', '', '| Cause | Pairs | Added | Closed | Faded | Persistent |', '|---|---|---|---|---|---|');
    for (const k of CHANGE_CAUSES) {
      const t = report.churnByCause[k];
      L.push('| ' + [CAUSE_LABEL[k], t.pairs, t.added, t.closed, t.faded, t.persistent].join(' | ') + ' |');
    }
  }
  L.push('', '## Decision reversals', '');
  if (report.reversals.length === 0) L.push('None found.');
  for (const r of report.reversals) L.push('- **' + r.kind + '** ' + r.ideaId + ': ' + mdCell(r.title) + ' (' + mdCell(r.detail) + ')');
  L.push('', '## Finding stability', '');
  L.push('Share of each dream\'s finding titles the previous dream also produced.', '');
  L.push('| Phase | Mean | Input changed | Engine only | No change | Unknown | Pairs |', '|---|---|---|---|---|---|---|');
  for (const s of report.stability) {
    const by = (k: ChangeCause) => pct(s.meanByCause?.[k] ?? null);
    L.push('| ' + mdCell(s.title) + ' | ' + pct(s.mean) + ' | ' + by('input') + ' | ' + by('engine') + ' | ' + by('none') + ' | ' + by('unknown') + ' | ' +
      s.pairs.map((x) => x.fraction === null ? 'n/a' : x.repeated + '/' + x.total).join(', ') + ' |');
  }
  if (report.yield) {
    const y = report.yield;
    L.push('', '## Yield', '', yieldSummary(y), '');
    if (y.ideas.length > 0) {
      L.push('| Idea | Accepted | From | Outcome | Evidence |', '|---|---|---|---|---|');
      for (const i of y.ideas) L.push('| ' + [i.ideaId + ' ' + mdCell(i.title), isoDay(i.acceptedMs), i.acceptedFrom, i.outcome, mdCell(i.evidence.join('; ') || '-')].join(' | ') + ' |');
    }
  }
  if (report.latency) {
    const l = report.latency;
    L.push('', '## Decision latency', '', latencySummary(l));
    if (l.items.length > 0) {
      L.push('', '| Idea | Status | First seen | Days |', '|---|---|---|---|');
      for (const i of l.items) L.push('| ' + [i.ideaId + ' ' + mdCell(i.title), i.status, i.firstSeen, i.days].join(' | ') + ' |');
    }
  }
  const fv = report.findingVerdicts;
  if (fv && fv.total > 0) {
    L.push('', '## Finding verdicts by rule', '', VERDICT_PRECISION_NOTE, '');
    L.push('| Phase | Rule | n | Real | Stale | False positive | Mixed | Precision |', '|---|---|---|---|---|---|---|---|');
    for (const r of fv.byRule) L.push('| ' + verdictRow(r).map((c) => mdCell(String(c))).join(' | ') + ' |');
    L.push('', VERDICT_THIN_NOTE);
  }
  return L.join('\n') + '\n';
}

/** Precision to two decimals, or a dash when no real, stale or false-positive verdict exists to divide by. */
function precisionCell(x: number | null): string {
  return x === null ? '-' : x.toFixed(2);
}

/** One table row of "Finding verdicts by rule": phase, rule, n, real, stale, false positive, mixed, precision. */
function verdictRow(r: RulePrecision): Array<string | number> {
  return [r.phase, r.rule, r.n, r.real, r.stale, r.falsePositive, r.mixed, precisionCell(r.precision)];
}

const VERDICT_PRECISION_NOTE = 'What reviewers concluded about findings, per phase and rule (findings-decisions.json). Precision is (real + stale) / (real + stale + false positive); mixed verdicts are left out of it.';
const VERDICT_THIN_NOTE = 'Rules with fewer than ' + VERDICT_RANK_MIN + ' verdicts are too thin to rank, and nothing is reordered by this table.';

/** The wiki's root-level nav (wiki.ts wikiNav), kept for callers that read it. */
export const EVAL_PAGE_NAV: ReadonlyArray<readonly [string, string]> = Object.freeze(wikiNav());

function evalPage(title: string, body: string): string {
  return wikiPage(title, 0, body);
}

function tile(v: unknown, k: string): string {
  return '<div class="tile"><b>' + esc(v) + '</b><span>' + esc(k) + '</span></div>';
}

/** The external probe table (probes.ts ProbeSetReport) for eval.html; numbers only, no question text. */
function renderExternalProbes(r: ProbeSetReport): string {
  const row = (s: SourceStats) => '<tr><td>' + [s.source, s.all.probes, s.all.answered, pct(s.all.rate), pct(s.all.maskedRate), s.all.mrr ?? 'n/a', s.heldOut.probes, pct(s.heldOut.rate), pct(s.heldOut.maskedRate)].map(esc).join('</td><td>') + '</td></tr>';
  return '<h2>External probe answerability</h2><p class="dim small">Questions the memories did not write: session correction, gap and decision labels, earlier finding titles and commit subjects. Answered when one of the expected memories is in the top ' + esc(r.k) +
    ' lexical hits over ' + esc(r.docs) + ' memories (names, descriptions and bodies). Masked removes the terms that chose the answer from the question. The held-out split (' + esc(r.heldOutPct) +
    '% by hash of the expected memories) is for reporting, never tuning. The self row is an easier baseline than the table above, since descriptions are indexed here. ' + esc(r.dropped) + ' probes dropped (expected memory not in the store).</p>' +
    '<table><tr><th>Source</th><th>Probes</th><th>Answered</th><th>Rate</th><th>Masked</th><th>MRR</th><th>Held-out n</th><th>Held-out rate</th><th>Held-out masked</th></tr>' +
    r.bySource.map(row).join('') + row(r.overall) + '</table>';
}

/** A full HTML page (wiki root, eval.html) in the dream wiki's style. */
export function renderEvalPage(report: DreamEvalReport): string {
  const p = report.probes;
  const b: string[] = [];
  const stubN = report.stubs?.length ?? 0;
  b.push('<h1>Dream eval</h1><p class="dim">Does dreaming help? ' + esc(report.dreams.length) + ' dreams measured against ' + esc(report.currentDocs) + ' current memories. Each signal is kept separate.' +
    (stubN > 0 ? ' ' + esc(stubN) + ' stub record' + (stubN === 1 ? '' : 's') + ' (same inputs and engine as the dream before) skipped.' : '') + '</p>');
  b.push('<div class="tiles">' + tile(pct(p.trend.last), 'answerability (latest)') + tile(p.trend.direction, 'trend') +
    tile(report.reversals.length, 'reversals') + tile(report.churn.filter((c) => c.comparable).reduce((s, c) => s + c.closed, 0), 'ideas closed') +
    (report.yield ? tile(pct(report.yield.rate), 'yield (' + report.yield.windowDays + ' d)') : '') +
    (report.latency ? tile(days(report.latency.medianDays), 'decision latency (median)') : '') + '</div>');
  b.push('<h2>Probe answerability</h2><p class="dim small">Each memory description is a probe. Answered when the top ' + esc(p.k) +
    ' lexical hits over the current store (names and bodies; descriptions are held out so a probe cannot find its own text) include that memory, or one whose name carries all of its name tokens.</p>');
  b.push('<table><tr><th>Dream</th><th>Probes</th><th>Answered</th><th>Rate</th><th>Exact</th><th>By name</th><th>Missing</th><th>Unprobed</th></tr>' +
    p.perRecord.map((r) => '<tr><td>' + [r.dreamId, r.probes, r.answered, pct(r.rate), r.exact, r.byName, r.missing, r.unprobed].map(esc).join('</td><td>') + '</td></tr>').join('') + '</table>');
  if (p.unanswered.length > 0) {
    b.push('<details><summary>Unanswered in the latest dream (' + esc(p.unanswered.length) + ')</summary><div class="chips">' +
      p.unanswered.map((u) => '<span title="' + esc(u.id) + '">' + esc(u.name) + '</span>').join('') + '</div></details>');
  }
  b.push('<h2>Idea churn</h2><p class="dim small">Cause compares the two dreams\' input fingerprints and engine versions: input changed, engine only (same inputs, new engine), no change, or unknown (a record without a fingerprint).</p>');
  if (report.churnByCause) {
    b.push('<table><tr><th>Cause</th><th>Pairs</th><th>Added</th><th>Closed</th><th>Faded</th><th>Persistent</th></tr>' + CHANGE_CAUSES.map((k) => {
      const t = report.churnByCause![k];
      return '<tr><td>' + [CAUSE_LABEL[k], t.pairs, t.added, t.closed, t.faded, t.persistent].map(esc).join('</td><td>') + '</td></tr>';
    }).join('') + '</table>');
  }
  b.push('<table><tr><th>From</th><th>To</th><th>Cause</th><th>Added</th><th>Closed</th><th>Faded</th><th>Persistent</th><th>Still closed</th></tr>' +
    report.churn.map((c) => '<tr><td>' + esc(c.from) + '</td><td>' + esc(c.to) + '</td><td>' + esc(CAUSE_LABEL[c.cause ?? 'unknown']) + '</td>' +
      (c.comparable ? [c.added, c.closed, c.faded, c.persistent, c.stillClosed].map((x) => '<td>' + esc(x) + '</td>').join('') : '<td colspan="5" class="dim">not comparable (no ideation in one record)</td>') + '</tr>').join('') + '</table>');
  b.push('<h2>Decision reversals</h2>');
  if (report.reversals.length === 0) b.push('<p class="dim">None found.</p>');
  for (const r of report.reversals) {
    b.push('<div class="card review"><span class="badge review">' + esc(r.kind) + '</span><b>' + esc(r.title) + '</b> <span class="dim small">' + esc(r.ideaId) + '</span><div class="small">' + esc(r.detail) + '</div></div>');
  }
  b.push('<h2>Finding stability</h2><p class="dim small">Share of each dream\'s finding titles that the previous dream also produced. High means the dream keeps reporting the same things.</p>');
  b.push('<table><tr><th>Phase</th><th>Mean</th><th>Input changed</th><th>Engine only</th><th>No change</th><th>Unknown</th><th>Pairs</th></tr>' + report.stability.map((s) =>
    '<tr><td>' + esc(s.title) + '</td><td>' + esc(pct(s.mean)) + '</td>' + CHANGE_CAUSES.map((k) => '<td>' + esc(pct(s.meanByCause?.[k] ?? null)) + '</td>').join('') +
    '<td class="small">' + s.pairs.map((x) => esc(x.fraction === null ? 'n/a' : x.repeated + '/' + x.total)).join(', ') + '</td></tr>').join('') + '</table>');
  if (report.yield) {
    const y = report.yield;
    b.push('<h2>Yield</h2><p class="dim small">Of the ideas ever accepted, how many led to a commit (subject names the idea, or it touches a path the idea names) or a close (a later dream shows it done or its resolution check likely-done, or a done decision) within ' +
      esc(y.windowDays) + ' days of acceptance. Acceptance is the accept decision\'s time, else the first dream showing it accepted.</p><p>' + esc(yieldSummary(y)) + '</p>');
    if (y.ideas.length > 0) {
      b.push('<table><tr><th>Idea</th><th>Accepted</th><th>From</th><th>Outcome</th><th>Evidence</th></tr>' + y.ideas.map((i) =>
        '<tr><td>' + esc(i.title) + ' <span class="dim small">' + esc(i.ideaId) + '</span></td><td>' + esc(isoDay(i.acceptedMs)) + '</td><td>' + esc(i.acceptedFrom) + '</td><td>' + esc(i.outcome) +
        '</td><td class="small">' + esc(i.evidence.join('; ') || '-') + '</td></tr>').join('') + '</table>');
    }
  }
  if (report.latency) {
    const l = report.latency;
    b.push('<h2>Decision latency</h2><p>' + esc(latencySummary(l)) + '</p>');
    if (l.items.length > 0) {
      b.push('<table><tr><th>Idea</th><th>Status</th><th>First seen</th><th>Days</th></tr>' + l.items.map((i) =>
        '<tr><td>' + esc(i.title) + ' <span class="dim small">' + esc(i.ideaId) + '</span></td><td>' + esc(i.status) + '</td><td>' + esc(i.firstSeen) + '</td><td>' + esc(i.days) + '</td></tr>').join('') + '</table>');
    }
  }
  // Shown only when there is a verdict to tally, so a wiki without a ledger renders as it did before.
  const fv = report.findingVerdicts;
  if (fv && fv.total > 0) {
    b.push('<h2 id="finding-verdicts">Finding verdicts by rule</h2><p class="dim small">' + esc(VERDICT_PRECISION_NOTE) + '</p>');
    b.push('<table><tr><th>Phase</th><th>Rule</th><th>n</th><th>Real</th><th>Stale</th><th>False positive</th><th>Mixed</th><th>Precision</th></tr>' +
      fv.byRule.map((r) => '<tr><td>' + verdictRow(r).map(esc).join('</td><td>') + '</td></tr>').join('') + '</table>');
    b.push('<p class="small">' + esc(VERDICT_THIN_NOTE) + '</p>');
  }
  if (report.externalProbes) b.push(renderExternalProbes(report.externalProbes));
  return evalPage('Dream eval', b.join('\n'));
}
