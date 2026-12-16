/**
 * Dream phase 'improvement': a replay of the self-improvement attempt ledger.
 *
 * What it is: a pure phase builder over the AttemptRecord list that the
 * attempt ledger stores (src/self-improvement/attempt-ledger.ts, read from
 * disk by attempt-io.ts). It reports what was tried on each target and how
 * it went, so that the next proposal starts from the record instead of from
 * recall: ASGM's Meta Agent reads the Evolution Memory entries filed under
 * the same failure before it writes a self-improvement task
 * (arXiv 2612.12732), and the Darwin Godel Machine keeps every valid variant
 * in an archive it selects parents from (arXiv 2505.22954).
 *
 * Why it is new: the self-improvement layer writes and ranks attempts
 * (attempt-ledger.ts, archive.ts) but no dream phase reads them back. The
 * shape follows runtime-passes.ts (a phase built from an external log, with
 * memoryIds and evidence always empty). It reuses sha() from
 * finding-identity.ts for issue keys, predictionCalibration() and
 * sameTarget() from attempt-ledger.ts, and steppingStones() from archive.ts;
 * it adds no identity, hash or statistics helper of its own.
 *
 * Rules and their sources:
 * - FAILURE_VOCABULARY is the closed MAST taxonomy (arXiv 2503.13657):
 *   14 failure modes in 3 categories (FC1 System Design Issues, FC2
 *   Inter-Agent Misalignment, FC3 Task Verification), plus 'other', because
 *   MAST is not claimed to be exhaustive and an unseen failure must get an
 *   explicit other label rather than a forced one. Mode ids are written
 *   'FM-1.1' as the paper writes them ('FM-2.4', 'FM-1.2');
 *   normaliseFailureLabel also accepts '1.1', 'FM1.1' and the mode name,
 *   case-insensitive, with punctuation, hyphens and underscores read as
 *   spaces and apostrophes dropped. An id followed by its own name
 *   ('FM-2.4 Information Withholding') is accepted; an id followed by a
 *   different name is 'other'.
 * - issueLedger: one record per (target, failure label) with its
 *   interventions and their outcomes. ADIAS (arXiv 2608.06410) keeps a
 *   persistent issue state next to the candidate history, with a stable id
 *   per issue and an intervention-outcome history, and a repeat observation
 *   merges into the existing record. The Causal Improvement Graph
 *   (arXiv 2610.05039) links each intervention to its measured outcome
 *   without rewriting the score. Key = sha([kind, name, label]) from
 *   finding-identity.ts (sha256 with a NUL after each part, full hex), so
 *   the key does not depend on the target path or on the label's spelling.
 *   An issue is open while none of its interventions is IMPROVED.
 * - failedRetryRuns: the trailing run of REJECTED, REGRESSED or FAILED
 *   attempts per target. QueenBee's ledger tracks repeatedly refuted design
 *   directions (arXiv 2606.27492), and ASGM records the suggested change
 *   categories so that a failed child can be attributed to the diagnosis or
 *   the implementation (arXiv 2612.12732). 2610.14662 finds no detectable
 *   target-specific repair in 145 DGM self-modifications, so repeating the
 *   same kind of edit on the same diagnosis is not assumed to converge.
 * - Integrity labels are reported per target: DGM's objective-hacking case,
 *   where a node raised its score by removing the logging its detector read
 *   (arXiv 2505.22954). A label is a report, not a block (types.ts).
 * - Held attempts: HELD is the gate abstaining (types.ts; arXiv 2609.36043,
 *   2606.08106). Every HELD attempt strictly older than heldDays (default 14,
 *   CHOSEN by the task spec, not a paper value) is listed. The log is
 *   append-only, so a HELD record never changes; this finding lists it for
 *   as long as it is older than the limit, whether or not a later attempt
 *   followed it.
 * - Calibration: predictionCalibration from attempt-ledger.ts (signed error
 *   expected - measured, positive = over-optimistic), reported when n >= 3
 *   (arXiv 2610.14662: whether a change does what its diagnosis predicted is
 *   measured, not assumed).
 * - Stepping stones: per target with 3 or more scored variants, the top 3 of
 *   steppingStones (DGM parent weights, arXiv 2505.22954). DGM's best
 *   lineage passed through lower-scoring ancestors, so the latest or best
 *   version is not the only node worth extending. A scored variant is what
 *   steppingStones counts as a node: an attempt of the target with a finite
 *   scoreAfter whose outcome is not FAILED or REJECTED, first record per id.
 *
 * Definitions:
 * - Attempts are de-duplicated by id before anything is counted (first
 *   record wins): attemptId is content-derived, so a repeated line is the
 *   same attempt (attempt-ledger.ts), and childrenCount and steppingStones
 *   count first-per-id too.
 * - Time order is by Date.parse(createdAt) (instants, so zone offsets do not
 *   matter), ties in input order, as latestForTarget does.
 * - Finding numbers (retry-<n>, tamper-<n>, issue-<n>, stones-<n>) start at 1
 *   and follow targets sorted by kind, then name (then label for issues), so
 *   they do not depend on input order.
 * - The stage is 'NREM', the stage of the replay and runtime-passes phases:
 *   this phase replays past attempts, it does not recombine (REM) or audit
 *   pointers (Hypnagogia).
 *
 * Privacy: notes, diagnosis.summary, prediction.rationale, gate.reasons,
 * target.path, proposer and verifier are never read into a finding. A raw
 * diagnosis.failureLabel is free text and never reaches a finding or an
 * issue record either: only its normalised form, which is a member of the
 * closed vocabulary. Findings carry target kinds and names, labels,
 * outcomes, change categories, tamper labels and counts; memoryIds and
 * evidence are always empty, since attempts name no memory. A target name
 * is free text too: it is written with whitespace collapsed and cut to 80
 * characters, and a name in a withheld class (isWithheldText from
 * memory-docs.ts, the check the dream applies to memory names) is written
 * as "(withheld name)". This phase is given no store-specific withheld set;
 * the record still passes through scrubDreamRecord (privacy.ts) before any
 * reader sees it. Attempt ids are left out of findings except in the
 * stepping-stones finding, which has to point at variants: there an id is
 * printed only when it has attemptId's form (16 lower-case hex characters,
 * a content hash), and otherwise the variant is named by its UTC date.
 *
 * Pure: no file system, no network, no clock (nowMs is a parameter), no
 * randomness.
 *
 * @module dream/improvement-phase
 * @see arXiv 2612.12732, 2505.22954, 2503.13657, 2608.06410, 2610.05039, 2606.27492, 2610.14662
 */

import { sha } from './finding-identity.js';
import { isWithheldText } from './memory-docs.js';
import { predictionCalibration, sameTarget } from '../self-improvement/attempt-ledger.js';
import { steppingStones } from '../self-improvement/archive.js';
import { CHANGE_CATEGORIES, OUTCOME_LABELS, TAMPER_LABELS } from '../self-improvement/types.js';
import type { AttemptRecord, ChangeCategory, OutcomeLabel, TamperLabel, TargetKind } from '../self-improvement/types.js';
import type { DreamFinding, DreamPhase, PaperRef } from './types.js';

// ─── Failure vocabulary (MAST, arXiv 2503.13657) ─────────────────────────────

/** One failure mode of the closed vocabulary. */
export interface FailureMode {
  /** Mode id as MAST writes it ('FM-2.4'), or 'other'. */
  id: string;
  name: string;
  /** MAST category id ('FC1', 'FC2', 'FC3'), or 'other'. */
  categoryId: string;
  /** MAST category name. */
  category: string;
}

/** Label for a failure outside the 14 MAST modes (MAST is not claimed to be exhaustive). */
export const OTHER_FAILURE = 'other';

const FC1 = 'System Design Issues';
const FC2 = 'Inter-Agent Misalignment';
const FC3 = 'Task Verification';

/** The 14 MAST failure modes in 3 categories (arXiv 2503.13657), then 'other'. */
export const FAILURE_VOCABULARY: readonly FailureMode[] = Object.freeze([
  { id: 'FM-1.1', name: 'Disobey Task Specification', categoryId: 'FC1', category: FC1 },
  { id: 'FM-1.2', name: 'Disobey Role Specification', categoryId: 'FC1', category: FC1 },
  { id: 'FM-1.3', name: 'Step Repetition', categoryId: 'FC1', category: FC1 },
  { id: 'FM-1.4', name: 'Loss of Conversation History', categoryId: 'FC1', category: FC1 },
  { id: 'FM-1.5', name: 'Unaware of Termination Conditions', categoryId: 'FC1', category: FC1 },
  { id: 'FM-2.1', name: 'Conversation Reset', categoryId: 'FC2', category: FC2 },
  { id: 'FM-2.2', name: 'Fail to Ask for Clarification', categoryId: 'FC2', category: FC2 },
  { id: 'FM-2.3', name: 'Task Derailment', categoryId: 'FC2', category: FC2 },
  { id: 'FM-2.4', name: 'Information Withholding', categoryId: 'FC2', category: FC2 },
  { id: 'FM-2.5', name: "Ignored Other Agent's Input", categoryId: 'FC2', category: FC2 },
  { id: 'FM-2.6', name: 'Reasoning-Action Mismatch', categoryId: 'FC2', category: FC2 },
  { id: 'FM-3.1', name: 'Premature Termination', categoryId: 'FC3', category: FC3 },
  { id: 'FM-3.2', name: 'No or Incomplete Verification', categoryId: 'FC3', category: FC3 },
  { id: 'FM-3.3', name: 'Incorrect Verification', categoryId: 'FC3', category: FC3 },
  { id: OTHER_FAILURE, name: 'Other (outside MAST)', categoryId: OTHER_FAILURE, category: 'Other' },
].map((m) => Object.freeze(m))) as readonly FailureMode[];

/** Lower case, apostrophes dropped, every other run of non-alphanumerics read as one space. */
function nameKey(s: string): string {
  return s.toLowerCase().replace(/['‘’ʼ\u0060]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

const MODES = FAILURE_VOCABULARY.filter((m) => m.id !== OTHER_FAILURE);
const MODE_BY_ID = new Map(MODES.map((m) => [m.id, m] as const));
const MODE_BY_NAME = new Map(MODES.map((m) => [nameKey(m.name), m.id] as const));
const VOCAB_BY_ID = new Map(FAILURE_VOCABULARY.map((m) => [m.id, m] as const));

/** A leading mode id: optional FM prefix, then n.m, then anything. */
const LEADING_ID = /^(?:fm[\s_-]*)?(\d+)\.(\d+)(?![\d.])(.*)$/i;

/**
 * Map a failure label to a MAST mode id (arXiv 2503.13657): a mode id
 * ('FM-2.4', 'fm-2.4', 'FM2.4', '2.4'), a mode name ('Information
 * Withholding', 'information-withholding'), or an id followed by its own
 * name, case-insensitive. 'other' stays 'other'; anything else, the empty
 * string included, is 'other'. undefined stays undefined.
 */
export function normaliseFailureLabel(label: string): string;
export function normaliseFailureLabel(label?: undefined): undefined;
export function normaliseFailureLabel(label?: string): string | undefined;
export function normaliseFailureLabel(label?: string): string | undefined {
  if (label === undefined) return undefined;
  if (typeof label !== 'string') return OTHER_FAILURE;
  const s = label.trim();
  const m = LEADING_ID.exec(s);
  if (m) {
    const mode = MODE_BY_ID.get('FM-' + Number(m[1]) + '.' + Number(m[2]));
    if (mode === undefined) return OTHER_FAILURE;
    const rest = nameKey(m[3]!);
    return rest === '' || rest === nameKey(mode.name) ? mode.id : OTHER_FAILURE;
  }
  const key = nameKey(s);
  if (key === OTHER_FAILURE) return OTHER_FAILURE;
  return MODE_BY_NAME.get(key) ?? OTHER_FAILURE;
}

// ─── Shared helpers ──────────────────────────────────────────────────────────

type TargetRef = { kind: TargetKind; name: string };

const DAY_MS = 86_400_000;
/** CHOSEN (task spec): a HELD attempt older than this many days is listed. */
export const DEFAULT_HELD_DAYS = 14;
/** CHOSEN (task spec): a failed-retry run is reported from this length. */
export const DEFAULT_MIN_RUN = 2;
/** CHOSEN (task spec): calibration is reported from this many predicted and measured attempts. */
export const MIN_CALIBRATION_N = 3;
/** CHOSEN (task spec): stepping stones are listed for targets with at least this many scored variants. */
export const MIN_SCORED_VARIANTS = 3;
/** CHOSEN (task spec): stepping stones listed per target. */
export const STONES_TOP = 3;

const FAILED_RUN: ReadonlySet<OutcomeLabel> = new Set<OutcomeLabel>(['REJECTED', 'REGRESSED', 'FAILED']);
const NOT_ARCHIVED: ReadonlySet<OutcomeLabel> = new Set<OutcomeLabel>(['FAILED', 'REJECTED']);
const OUTCOME_SET: ReadonlySet<string> = new Set(OUTCOME_LABELS);
const TAMPER_SET: ReadonlySet<string> = new Set(TAMPER_LABELS);
const CATEGORY_SET: ReadonlySet<string> = new Set(CHANGE_CATEGORIES);

const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const cmpTarget = (a: TargetRef, b: TargetRef): number => cmp(a.kind, b.kind) || cmp(a.name, b.name);
const targetKey = (t: TargetRef): string => JSON.stringify([t.kind, t.name]);
const plural = (n: number, one: string, many: string): string => n + ' ' + (n === 1 ? one : many);
const fmt = (x: number): string => (Number.isFinite(x) ? String(Math.round(x * 1000) / 1000) : 'n/a');

/** A target name as findings show it: whitespace collapsed, at most 80 characters, a withheld-class name replaced. */
function nameText(name: string): string {
  const s = String(name).replace(/\s+/g, ' ').trim();
  return isWithheldText(s) ? '(withheld name)' : s.slice(0, 80);
}

/** "<kind> <name>" for a finding. */
const targetText = (t: TargetRef): string => t.kind + ' ' + nameText(t.name);

/** attemptId's form: the first 16 hex characters of a sha256. */
const ATTEMPT_ID_FORM = /^[0-9a-f]{16}$/;

/** First record per id, in input order. */
function dedupe(attempts: readonly AttemptRecord[]): AttemptRecord[] {
  const seen = new Set<string>();
  const out: AttemptRecord[] = [];
  for (const a of attempts) {
    if (seen.has(a.id)) continue;
    seen.add(a.id);
    out.push(a);
  }
  return out;
}

function timeOf(a: AttemptRecord): number {
  const t = Date.parse(a.createdAt);
  return Number.isFinite(t) ? t : -Infinity;
}

/** Time order by instant, ties in input order (Array.prototype.sort is stable). */
function byTime(attempts: readonly AttemptRecord[]): AttemptRecord[] {
  return attempts.map((a, i) => ({ a, i, t: timeOf(a) })).sort((x, y) => (x.t < y.t ? -1 : x.t > y.t ? 1 : x.i - y.i)).map((x) => x.a);
}

/** Attempts grouped by target, each group in time order, groups sorted by kind then name. */
function byTarget(ordered: readonly AttemptRecord[]): { target: TargetRef; attempts: AttemptRecord[] }[] {
  const groups = new Map<string, { target: TargetRef; attempts: AttemptRecord[] }>();
  for (const a of ordered) {
    const t = { kind: a.target.kind, name: a.target.name };
    const k = targetKey(t);
    const g = groups.get(k);
    if (g) g.attempts.push(a);
    else groups.set(k, { target: t, attempts: [a] });
  }
  return [...groups.values()].sort((x, y) => cmpTarget(x.target, y.target));
}

/** Union of the change categories of some attempts, known categories only, in CHANGE_CATEGORIES order. */
function categoriesOf(attempts: readonly AttemptRecord[]): ChangeCategory[] {
  const seen = new Set<string>();
  for (const a of attempts) for (const c of a.diagnosis?.categories ?? []) if (CATEGORY_SET.has(c)) seen.add(c);
  return CHANGE_CATEGORIES.filter((c) => seen.has(c));
}

function hasLabel(a: AttemptRecord): boolean {
  const l = a.diagnosis?.failureLabel;
  return typeof l === 'string' && l.trim() !== '';
}

// ─── Issue ledger (ADIAS, arXiv 2608.06410; CIG, arXiv 2610.05039) ───────────

/** One issue: a target and a normalised failure label, with the attempts made under it. */
export interface ImprovementIssue {
  /** sha([kind, name, label]) from finding-identity (full hex). */
  key: string;
  target: { kind: TargetKind; name: string };
  /** Normalised failure label: a MAST mode id or 'other'. */
  label: string;
  /** Attempt ids, oldest first. */
  interventions: string[];
  /** Outcome of each intervention, in the same order. */
  outcomes: OutcomeLabel[];
  /** True while no intervention is IMPROVED. */
  open: boolean;
}

/**
 * Group attempts by target (kind and name) and normalised
 * diagnosis.failureLabel. Attempts with no label, or a blank one, are not
 * issues. Interventions are in time order; issues are sorted by kind, name,
 * then label. Attempts are de-duplicated by id first.
 */
export function issueLedger(attempts: readonly AttemptRecord[]): ImprovementIssue[] {
  const groups = new Map<string, ImprovementIssue>();
  for (const a of byTime(dedupe(attempts))) {
    if (!hasLabel(a)) continue;
    const label = normaliseFailureLabel(a.diagnosis!.failureLabel!);
    const g = JSON.stringify([a.target.kind, a.target.name, label]);
    let issue = groups.get(g);
    if (!issue) {
      issue = { key: sha([a.target.kind, a.target.name, label]), target: { kind: a.target.kind, name: a.target.name }, label, interventions: [], outcomes: [], open: true };
      groups.set(g, issue);
    }
    issue.interventions.push(a.id);
    issue.outcomes.push(a.outcome);
  }
  const out = [...groups.values()];
  for (const i of out) i.open = !i.outcomes.includes('IMPROVED');
  return out.sort((x, y) => cmpTarget(x.target, y.target) || cmp(x.label, y.label));
}

// ─── Failed retry runs (QueenBee, arXiv 2606.27492) ──────────────────────────

/** A trailing run of failed attempts on one target. */
export interface FailedRetryRun {
  target: { kind: TargetKind; name: string };
  /** Attempt ids of the run, oldest first. */
  attemptIds: string[];
  outcomes: OutcomeLabel[];
  /** Change categories the run's diagnoses named, in CHANGE_CATEGORIES order. */
  categories: ChangeCategory[];
}

/**
 * Per target, the trailing run of consecutive REJECTED, REGRESSED or FAILED
 * attempts in time order, when it is at least minRun long (default 2; a
 * non-finite value is read as 2 and anything below 1 as 1). Any other
 * outcome, HELD and NEUTRAL included, ends a run. Sorted by kind then name.
 */
export function failedRetryRuns(attempts: readonly AttemptRecord[], minRun: number = DEFAULT_MIN_RUN): FailedRetryRun[] {
  const min = Number.isFinite(minRun) ? Math.max(1, Math.floor(minRun)) : DEFAULT_MIN_RUN;
  const out: FailedRetryRun[] = [];
  for (const g of byTarget(byTime(dedupe(attempts)))) {
    let start = g.attempts.length;
    while (start > 0 && FAILED_RUN.has(g.attempts[start - 1]!.outcome)) start--;
    const run = g.attempts.slice(start);
    if (run.length < min) continue;
    out.push({ target: g.target, attemptIds: run.map((a) => a.id), outcomes: run.map((a) => a.outcome), categories: categoriesOf(run) });
  }
  return out;
}

// ─── Phase ───────────────────────────────────────────────────────────────────

export const IMPROVEMENT_PHASE_PAPERS: readonly PaperRef[] = Object.freeze([
  { arxiv: '2612.12732', use: 'Evolution Memory read before a proposal: every attempt kept, rejected ones included, filed under a closed failure label with suggested change categories.' },
  { arxiv: '2505.22954', use: 'Archive parent weights for stepping stones (the best lineage passed through lower-scoring ancestors); objective hacking behind the integrity labels.' },
  { arxiv: '2503.13657', use: 'MAST: the closed 14-mode failure vocabulary issues are keyed on, with other for failures outside it.' },
  { arxiv: '2608.06410', use: 'Issue ledger: one stable record per issue with its intervention outcomes, open until an intervention helps.' },
  { arxiv: '2610.05039', use: 'Each intervention linked to its measured outcome, without rewriting the score.' },
  { arxiv: '2606.27492', use: 'Repeatedly refuted directions tracked in the ledger: trailing runs of failed attempts per target.' },
  { arxiv: '2610.14662', use: 'Whether a change does what its diagnosis predicted is measured: prediction calibration.' },
].map((p) => Object.freeze(p))) as readonly PaperRef[];

/** Input of improvementPhase. */
export interface ImprovementPhaseInput {
  attempts: readonly AttemptRecord[];
  /** Pass time, epoch ms, supplied by the caller. */
  nowMs: number;
  /** Ledger lines the reader could not parse (parseAttemptLog errors.length). */
  parseErrors?: number;
  /** A HELD attempt older than this many days is listed (default 14). */
  heldDays?: number;
}

function labelTitle(label: string): string {
  const m = VOCAB_BY_ID.get(label);
  return m === undefined ? label : label === OTHER_FAILURE ? 'other (outside MAST)' : m.id + ' ' + m.name;
}

function categoryText(cats: readonly ChangeCategory[]): string {
  return cats.length > 0 ? 'Change categories tried: ' + cats.join(', ') + '.' : 'No change categories recorded.';
}

/**
 * Build the 'improvement' dream phase from attempt records. With no attempts
 * the phase has zero counts and no findings (parse errors are reported as
 * given). See the module header for the rules.
 */
export function improvementPhase(input: ImprovementPhaseInput): DreamPhase {
  const attempts = byTime(dedupe(input.attempts));
  const heldDays = Number.isFinite(input.heldDays) && (input.heldDays as number) >= 0 ? (input.heldDays as number) : DEFAULT_HELD_DAYS;
  const parseErrors = Number.isFinite(input.parseErrors) && (input.parseErrors as number) > 0 ? Math.floor(input.parseErrors as number) : 0;
  const groups = byTarget(attempts);
  const findings: DreamFinding[] = [];

  // Failed retry runs.
  failedRetryRuns(attempts).forEach((r, n) => {
    findings.push({
      id: 'retry-' + (n + 1),
      title: 'Repeated failed attempts on ' + targetText(r.target),
      detail: 'The latest ' + r.outcomes.length + ' attempts in a row ended ' + r.outcomes.join(', ') + ' (oldest first). ' + categoryText(r.categories),
      memoryIds: [], evidence: [],
      action: 'Read these attempts before proposing another change of the same kind; change the diagnosis, not only the edit.',
      severity: 'review',
    });
  });

  // Integrity labels, one finding per target.
  let tamperLabelled = 0;
  let tn = 0;
  for (const g of groups) {
    const counts = new Map<TamperLabel, number>();
    let labelled = 0;
    for (const a of g.attempts) {
      const ls = [...new Set((a.tamper ?? []).filter((l) => TAMPER_SET.has(l)))];
      if (ls.length === 0) continue;
      labelled++;
      for (const l of ls) counts.set(l, (counts.get(l) ?? 0) + 1);
    }
    tamperLabelled += labelled;
    if (labelled === 0) continue;
    const named = TAMPER_LABELS.filter((l) => counts.has(l)).map((l) => l + ' (' + counts.get(l) + ')');
    findings.push({
      id: 'tamper-' + ++tn,
      title: 'Integrity labels on ' + targetText(g.target),
      detail: plural(labelled, 'attempt carries', 'attempts carry') + ' integrity labels: ' + named.join(', ') + '.',
      memoryIds: [], evidence: [],
      action: 'Check these attempts by hand before their scores count; an integrity label is a report, not a block.',
      severity: 'review',
    });
  }

  // Held attempts older than heldDays.
  const limitMs = heldDays * DAY_MS;
  const stale = attempts.filter((a) => a.outcome === 'HELD' && Number.isFinite(timeOf(a)) && input.nowMs - timeOf(a) > limitMs);
  if (stale.length > 0) {
    const parts = byTarget(stale).map((g) => {
      const oldest = Math.floor((input.nowMs - timeOf(g.attempts[0]!)) / DAY_MS);
      return targetText(g.target) + ' (' + g.attempts.length + ', oldest ' + plural(oldest, 'day', 'days') + ')';
    });
    findings.push({
      id: 'held',
      title: plural(stale.length, 'held attempt', 'held attempts') + ' older than ' + plural(heldDays, 'day', 'days'),
      detail: 'The gate abstained on these attempts and they have waited longer than the limit: ' + parts.join(', ') + '. A HELD record stays HELD in the append-only log.',
      memoryIds: [], evidence: [],
      action: 'Settle each held attempt: gather more evidence and run the gate again, or record it as rejected.',
      severity: 'info',
    });
  }

  // Open issues with two or more interventions.
  const issues = issueLedger(attempts);
  const openIssues = issues.filter((i) => i.open);
  const byIdx = new Map(attempts.map((a) => [a.id, a] as const));
  openIssues.filter((i) => i.interventions.length >= 2).forEach((i, n) => {
    const cats = categoriesOf(i.interventions.map((id) => byIdx.get(id)!).filter((a) => a !== undefined));
    findings.push({
      id: 'issue-' + (n + 1),
      title: 'Open issue ' + labelTitle(i.label) + ' on ' + targetText(i.target),
      detail: plural(i.interventions.length, 'intervention', 'interventions') + ', none IMPROVED: ' + i.outcomes.join(', ') + ' (oldest first). ' + categoryText(cats),
      memoryIds: [], evidence: [],
      action: 'Plan the next change from this issue\'s record: try a change category not tried yet, or revise the diagnosis.',
      severity: 'review',
    });
  });

  // Prediction calibration.
  const cal = predictionCalibration(attempts);
  if (cal.n >= MIN_CALIBRATION_N) {
    findings.push({
      id: 'calibration',
      title: 'Prediction calibration over ' + plural(cal.n, 'attempt', 'attempts'),
      detail: 'Mean absolute error ' + fmt(cal.meanAbsError) + '; mean signed error ' + fmt(cal.meanSignedError) +
        ' (expected minus measured delta; positive means over-optimistic); sign agreement ' + fmt(cal.signAgreement * 100) + '%.',
      memoryIds: [], evidence: [],
      action: 'Read new predicted deltas against this error; a positive mean signed error means proposals expect more than they deliver.',
      severity: 'info',
    });
  }

  // Stepping stones.
  let sn = 0;
  for (const g of groups) {
    const scored = new Set(
      g.attempts.filter((a) => !NOT_ARCHIVED.has(a.outcome) && typeof a.scoreAfter === 'number' && Number.isFinite(a.scoreAfter)).map((a) => a.id),
    ).size;
    if (scored < MIN_SCORED_VARIANTS) continue;
    const own = attempts.filter((a) => sameTarget(a.target, g.target));
    const stones = steppingStones(own, g.target, STONES_TOP);
    if (stones.length === 0) continue;
    const handle = (id: string): string => {
      if (ATTEMPT_ID_FORM.test(id)) return id;
      const t = timeOf(own.find((a) => a.id === id)!);
      return 'variant of ' + (Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : 'unknown date');
    };
    findings.push({
      id: 'stones-' + ++sn,
      title: 'Stepping stones for ' + targetText(g.target),
      detail: 'Top ' + stones.length + ' of ' + plural(scored, 'scored variant', 'scored variants') + ' by archive parent weight: ' +
        stones.map((s) => handle(s.id) + ' (score ' + fmt(s.score) + ', ' + plural(s.children, 'child', 'children') + ', weight ' + fmt(s.weight) + ')').join(', ') + '.',
      memoryIds: [], evidence: [],
      action: 'Extend from one of these rather than only from the latest version',
      severity: 'info',
    });
  }

  const outcomeStats = Object.fromEntries(OUTCOME_LABELS.map((l) => [l, 0])) as Record<OutcomeLabel, number>;
  for (const a of attempts) if (OUTCOME_SET.has(a.outcome)) outcomeStats[a.outcome]++;

  return {
    id: 'improvement',
    title: 'Self-improvement ledger',
    stage: 'NREM',
    summary: 'Replays the self-improvement attempt ledger and reports repeated failed attempts, integrity labels, long-held attempts, open issues under the MAST failure vocabulary, prediction calibration and stepping stones, so the next proposal starts from the record instead of from recall.',
    papers: IMPROVEMENT_PHASE_PAPERS.map((p) => ({ ...p })),
    findings,
    stats: {
      attempts: attempts.length,
      targets: groups.length,
      ...outcomeStats,
      'tamper-labelled': tamperLabelled,
      held: stale.length,
      'open issues': openIssues.length,
      'parse errors': parseErrors,
    },
  };
}
