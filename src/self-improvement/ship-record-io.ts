/**
 * Ship record IO: reads a skill's files and the attempt ledger from disk,
 * builds the attempt for one `skill ship` run with buildShipAttempt
 * (ship-recorder.ts, pure) and appends it with appendAttempt
 * (attempt-io.ts). The only part of the ship recorder that touches the disk.
 *
 * New module, kept small; it adds no rule of its own. Recording every
 * attempt, rejected and failed ones included, is ASGM's Evolution Memory
 * (arXiv 2612.12732) and the Darwin Godel Machine's append-only archive
 * (arXiv 2505.22954); see ship-recorder.ts for the rules and their sources.
 *
 * recordShipAttempt never throws: a recording problem must not change the
 * outcome of the ship it records, so every error comes back as recorded
 * false with the reason.
 *
 * @module self-improvement/ship-record-io
 * @see arXiv 2612.12732, 2505.22954
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { appendAttempt, DEFAULT_ATTEMPTS_PATH, readAttempts } from './attempt-io.js';
import { buildShipAttempt, MISSING_SKILL_REASON_PREFIX, OUTSIDE_REPO_REASON_PREFIX } from './ship-recorder.js';
import type { ShipFile, ShipGateResult } from './ship-recorder.js';
import { OWN_TEST_FILE } from './types.js';
import type { OutcomeLabel, TamperLabel } from './types.js';

/** Proposer written when the caller names none: the ship CLI does not know who edited the skill. */
export const DEFAULT_SHIP_PROPOSER = 'unknown';

/**
 * The repository root for a start directory: the nearest directory, start
 * itself included, that holds a .git entry (a directory, or a file as in a
 * git worktree or submodule), the directory `git rev-parse --show-toplevel`
 * reports for an ordinary work tree. Null when no directory up to the
 * file-system root has one. The start is resolved to an absolute path first.
 * Done with the file system rather than by running git, so the ship CLI
 * starts no process to find where its ledger goes.
 *
 * stopAt, when given, bounds the walk: it is the last directory examined,
 * so nothing above it can decide the result (null when no directory from
 * start up to stopAt has a .git entry). A start that is not stopAt or below
 * it examines nothing and gives null.
 */
export function findRepoRoot(start: string, stopAt?: string): string | null {
  let dir = resolve(start);
  const stop = stopAt === undefined ? undefined : resolve(stopAt);
  if (stop !== undefined) {
    const rel = relative(stop, dir);
    if (rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) return null;
  }
  for (;;) {
    if (existsSync(join(dir, '.git'))) return dir;
    if (dir === stop) return null;
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

/** A path relative to repoRoot with forward slashes. */
function repoRelative(repoRoot: string, abs: string): string {
  return relative(repoRoot, abs).split(sep).join('/');
}

function isFile(p: string): boolean {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
}

/** Every .md file under dir, at any depth; symbolic links are not followed. */
function markdownUnder(dir: string): string[] {
  const out: string[] = [];
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...markdownUnder(p));
    else if (e.isFile() && e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

/**
 * The files of one skill that a ship run measures: SKILL.md, the routing
 * test triggering.test.md and every .md file under references/ (any depth).
 * Paths are repo-relative with forward slashes, sorted by ordinal order.
 * The optional files are skipped when missing; a missing SKILL.md throws.
 */
export function collectSkillFiles(skillDirAbs: string, repoRoot: string): ShipFile[] {
  const skillMd = join(skillDirAbs, 'SKILL.md');
  if (!isFile(skillMd)) throw new Error('SKILL.md not found in ' + skillDirAbs);
  const paths = [skillMd];
  const ownTest = join(skillDirAbs, OWN_TEST_FILE);
  if (isFile(ownTest)) paths.push(ownTest);
  paths.push(...markdownUnder(join(skillDirAbs, 'references')));
  const files = paths.map((abs) => ({ path: repoRelative(repoRoot, abs), content: readFileSync(abs, 'utf8') }));
  files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return files;
}

export interface RecordShipAttemptOptions {
  /** The repository root, taken as given (find it with findRepoRoot); the ledger and every recorded path are relative to it. */
  repoRoot: string;
  /** Skills directory, absolute or relative to repoRoot (e.g. '.claude/skills'). */
  skillsDir: string;
  skillName: string;
  gates: readonly ShipGateResult[];
  /** ISO 8601 time of the run. */
  now: string;
  /** Defaults to DEFAULT_SHIP_PROPOSER. */
  proposer?: string;
  /** Ledger file, absolute or relative to repoRoot; defaults to DEFAULT_ATTEMPTS_PATH. */
  ledgerPath?: string;
}

export interface RecordShipAttemptResult {
  recorded: boolean;
  id?: string;
  outcome?: OutcomeLabel;
  labels: TamperLabel[];
  reason: string;
}

/**
 * Record one real ship run: read the ledger, collect the skill's files,
 * build the attempt and append it when one results. A skill directory
 * outside repoRoot is not recorded (its paths would not be repo-relative);
 * the reason then starts with OUTSIDE_REPO_REASON_PREFIX. A skill directory
 * that does not exist (a mistyped name) is not recorded either; the reason
 * then starts with MISSING_SKILL_REASON_PREFIX.
 * Never throws; an error gives recorded false with the error as the reason.
 */
export function recordShipAttempt(opts: RecordShipAttemptOptions): RecordShipAttemptResult {
  try {
    const repoRoot = resolve(opts.repoRoot);
    const skillDirAbs = resolve(repoRoot, opts.skillsDir, opts.skillName);
    const skillDir = repoRelative(repoRoot, skillDirAbs);
    if (skillDir === '') {
      return { recorded: false, labels: [], reason: 'skill directory is the repository root ' + repoRoot };
    }
    if (skillDir === '..' || skillDir.startsWith('../') || isAbsolute(skillDir)) {
      return { recorded: false, labels: [], reason: OUTSIDE_REPO_REASON_PREFIX + 'skill directory ' + skillDirAbs + ' is not under ' + repoRoot };
    }
    if (!existsSync(skillDirAbs)) {
      return { recorded: false, labels: [], reason: MISSING_SKILL_REASON_PREFIX + skillDir };
    }
    const ledgerPath = resolve(repoRoot, opts.ledgerPath ?? DEFAULT_ATTEMPTS_PATH);
    const files = collectSkillFiles(skillDirAbs, repoRoot);
    const { records } = readAttempts(ledgerPath);
    const built = buildShipAttempt({
      skillName: opts.skillName,
      skillDir,
      files,
      gates: opts.gates,
      prior: records,
      now: opts.now,
      proposer: opts.proposer ?? DEFAULT_SHIP_PROPOSER,
    });
    if (built.record === null) return { recorded: false, labels: [], reason: built.reason };
    appendAttempt(ledgerPath, built.record);
    return {
      recorded: true,
      id: built.record.id,
      outcome: built.record.outcome,
      labels: [...(built.record.tamper ?? [])],
      reason: built.reason,
    };
  } catch (e) {
    return { recorded: false, labels: [], reason: e instanceof Error ? e.message : String(e) };
  }
}
