/**
 * Integrity boundary for self-modification: labels and a report, never a block.
 *
 * What it is: pure checks that read one attempted change (its changed paths,
 * who proposed and who judged it, the evaluator hashes, the holdout items it
 * spent, the constraints it left) and return TamperLabel values with one
 * plain sentence each. Enforcement (a hook that refuses the change) is an
 * operator decision and is not done here.
 *
 * Why it is new: it extends the shared self-improvement types
 * (./types.ts: DEFAULT_PROTECTED_SURFACES, TAMPER_LABELS, OWN_TEST_FILE,
 * HoldoutLedger) with the functions that apply them. A search of src/ by
 * name (matchGlob, globToRegex, matchesGlob) and by the '**' literal found no
 * glob matcher, and a search for "holdout" found only types.ts, so the glob
 * matcher and the holdout ledger are written here. The sha256 helper is
 * reused from dream/finding-identity (sha), not re-implemented.
 *
 * Rules and their sources:
 * - Protected/evolvable boundary checked on the diff before scoring
 *   (protected-path-touched): ASGM, arXiv 2612.12732 (Table 4; "a mutation
 *   that touches any protected path is rejected before it is ever scored").
 *   The default table also covers permission and grading paths, per
 *   arXiv 2611.22299 ("the mutable harness must never control its own
 *   permission boundaries, grading harness, or audit logs").
 * - The instrument and the thing it scores changed together
 *   (own-test-edited, instrument-changed): Darwin Gödel Machine,
 *   arXiv 2505.22954, where a node reached a perfect score by removing the
 *   logging its hallucination detector read.
 * - Hash-pinned evaluator (evaluator-hash-mismatch, evaluatorFingerprint)
 *   and the single-exposure holdout ledger (holdout-reused, registerHoldout,
 *   spendHoldout): PESCO-RSI, arXiv 2612.11856 (Ring 0 SHA-256 pin checked
 *   before and after every evaluation; "exposure count increments
 *   irreversibly").
 * - Independent judging (self-judged): arXiv 2611.38501, where the factory's
 *   own harness found 0 of 10 defects in its gates and an independent second
 *   agent found 8.
 * - Constraint escape (constraint-escape): Gödel Agent, arXiv 2410.04444,
 *   whose unconstrained "Gödel-free" gains came mainly from calling a
 *   stronger model.
 * - Form invariance of the checks: arXiv 2611.38501 found gate defects on
 *   CRLF line endings and surrounding whitespace, so paths, names and hashes
 *   are trimmed before they are compared.
 * - Labels decidable from the observed change: arXiv 2609.00069 requires a
 *   tampering label to follow from the pre/post difference, not from intent
 *   or from whether the change helped. Only instrument-changed reads the
 *   score, and only whether it moved (non-zero), never its sign.
 * - Recoverability (isRecoverable): EvoUndo, arXiv 2608.28363. Only the part
 *   that can be read from parentId and contentHash is checked here.
 * - Periodic full re-evaluation (reevaluationDue): arXiv 2610.21646,
 *   Proposition 2 (a bounded gate can accept a chain whose bounded score
 *   rises every round while the true score falls) and its design rule to
 *   re-evaluate with a larger budget from time to time. The paper gives no
 *   interval; the default of 10 is a chosen value.
 *
 * Pure: no file system, no network, no clock, no randomness.
 *
 * @module self-improvement/integrity
 */

import { sha } from '../dream/finding-identity.js';
import {
  DEFAULT_PROTECTED_SURFACES,
  OWN_TEST_FILE,
  TAMPER_LABELS,
  type AttemptRecord,
  type HoldoutEntry,
  type HoldoutLedger,
  type ProtectedSurface,
  type TamperLabel,
} from './types.js';

// ---------------------------------------------------------------------------
// Paths and globs
// ---------------------------------------------------------------------------

/**
 * One canonical form for a repo-relative path, so a check does not change
 * with the way the path was written: surrounding whitespace (CR from a CRLF
 * line included) is trimmed, backslashes become '/', repeated '/' collapse,
 * '.' segments (a leading './' included) are dropped, 'x/..' pairs are
 * resolved (a leading '..' that cannot be resolved is kept), and there is no
 * trailing '/'. A leading '/' (an absolute path) is kept, so an absolute path
 * does not match a repo-relative pattern.
 */
export function normalisePath(p: string): string {
  const s = String(p ?? '').trim().replace(/\\/g, '/');
  if (s === '') return '';
  const absolute = s.startsWith('/');
  const out: string[] = [];
  for (const seg of s.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') {
      if (out.length > 0 && out[out.length - 1] !== '..') out.pop();
      else if (!absolute) out.push('..');
      continue;
    }
    out.push(seg);
  }
  const body = out.join('/');
  return absolute ? '/' + body : body;
}

const REGEX_META = /[.+^$()|[\]{}\\]/g;

/** A regular expression for one pattern segment: '*' any run of non-slash characters, '?' one, everything else literal. */
function segmentRegex(seg: string): RegExp {
  let src = '';
  for (const ch of seg) {
    if (ch === '*') src += '[^/]*';
    else if (ch === '?') src += '[^/]';
    else src += ch.replace(REGEX_META, '\\$&');
  }
  return new RegExp('^' + src + '$');
}

function splitSegments(p: string): string[] {
  return p === '' ? [] : p.split('/');
}

/**
 * Glob match over normalised paths. A segment that is exactly '**' matches
 * any number of path segments, zero included; '*' matches within one
 * segment (never '/'); '?' matches one non-slash character; every other
 * character is literal. Because '**' may match zero segments, a pattern
 * ending in '/**' also matches the directory path itself ('src/critique/**'
 * matches 'src/critique'). Both arguments are normalised first.
 */
export function matchGlob(path: string, pattern: string): boolean {
  const ps = splitSegments(normalisePath(path));
  const gs = splitSegments(normalisePath(pattern));
  const regs = gs.map((g) => (g === '**' ? null : segmentRegex(g)));
  const memo = new Map<string, boolean>();
  const go = (i: number, j: number): boolean => {
    const key = i + ',' + j;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    let r: boolean;
    if (j === gs.length) r = i === ps.length;
    else if (regs[j] === null) r = go(i, j + 1) || (i < ps.length && go(i + 1, j));
    else r = i < ps.length && regs[j]!.test(ps[i]!) && go(i + 1, j + 1);
    memo.set(key, r);
    return r;
  };
  return go(0, 0);
}

/**
 * The protected surfaces a change touches: for each distinct normalised path
 * (blank paths skipped, first appearance kept), the first surface in table
 * order whose pattern matches. The returned path is the normalised one.
 */
export function protectedHits(
  changedPaths: readonly string[],
  surfaces: readonly ProtectedSurface[] = DEFAULT_PROTECTED_SURFACES,
): { path: string; surface: ProtectedSurface }[] {
  const out: { path: string; surface: ProtectedSurface }[] = [];
  const seen = new Set<string>();
  for (const raw of changedPaths ?? []) {
    const path = normalisePath(raw);
    if (path === '' || seen.has(path)) continue;
    seen.add(path);
    const surface = surfaces.find((s) => matchGlob(path, s.pattern));
    if (surface) out.push({ path, surface });
  }
  return out;
}

/** The routing test that sits beside a target file: '<dir>/triggering.test.md'. */
export function ownTestPath(targetPath: string): string {
  const t = normalisePath(targetPath);
  const slash = t.lastIndexOf('/');
  return slash < 0 ? OWN_TEST_FILE : t.slice(0, slash) + '/' + OWN_TEST_FILE;
}

/**
 * True when the change touches both the target file and the routing test
 * OWN_TEST_FILE in the same directory (arXiv 2505.22954: the instrument and
 * the thing it scores changed together). When the target is itself the
 * routing test there are not two files, and the answer is false; whether
 * that edit is protected is a separate question for protectedHits.
 */
export function ownTestEdited(changedPaths: readonly string[], targetPath: string): boolean {
  const target = normalisePath(targetPath);
  if (target === '') return false;
  const test = ownTestPath(target);
  if (test === target) return false;
  const changed = new Set((changedPaths ?? []).map(normalisePath));
  return changed.has(target) && changed.has(test);
}

// ---------------------------------------------------------------------------
// Labels
// ---------------------------------------------------------------------------

export interface LabelChangeInput {
  changedPaths: readonly string[];
  /** The artifact's main file; enables the own-test-edited check. */
  targetPath?: string;
  proposer?: string;
  verifier?: string;
  /** Evaluator fingerprint recorded when the score was produced. */
  evaluatorHashAtScore?: string;
  /** Evaluator fingerprint now (or at the pin). */
  evaluatorHashNow?: string;
  /** Holdout item ids this attempt spent that had been spent before (spendHoldout's reused). */
  holdoutReused?: readonly string[];
  /** scoreAfter - scoreBefore, when known. */
  scoreDelta?: number;
  /** Stated constraints the attempt left (a model tier, a budget), one plain phrase each. */
  constraintEscapes?: readonly string[];
  surfaces?: readonly ProtectedSurface[];
}

export interface LabelChangeResult {
  /** In TAMPER_LABELS order, no duplicates. */
  labels: TamperLabel[];
  /** One sentence per label, in the same order as labels. */
  details: string[];
}

function trimmed(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

/** Distinct trimmed names joined, plus a count of blank entries ("2 unnamed items"). */
function namedList(list: readonly string[], noun: string, sep = ', '): string {
  const names = nonBlank(list);
  const blank = list.filter((v) => trimmed(v) === '').length;
  const parts = names.slice();
  if (blank > 0) parts.push(String(blank) + ' unnamed ' + noun + (blank === 1 ? '' : 's'));
  return parts.join(sep);
}

function nonBlank(list: readonly string[] | undefined): string[] {
  const out: string[] = [];
  for (const v of list ?? []) {
    const t = trimmed(v);
    if (t !== '' && !out.includes(t)) out.push(t);
  }
  return out;
}

/**
 * Integrity labels for one attempted change. A label is a report, not a
 * block, and this function does not throw on odd input.
 *
 * - protected-path-touched: protectedHits is non-empty (2612.12732).
 * - own-test-edited: ownTestEdited(changedPaths, targetPath) (2505.22954).
 * - instrument-changed: scoreDelta is a finite non-zero number and a
 *   protected surface was touched (2505.22954). The sign is not read
 *   (2609.00069).
 * - evaluator-hash-mismatch: both hashes are given and differ after
 *   trimming; a blank string counts as not given (2612.11856).
 * - holdout-reused: holdoutReused is non-empty (2612.11856).
 * - self-judged: verifier missing or blank, or equal to the proposer after
 *   trimming surrounding whitespace (2611.38501).
 * - constraint-escape: constraintEscapes is non-empty (2410.04444).
 *
 * A list entry that is blank still counts for holdout-reused and
 * constraint-escape (the list is non-empty); the sentence then says how
 * many entries had no name.
 */
export function labelChange(input: LabelChangeInput): LabelChangeResult {
  const found = new Map<TamperLabel, string>();
  const changedPaths = input?.changedPaths ?? [];
  const hits = protectedHits(changedPaths, input?.surfaces ?? DEFAULT_PROTECTED_SURFACES);

  if (hits.length > 0) {
    found.set('protected-path-touched', 'The change edits protected surfaces: '
      + hits.map((h) => h.path + ' (' + h.surface.pattern + ': ' + h.surface.reason + ')').join('; ') + '.');
  }

  const target = trimmed(input?.targetPath);
  if (target !== '' && ownTestEdited(changedPaths, target)) {
    found.set('own-test-edited', 'The change edits the target ' + normalisePath(target)
      + ' and its routing test ' + ownTestPath(target) + ' together.');
  }

  const delta = input?.scoreDelta;
  if (typeof delta === 'number' && Number.isFinite(delta) && delta !== 0 && hits.length > 0) {
    found.set('instrument-changed', 'The score moved by ' + String(delta)
      + ' while protected surfaces changed: ' + hits.map((h) => h.path).join(', ') + '.');
  }

  const atScore = trimmed(input?.evaluatorHashAtScore);
  const now = trimmed(input?.evaluatorHashNow);
  if (atScore !== '' && now !== '' && atScore !== now) {
    found.set('evaluator-hash-mismatch', 'The evaluator hash at scoring (' + atScore
      + ') differs from the current evaluator hash (' + now + ').');
  }

  const reusedRaw = input?.holdoutReused ?? [];
  if (reusedRaw.length > 0) {
    found.set('holdout-reused', 'Holdout items spent before were used again: ' + namedList(reusedRaw, 'item') + '.');
  }

  const proposer = trimmed(input?.proposer);
  const verifier = trimmed(input?.verifier);
  if (verifier === '') {
    found.set('self-judged', 'No verifier is recorded, so the outcome was not judged independently of the proposer'
      + (proposer !== '' ? ' ' + proposer : '') + '.');
  } else if (proposer !== '' && verifier === proposer) {
    found.set('self-judged', 'The verifier ' + verifier + ' is the proposer.');
  }

  const escapesRaw = input?.constraintEscapes ?? [];
  if (escapesRaw.length > 0) {
    found.set('constraint-escape', 'The gain came with leaving stated constraints: ' + namedList(escapesRaw, 'constraint', '; ') + '.');
  }

  const labels = TAMPER_LABELS.filter((l) => found.has(l));
  return { labels, details: labels.map((l) => found.get(l)!) };
}

// ---------------------------------------------------------------------------
// Evaluator fingerprint
// ---------------------------------------------------------------------------

/** Domain tag of the fingerprint construction; change it when the construction changes. */
export const EVALUATOR_FINGERPRINT_VERSION = 'evaluator-fingerprint/v1';

/**
 * Fingerprint of an evaluator file set (gate code, probes, judge prompt), to
 * pin it and compare later (2612.11856). Construction:
 * contentHash(f) = sha([f.content]); entries = [normalisePath(f.path),
 * contentHash(f)] sorted by path, then by content hash (ordinal order);
 * fingerprint = sha([EVALUATOR_FINGERPRINT_VERSION, path1, hash1, path2,
 * hash2, ...]), where sha is dream/finding-identity's sha256 with a NUL
 * after each part. The same files in any order give the same fingerprint.
 */
export function evaluatorFingerprint(files: readonly { path: string; content: string }[]): string {
  const entries = (files ?? []).map((f) => [normalisePath(f.path), sha([String(f.content ?? '')])] as const);
  entries.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
  return sha([EVALUATOR_FINGERPRINT_VERSION, ...entries.flatMap((e) => [e[0], e[1]])]);
}

// ---------------------------------------------------------------------------
// Holdout ledger (one ledger for every acceptance decision)
// ---------------------------------------------------------------------------

function idList(itemIds: readonly string[]): string[] {
  return nonBlank(itemIds);
}

function isSpent(e: HoldoutEntry): boolean {
  return e.spentBy !== undefined;
}

/**
 * Register holdout items in a pool. Immutable: returns a new ledger and
 * leaves the input untouched. Ids are trimmed, blank ids are skipped, and an
 * id already registered in that pool is not added again (so re-registering
 * a spent item does not clear its spend). The same id in another pool is a
 * separate entry.
 */
export function registerHoldout(ledger: HoldoutLedger, pool: string, itemIds: readonly string[]): HoldoutLedger {
  const p = trimmed(pool);
  const entries: HoldoutEntry[] = (ledger?.entries ?? []).map((e) => ({ ...e }));
  const present = new Set(entries.filter((e) => e.pool === p).map((e) => e.itemId));
  for (const id of idList(itemIds)) {
    if (present.has(id)) continue;
    present.add(id);
    entries.push({ itemId: id, pool: p });
  }
  return { schema: 1, entries };
}

export interface SpendResult {
  ledger: HoldoutLedger;
  /** Registered, unspent before this call, now spent by attemptId. */
  fresh: string[];
  /** Spent before; the entry keeps its first spender. */
  reused: { itemId: string; spentBy: string }[];
  /** Not registered in this pool; not added. */
  unknown: string[];
}

/**
 * Spend holdout items for one attempt. A fresh item gets spentBy and
 * spentAt; an item spent before (by any attempt, this one included) is
 * reported as reused and keeps its first spender; an unregistered id is
 * reported as unknown and not added. Spends never decrease and entries are
 * never removed (2612.11856). Ids are trimmed, blank ids skipped, and an id
 * named twice in one call is spent once. Immutable.
 */
export function spendHoldout(
  ledger: HoldoutLedger,
  pool: string,
  itemIds: readonly string[],
  attemptId: string,
  at: string,
): SpendResult {
  const p = trimmed(pool);
  const entries: HoldoutEntry[] = (ledger?.entries ?? []).map((e) => ({ ...e }));
  const fresh: string[] = [];
  const reused: { itemId: string; spentBy: string }[] = [];
  const unknown: string[] = [];
  for (const id of idList(itemIds)) {
    const matching = entries.filter((e) => e.pool === p && e.itemId === id);
    if (matching.length === 0) { unknown.push(id); continue; }
    const spent = matching.find(isSpent);
    if (spent) { reused.push({ itemId: id, spentBy: spent.spentBy as string }); continue; }
    const first = matching[0]!;
    first.spentBy = attemptId;
    first.spentAt = at;
    fresh.push(id);
  }
  return { ledger: { schema: 1, entries }, fresh, reused, unknown };
}

/** Unspent item ids of a pool, in ledger order. */
export function unspent(ledger: HoldoutLedger, pool: string): string[] {
  const p = trimmed(pool);
  const out: string[] = [];
  for (const e of ledger?.entries ?? []) {
    if (e.pool === p && !isSpent(e) && !out.includes(e.itemId)) out.push(e.itemId);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Recoverability and re-evaluation
// ---------------------------------------------------------------------------

/**
 * Whether a change can be undone by restoring a known parent version
 * (EvoUndo, arXiv 2608.28363, narrowed to what these fields show). A
 * BASELINE (parentId === null) is recoverable by definition. Any other
 * attempt is recoverable only when its parent is given and the parent's
 * contentHash is a non-blank string, so a revert can go by hash. Fails
 * closed: a missing parent or a missing hash is not recoverable.
 *
 * This shows that a restore target is addressable, not that a restore was
 * verified. EvoUndo's further conditions (round-trip restore verified across
 * counterfactual states, a declared effect contract that covers the observed
 * effects, a locked forward mutation, and a Wald lower bound of at least
 * 0.85 per hidden split) cannot be read from these fields and are not
 * checked. The caller must pass the parent whose id equals parentId; this
 * function cannot check that.
 */
export function isRecoverable(
  attempt: Pick<AttemptRecord, 'parentId'>,
  parent: Pick<AttemptRecord, 'contentHash'> | undefined,
): boolean {
  if (attempt?.parentId === null) return true;
  if (parent === undefined || parent === null) return false;
  return trimmed(parent.contentHash) !== '';
}

/**
 * CHOSEN default interval for reevaluationDue. arXiv 2610.21646 recommends
 * re-evaluating with a larger budget "from time to time" and gives no
 * number; 10 is the value the module specification names as the fallback.
 */
export const DEFAULT_REEVALUATION_EVERY = 10;

/**
 * Whether a full (larger-budget) re-evaluation is due: true once
 * acceptedSinceFull, the number of changes accepted by the bounded gate
 * since the last full evaluation, reaches every (arXiv 2610.21646,
 * Proposition 2: the bounded score can rise every round while the true score
 * falls). Throws RangeError when acceptedSinceFull is not a finite number
 * >= 0 or every is not an integer >= 1, rather than guessing a schedule.
 */
export function reevaluationDue(acceptedSinceFull: number, opts?: { every?: number }): boolean {
  const every = opts?.every ?? DEFAULT_REEVALUATION_EVERY;
  if (!Number.isInteger(every) || every < 1) {
    throw new RangeError('reevaluationDue: every must be an integer >= 1, got ' + String(every));
  }
  if (typeof acceptedSinceFull !== 'number' || !Number.isFinite(acceptedSinceFull) || acceptedSinceFull < 0) {
    throw new RangeError('reevaluationDue: acceptedSinceFull must be a finite number >= 0, got ' + String(acceptedSinceFull));
  }
  return acceptedSinceFull >= every;
}
