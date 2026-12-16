/**
 * Shared types for the self-improvement layer.
 *
 * One definition of the attempt record, its outcome labels, the protected
 * surfaces and the holdout ledger, so that the variant archive, the
 * acceptance gate, the integrity boundary, the improvement memory, the
 * verified insight pool and the dream issue ledger all write and read the
 * same shapes (one ledger, one holdout pool: a holdout item spent by one
 * tool is spent for all of them).
 *
 * Sources:
 * - Outcome labels follow ASGM's Evolution Memory (arXiv 2612.12732:
 *   BASELINE, IMPROVED, REGRESSED, NEUTRAL, REJECTED, FAILED); HELD is added
 *   for an acceptance gate that abstains on a noisy gain (arXiv 2609.36043,
 *   2606.08106).
 * - Change categories follow ASGM's modification classes (A1 roles, A2
 *   routing, A3 context, A4 tools) plus the parts of a skill that change.
 * - Protected surfaces follow ASGM's protected/evolvable boundary (Table 4)
 *   and the Darwin Gödel Machine's objective-hacking case, where a variant
 *   raised its score by removing the logging its detector read
 *   (arXiv 2505.22954): the instruments that score a change are not part of
 *   what the change may edit.
 * - The prediction field is a falsifiable expectation recorded before
 *   scoring, so that predicted and measured deltas can be compared later.
 *
 * Pure types and constants: no IO, no clock, no randomness.
 *
 * @module self-improvement/types
 */

/** What kind of artifact an attempt changes. */
export type TargetKind = 'skill' | 'agent' | 'team' | 'chipset' | 'memory-rule' | 'dream-rule' | 'hook' | 'other';

export const TARGET_KINDS: readonly TargetKind[] = ['skill', 'agent', 'team', 'chipset', 'memory-rule', 'dream-rule', 'hook', 'other'];

/** The artifact an attempt changes. */
export interface ImprovementTarget {
  kind: TargetKind;
  /** Stable name, e.g. the skill name. */
  name: string;
  /** Repo-relative path of the artifact's main file, when there is one. */
  path?: string;
}

/**
 * Outcome of one attempted change.
 * BASELINE: the first measured version of a target (the incumbent's root).
 * IMPROVED / REGRESSED / NEUTRAL: measured against the parent.
 * REJECTED: refused before or by the gate (boundary, validity, gate verdict).
 * FAILED: the attempt itself broke (did not load, did not run, timed out).
 * HELD: the gate abstained; the evidence did not settle it either way.
 */
export type OutcomeLabel = 'BASELINE' | 'IMPROVED' | 'REGRESSED' | 'NEUTRAL' | 'REJECTED' | 'FAILED' | 'HELD';

export const OUTCOME_LABELS: readonly OutcomeLabel[] = ['BASELINE', 'IMPROVED', 'REGRESSED', 'NEUTRAL', 'REJECTED', 'FAILED', 'HELD'];

/** Which part of an artifact a change touches. */
export type ChangeCategory = 'roles' | 'routing' | 'context' | 'tools' | 'instructions' | 'triggers' | 'checks' | 'other';

export const CHANGE_CATEGORIES: readonly ChangeCategory[] = ['roles', 'routing', 'context', 'tools', 'instructions', 'triggers', 'checks', 'other'];

/** Integrity labels an attempt can carry. A label is a report, not a block. */
export type TamperLabel =
  | 'protected-path-touched'   // the change edits a protected surface
  | 'own-test-edited'          // the change edits the test that scores it
  | 'instrument-changed'       // the score moved while the measuring instrument changed
  | 'evaluator-hash-mismatch'  // the pinned evaluator differs from the one that scored
  | 'holdout-reused'           // a single-use holdout item was spent before
  | 'self-judged'              // the proposer also judged the outcome
  | 'constraint-escape';       // the gain came from leaving a stated constraint (model tier, budget)

export const TAMPER_LABELS: readonly TamperLabel[] = ['protected-path-touched', 'own-test-edited', 'instrument-changed', 'evaluator-hash-mismatch', 'holdout-reused', 'self-judged', 'constraint-escape'];

/** The gate's verdict on one attempt. */
export type GateDecision = 'commit' | 'reject' | 'hold';

/** One item-level score pair, for paired, per-item acceptance. */
export interface ItemScore {
  itemId: string;
  before: number;
  after: number;
}

/** One attempted change to one artifact. Append-only: records are never edited. */
export interface AttemptRecord {
  schema: 1;
  /** Content-derived id (see attemptId in improvement-memory). */
  id: string;
  target: ImprovementTarget;
  /** The attempt this one builds on; null for a BASELINE. */
  parentId: string | null;
  /** ISO time, supplied by the caller. */
  createdAt: string;
  /** Who proposed the change (session, agent or person). */
  proposer: string;
  /** Who judged the outcome; must differ from proposer for an unlabelled verdict. */
  verifier?: string;
  diagnosis?: {
    /** A label from a closed failure vocabulary, when one applies. */
    failureLabel?: string;
    categories: ChangeCategory[];
    summary?: string;
  };
  /** Repo-relative paths the change touched. */
  changedPaths: string[];
  /** Hash of the variant's content, so a revert goes by hash rather than recall. */
  contentHash?: string;
  /**
   * sha256 hex of each file of the variant, keyed by repo-relative path
   * (forward slashes). The next attempt of the same target compares its own
   * file hashes with these to list the paths it changed; contentHash alone
   * says that something changed, not which file.
   */
  fileHashes?: Record<string, string>;
  scoreBefore?: number;
  scoreAfter?: number;
  /** scoreAfter - scoreBefore when both are known. */
  delta?: number;
  /** A falsifiable expectation recorded before scoring. */
  prediction?: { expectedDelta: number; rationale?: string };
  perItem?: ItemScore[];
  outcome: OutcomeLabel;
  gate?: { decision: GateDecision; reasons: string[] };
  tamper?: TamperLabel[];
  /** Hash of the evaluator (gate code, probes, judge prompt) that produced the scores. */
  evaluatorHash?: string;
  notes?: string;
}

/** A path pattern a self-modification must not edit without operator review. */
export interface ProtectedSurface {
  /** Glob over repo-relative paths ('**' any depth, '*' one segment). */
  pattern: string;
  reason: string;
  /** The source of the rule. */
  source: string;
}

/**
 * The instruments that score, gate or bound a change in this repository.
 * Editing one inside a self-improvement attempt is reported, never silently
 * allowed; enforcement beyond the report is an operator decision.
 */
export const DEFAULT_PROTECTED_SURFACES: readonly ProtectedSurface[] = Object.freeze([
  { pattern: 'src/critique/**', reason: 'LLM critique stage of the skill ship gate', source: 'arXiv 2612.12732 Table 4 (external evaluator protected)' },
  { pattern: 'src/cli/commands/test-triggering.ts', reason: 'routing test harness of the ship gate', source: 'arXiv 2612.12732 Table 4' },
  { pattern: 'src/cli/commands/skill.ts', reason: 'skill ship pipeline (validate, critique, test-triggering)', source: 'arXiv 2612.12732 Table 4' },
  { pattern: 'src/validation/**', reason: 'validate stage of the ship gate', source: 'arXiv 2612.12732 Table 4' },
  { pattern: 'src/self-improvement/**', reason: 'archive, acceptance gate and integrity boundary', source: 'arXiv 2612.12732 (the improvement procedure is kept fixed)' },
  { pattern: 'src/ab-harness/**', reason: 'paired comparison and significance tests', source: 'arXiv 2505.22954 (objective hacking of the detector)' },
  { pattern: 'src/anytime-valid/**', reason: 'e-process primitives behind the acceptance tests', source: 'arXiv 2606.08106' },
  { pattern: 'src/evaluator/**', reason: 'skill health and success scoring', source: 'arXiv 2505.22954' },
  { pattern: 'src/bounded-learning/**', reason: 'bounds and audit of learned threshold changes', source: 'arXiv 2510.04399 (two-gate) and 2612.12732' },
  { pattern: 'src/dream/verdicts.ts', reason: 'dream verdict carrying and judging', source: 'arXiv 2410.04444 (edits to the improvement module ended runs)' },
  { pattern: 'src/dream/authority.ts', reason: 'dream verdict authority', source: 'arXiv 2410.04444' },
  { pattern: 'src/dream/finding-identity.ts', reason: 'finding identity behind verdicts', source: 'arXiv 2612.12732 (verdict integrity)' },
  { pattern: 'src/security/**', reason: 'security chokepoint audits', source: 'arXiv 2509.26354 (misevolution)' },
  { pattern: '.claude/hooks/**', reason: 'deterministic hooks', source: 'arXiv 2509.26354' },
  { pattern: 'project-claude/hooks/**', reason: 'hook sources', source: 'arXiv 2509.26354' },
  { pattern: 'project-claude/settings.json', reason: 'feature flags and permissions', source: 'arXiv 2612.12732 Table 4' },
  { pattern: '.claude/settings.json', reason: 'harness permissions', source: 'arXiv 2612.12732 Table 4' },
  { pattern: '.claude/gsd-skill-creator.json', reason: 'local feature flags', source: 'arXiv 2612.12732 Table 4' },
  { pattern: 'project-claude/install.cjs', reason: 'deploy path', source: 'arXiv 2612.12732 Table 4' },
]) as readonly ProtectedSurface[];

/** File name of a skill's own routing test; editing it with the skill is labelled own-test-edited. */
export const OWN_TEST_FILE = 'triggering.test.md';

/** One holdout item and whether it has been spent. */
export interface HoldoutEntry {
  itemId: string;
  /** Which probe pool the item belongs to (e.g. a skill name). */
  pool: string;
  /** Attempt id that spent the item; absent while unspent. */
  spentBy?: string;
  spentAt?: string;
}

/** The single holdout ledger shared by every acceptance decision. */
export interface HoldoutLedger {
  schema: 1;
  entries: HoldoutEntry[];
}
