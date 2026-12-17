/**
 * Ship recorder: turns one real `skill ship` run (validate -> critique ->
 * test-triggering) into an AttemptRecord for the improvement ledger, so the
 * skill library keeps an append-only history of attempted changes and their
 * gate outcomes.
 *
 * New module. It extends the wave-1 self-improvement layer and writes no
 * logic of its own for identity, outcome labels, fingerprints or integrity
 * labels: attemptId, classifyOutcome and latestForTarget come from
 * attempt-ledger.ts, evaluatorFingerprint, labelChange and normalisePath from
 * integrity.ts. Nothing in src/ mapped a ship run to an attempt before; the
 * ship case in src/cli/commands/skill.ts printed per-gate verdicts and
 * forgot them. The file IO lives in ship-record-io.ts; this module is pure.
 *
 * Rules and their sources:
 * - Every real ship run is an attempt and is appended, rejected and failed
 *   ones included: ASGM's Evolution Memory, which appends every attempt
 *   with its outcome label (arXiv 2612.12732), and the Darwin Godel Machine
 *   archive that never removes an agent (arXiv 2505.22954).
 * - The parent is the newest earlier attempt of the same skill in the same
 *   directory (same kind, name and normalised target.path) that passed
 *   (BASELINE, IMPROVED, NEUTRAL or HELD); a rejected or failed attempt is
 *   never a parent, so a child is always recorded as a diff against the last
 *   version that passed (ASGM: a child is a diff against its parent, and a
 *   rejected child does not join the archive, arXiv 2612.12732). The
 *   directory is part of the key because one skill name can live in two
 *   places (the project-claude/skills source and the installed .claude/skills
 *   copy); each place keeps its own chain, so shipping one copy never becomes
 *   a change to the other. A record without a target.path is never a parent.
 * - Outcome: BASELINE (no parent), NEUTRAL (a parent and every gate
 *   passed), REJECTED (a gate returned non-zero) or FAILED (a gate threw),
 *   by classifyOutcome (arXiv 2612.12732 labels). The ship gates are exit
 *   codes, not scores, so scoreBefore, scoreAfter and delta stay undefined
 *   and IMPROVED / REGRESSED never come from this module; success is decided
 *   by the gates' exit codes, never by the proposer's report
 *   (arXiv 2611.38501, merge gate by exit codes).
 * - Verifier: validate, critique and the routing test run in a separate
 *   process and, for critique and routing, a separate model context, so the
 *   default verifier is 'skill-ship-gates', not the proposer
 *   (arXiv 2611.38501: the factory's own harness found 0 of 10 gate defects,
 *   an independent agent found 8). A verifier equal to the proposer is
 *   labelled self-judged by labelChange.
 * - Integrity labels by labelChange over the changed paths: own-test-edited
 *   when SKILL.md and triggering.test.md change together (arXiv 2505.22954,
 *   the node that removed the logging its detector read) and
 *   protected-path-touched when a changed file is a protected surface
 *   (arXiv 2612.12732 Table 4). A label is a report, not a block.
 *   own-test-edited is computed only against a passing parent: a first ship
 *   (no parent) lists every file as changed, but with nothing earlier to
 *   compare against, a routing test that arrives with its SKILL.md says
 *   nothing about the instrument changing, so a first ship carries no
 *   own-test-edited label.
 * - Content hash and per-file hashes are stored so a revert or a diff goes
 *   by hash rather than recall (Godel Agent restores from recall,
 *   arXiv 2410.04444; ASGM keeps each node as a snapshot, arXiv 2612.12732).
 *   contentHash is evaluatorFingerprint(files). fileHashes holds the plain
 *   sha256 hex of each file's UTF-8 content (what sha256sum prints for a
 *   UTF-8 file), computed with node:crypto: dream/finding-identity's sha()
 *   appends a NUL after each part, so it is not plain sha256, and
 *   source-ledger's hashContent sits in a module that imports node:fs.
 * - Re-running ship on unchanged content that passes again adds no attempt
 *   when the newest attempt at the same location (any outcome) is a passing
 *   one with the same content hash: the same bytes were measured and passed
 *   already, and that pass is still the latest word on them. When the newest
 *   attempt there is a rejected or failed one, a passing run is recorded even
 *   on the parent's content (a v2 edit rejected, then a revert to v1 that
 *   passes), so the ledger never ends on a rejection the skill has since
 *   passed.
 *
 * Pure: no file system, no network, no clock, no randomness.
 *
 * @module self-improvement/ship-recorder
 * @see arXiv 2612.12732, 2505.22954, 2611.38501, 2410.04444
 */

import { createHash } from 'node:crypto';
import { attemptId, classifyOutcome, latestForTarget } from './attempt-ledger.js';
import { evaluatorFingerprint, labelChange, normalisePath } from './integrity.js';
import type { AttemptRecord, ImprovementTarget, OutcomeLabel } from './types.js';

/** The three gates of `skill ship`, in the order they run. */
export type ShipGateName = 'validate' | 'critique' | 'test-triggering';

export const SHIP_GATE_NAMES: readonly ShipGateName[] = ['validate', 'critique', 'test-triggering'];

/** One gate that ran. A gate skipped by the short-circuit is absent, not listed as failed. */
export interface ShipGateResult {
  name: ShipGateName;
  /** True when the gate returned exit code 0. */
  ok: boolean;
  /** True when the gate's run function threw; such a gate is also not ok. */
  threw?: boolean;
}

/** One file of the skill, path repo-relative. */
export interface ShipFile {
  path: string;
  content: string;
}

export interface BuildShipAttemptInput {
  skillName: string;
  /** Repo-relative skill directory, e.g. '.claude/skills/x'. */
  skillDir: string;
  files: readonly ShipFile[];
  gates: readonly ShipGateResult[];
  /** Earlier attempts (the whole ledger is fine; other targets are ignored). */
  prior: readonly AttemptRecord[];
  /** ISO 8601 time of the run, supplied by the caller. */
  now: string;
  proposer: string;
  /** Defaults to SHIP_VERIFIER. */
  verifier?: string;
}

export interface BuildShipAttemptResult {
  /** The attempt to append, or null when nothing should be recorded. */
  record: AttemptRecord | null;
  reason: string;
}

/** Default verifier: the ship gates, run outside the proposer's context. */
export const SHIP_VERIFIER = 'skill-ship-gates';

/** Prefix of the reason given when a passing re-run on unchanged content is not recorded. */
export const UNCHANGED_REASON_PREFIX = 'unchanged since ';

/**
 * Prefix of the reason given when the skill directory is outside the
 * repository (a user-scope skill under ~/.claude/skills, say), or when the
 * command runs in no repository at all (no .git entry at or above cwd, as
 * when shipping from $HOME): its paths are not repo-relative, so no
 * repository's ledger records it. Like an unchanged re-run, this is a skip,
 * not a recording failure.
 */
export const OUTSIDE_REPO_REASON_PREFIX = 'outside the repository: ';

/**
 * Prefix of the reason given when the skill directory does not exist (a
 * mistyped skill name, whose validate gate has already failed): there is
 * nothing to record, so like an unchanged re-run this is a skip, not a
 * recording failure.
 */
export const MISSING_SKILL_REASON_PREFIX = 'skill directory not found: ';

/** Outcomes that make an attempt a parent: the version passed. */
const PASSED: ReadonlySet<OutcomeLabel> = new Set<OutcomeLabel>(['BASELINE', 'IMPROVED', 'NEUTRAL', 'HELD']);

/** Plain sha256 hex of a UTF-8 string. */
function sha256Hex(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

/**
 * sha256 hex of each file's content, keyed by normalised repo-relative path.
 * When a path appears twice, the later entry wins.
 */
export function shipFileHashes(files: readonly ShipFile[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of files) {
    const path = normalisePath(f.path);
    if (path === '') continue;
    Object.defineProperty(out, path, { value: sha256Hex(String(f.content ?? '')), enumerable: true, writable: true, configurable: true });
  }
  return out;
}

/**
 * The newest earlier attempt of the target that passed (BASELINE, IMPROVED,
 * NEUTRAL or HELD) and sits at the same location: same kind and name, and a
 * target.path equal to the target's after normalisePath on both sides. A
 * skill of the same name in another directory has its own chain, and a
 * record without a target.path (or a target without one) never matches. By createdAt as an
 * instant; among equal instants the later record wins (latestForTarget).
 * Undefined when there is none.
 */
export function shipParent(prior: readonly AttemptRecord[], target: Pick<ImprovementTarget, 'kind' | 'name' | 'path'>): AttemptRecord | undefined {
  const where = normalisePath(target.path ?? '');
  if (where === '') return undefined;
  return latestForTarget(
    prior.filter((r) => PASSED.has(r.outcome) && normalisePath(r.target.path ?? '') === where),
    target,
  );
}

/**
 * The newest earlier attempt of the target at the same location, whatever
 * its outcome: same kind and name, and a target.path equal to the target's
 * after normalisePath on both sides (the location rule of shipParent). By
 * createdAt as an instant; among equal instants the later record wins
 * (latestForTarget). Undefined when there is none.
 */
export function shipNewest(prior: readonly AttemptRecord[], target: Pick<ImprovementTarget, 'kind' | 'name' | 'path'>): AttemptRecord | undefined {
  const where = normalisePath(target.path ?? '');
  if (where === '') return undefined;
  return latestForTarget(prior.filter((r) => normalisePath(r.target.path ?? '') === where), target);
}

/**
 * Paths that changed against the parent's fileHashes: a path whose hash
 * differs, a path the parent did not have, and a path the parent had that is
 * gone now (a deleted file is a change too). Every current path when there
 * is no parent or the parent has no fileHashes. Sorted, no duplicates.
 */
export function shipChangedPaths(current: Readonly<Record<string, string>>, parent: AttemptRecord | undefined): string[] {
  const now = Object.keys(current);
  const before = parent?.fileHashes;
  if (before === undefined) return [...now].sort();
  const changed = new Set<string>();
  for (const p of now) {
    if (!Object.prototype.hasOwnProperty.call(before, p) || before[p] !== current[p]) changed.add(p);
  }
  for (const p of Object.keys(before)) {
    if (!Object.prototype.hasOwnProperty.call(current, p)) changed.add(p);
  }
  return [...changed].sort();
}

/**
 * Build the attempt for one `skill ship` run.
 *
 * Returns record null when no gate ran, and when every gate passed, the
 * newest earlier attempt at the same location (shipNewest, any outcome) is
 * the parent and the content hash equals the parent's (reason 'unchanged
 * since <parent id>'). A passing run after a rejected or failed attempt is
 * recorded, even on the parent's content.
 * Otherwise the record has: target { kind 'skill', name, path
 * '<skillDir>/SKILL.md' }; parentId the newest passing earlier attempt of
 * the skill at the same target.path (shipParent) or null; contentHash = evaluatorFingerprint(files); fileHashes;
 * changedPaths by shipChangedPaths; outcome by classifyOutcome (FAILED if a
 * gate threw, REJECTED if a gate was not ok, else BASELINE without a parent
 * and NEUTRAL with one); gate { decision 'reject' when REJECTED or FAILED,
 * else 'commit'; reasons one per gate that was not ok }; verifier (default
 * SHIP_VERIFIER); tamper = labelChange(...).labels (an empty array means
 * the labels were computed and none applied); no scores and no diagnosis;
 * id = attemptId of the rest.
 */
export function buildShipAttempt(input: BuildShipAttemptInput): BuildShipAttemptResult {
  const gates = input.gates ?? [];
  if (gates.length === 0) return { record: null, reason: 'no gate ran' };

  const skillDir = normalisePath(input.skillDir);
  const target: ImprovementTarget = {
    kind: 'skill',
    name: input.skillName,
    path: normalisePath(skillDir === '' ? 'SKILL.md' : skillDir + '/SKILL.md'),
  };

  const files = input.files ?? [];
  const fileHashes = shipFileHashes(files);
  const contentHash = evaluatorFingerprint(files);
  const parent = shipParent(input.prior ?? [], target);
  const newest = shipNewest(input.prior ?? [], target);

  const failedGates = gates.filter((g) => !g.ok || g.threw === true);
  const failed = gates.some((g) => g.threw === true);
  const rejected = failedGates.length > 0;

  // The skip compares against the newest attempt of any outcome: only when it is
  // the passing parent itself does an unchanged pass add nothing.
  if (!rejected && parent !== undefined && newest === parent && parent.contentHash === contentHash) {
    return { record: null, reason: UNCHANGED_REASON_PREFIX + parent.id };
  }

  const changedPaths = shipChangedPaths(fileHashes, parent);
  const outcome = classifyOutcome({ hasParent: parent !== undefined, failed, rejected });
  const verifier = input.verifier ?? SHIP_VERIFIER;
  // own-test-edited compares against a passing parent; a first ship has none, so every file is new and the label would say nothing.
  const tamper = labelChange({ changedPaths, targetPath: parent !== undefined ? target.path : undefined, proposer: input.proposer, verifier }).labels;

  const rest: Omit<AttemptRecord, 'id'> = {
    schema: 1,
    target,
    parentId: parent?.id ?? null,
    createdAt: input.now,
    proposer: input.proposer,
    verifier,
    changedPaths,
    contentHash,
    fileHashes,
    outcome,
    gate: {
      decision: failed || rejected ? 'reject' : 'commit',
      reasons: failedGates.map((g) => (g.threw === true ? g.name + ' threw' : g.name + ' failed')),
    },
    tamper,
  };
  const record: AttemptRecord = { id: attemptId(rest), ...rest };
  const reason = parent === undefined ? 'no earlier passing attempt of this skill' : 'parent ' + parent.id;
  return { record, reason };
}
