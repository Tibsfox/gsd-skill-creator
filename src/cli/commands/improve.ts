/**
 * improve CLI command: read-only views of the self-improvement attempt ledger
 * and of the integrity boundary.
 *
 *   improve log [--target <name>] [--kind <kind>] [--limit <n>] [--json]
 *   improve parents <name> [--kind skill] [--k 3] [--json]
 *   improve calibration [--target <name>] [--kind <kind>] [--json]
 *   improve check [--base <ref>] [--paths a,b,...] [--target <path>] [--json]
 *   (all take --ledger <path>; check does not read the ledger)
 *
 * The default ledger is DEFAULT_ATTEMPTS_PATH under the repository root (the
 * nearest directory at or above cwd with a .git entry, findRepoRoot), the
 * place skill ship writes it, so improve finds it from any subdirectory;
 * outside a repository it is resolved against cwd. An explicit --ledger is
 * resolved against cwd.
 *
 * What it is: the command-line front door to the wave-1 self-improvement
 * modules. It is new because nothing in src/cli read the attempt ledger; it
 * extends, and only calls, src/self-improvement/attempt-io.ts (readAttempts,
 * DEFAULT_ATTEMPTS_PATH), ship-record-io.ts (findRepoRoot), attempt-ledger.ts
 * (outcomeCounts, predictionCalibration), archive.ts (steppingStones) and
 * integrity.ts (protectedHits, labelChange). No ledger, weight, calibration
 * or glob logic is written here. Argument and --json conventions follow
 * src/cli/commands/flywheel.ts; git runs in argv form through the process
 * chokepoint (ensureProcessAllowed) as in src/cli/commands/retro.ts and
 * src/dream/repo-facts.ts.
 *
 * Rules and their sources:
 * - log lists every attempt, rejected and failed ones included, with its
 *   outcome label and integrity labels: ASGM's Evolution Memory, to which
 *   every attempt is appended (arXiv 2612.12732), and the Darwin Godel
 *   Machine archive that never removes an agent (arXiv 2505.22954).
 * - parents ranks archived variants by the DGM parent weight
 *   sigmoid(10*(a-0.5))/(1+children), perfect scores excluded
 *   (arXiv 2505.22954), through archive.steppingStones. With fewer than two
 *   scored variants there is nothing to choose between, and the command says
 *   so.
 * - calibration compares recorded expected deltas with measured deltas
 *   through attempt-ledger.predictionCalibration (arXiv 2610.14662,
 *   2611.18856, 2604.25850, 2612.12732; see that module's header).
 * - check applies the protected/evolvable boundary to a diff
 *   (arXiv 2612.12732: "a mutation that touches any protected path is
 *   rejected before it is ever scored") and the own-test rule from the DGM
 *   objective-hacking case (arXiv 2505.22954). It reports and never blocks:
 *   exit code 0 on every path, enforcement is an operator decision. The
 *   self-judged label (arXiv 2611.38501) is left out of check, because a
 *   working-tree diff has no proposer or verifier and labelChange would give
 *   it on every run.
 *
 * Output: report text and --json documents go to stdout through console.log
 * (one JSON document per --json run, usage errors and the usage text
 * included); @clack/prompts is not used, because its output is not
 * capturable and pollutes --json.
 *
 * Kill switch: feature_flags.improve_cli_disabled (read once, in
 * improveCommand, from the settings files under the same root as the
 * default ledger; a missing key reads false, so the command runs).
 *
 * @module cli/commands/improve
 * @see arXiv 2612.12732, 2505.22954, 2610.14662, 2611.18856, 2604.25850, 2611.38501
 */

import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import {
  ensureProcessAllowed,
  NULL_PROCESS_AUDIT_SINK,
  ProcessContextDenied,
  type ProcessContext,
} from '../../security/process-context.js';
import { DEDICATED_SETTINGS_PATH, HARNESS_SETTINGS_PATH, readBooleanFlag } from '../../settings/read-settings.js';
import { DEFAULT_ATTEMPTS_PATH, readAttempts } from '../../self-improvement/attempt-io.js';
import { findRepoRoot as defaultFindRepoRoot } from '../../self-improvement/ship-record-io.js';
import { outcomeCounts, predictionCalibration } from '../../self-improvement/attempt-ledger.js';
import { steppingStones } from '../../self-improvement/archive.js';
import { labelChange, protectedHits } from '../../self-improvement/integrity.js';
import {
  OUTCOME_LABELS,
  TARGET_KINDS,
  type AttemptRecord,
  type OutcomeLabel,
  type TargetKind,
} from '../../self-improvement/types.js';

/** Feature flag that turns the command off when set to true. */
export const IMPROVE_KILL_SWITCH = 'improve_cli_disabled';

/** Printed when the ledger has no lines at all (missing or empty file). */
export const NO_ATTEMPTS_MESSAGE = 'No attempts recorded yet';

/** Default number of stepping stones shown by improve parents. */
export const DEFAULT_PARENTS_K = 3;

const SOURCE = 'cli/commands/improve';

// ─── Argument parsing (pure, tested) ─────────────────────────────────────────

export interface ParsedImproveArgs {
  subcommand: string | undefined;
  /** Second positional: the target name for parents. */
  name?: string;
  /** log/calibration: target name filter. check: the target's main file. */
  target?: string;
  kind?: string;
  limit?: string;
  k?: string;
  base?: string;
  paths?: string;
  ledger?: string;
  json: boolean;
  help: boolean;
  /** The first value flag given without a value (`--limit --json`, or a trailing `--limit`). */
  missingValue?: string;
}

/**
 * Parse the argument slice after `improve`. Value flags take `--flag v` and
 * `--flag=v`. In the spaced form the next token is the value only when it
 * does not start with '-': `--limit --json` gives --limit no value (recorded
 * in missingValue) and still reads --json.
 */
export function parseImproveArgs(args: readonly string[]): ParsedImproveArgs {
  const out: ParsedImproveArgs = { subcommand: undefined, json: false, help: false };
  const positional: string[] = [];
  const valueFlags = new Map<string, keyof ParsedImproveArgs>([
    ['--target', 'target'],
    ['--kind', 'kind'],
    ['--limit', 'limit'],
    ['--k', 'k'],
    ['--base', 'base'],
    ['--paths', 'paths'],
    ['--ledger', 'ledger'],
  ]);
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (a === '--help' || a === '-h') { out.help = true; continue; }
    if (a === '--json') { out.json = true; continue; }
    const eq = a.indexOf('=');
    const flag = a.startsWith('--') && eq > 0 ? a.slice(0, eq) : a;
    const key = valueFlags.get(flag);
    if (key !== undefined) {
      if (flag !== a) {
        (out as unknown as Record<string, unknown>)[key] = a.slice(eq + 1);
        continue;
      }
      const next = args[i + 1];
      if (next === undefined || next.startsWith('-')) {
        if (out.missingValue === undefined) out.missingValue = flag;
        continue;
      }
      (out as unknown as Record<string, unknown>)[key] = next;
      i++;
      continue;
    }
    if (!a.startsWith('-')) positional.push(a);
  }
  out.subcommand = positional[0];
  if (positional[1] !== undefined) out.name = positional[1];
  return out;
}

// ─── Dependencies (injectable for tests) ─────────────────────────────────────

export interface ImproveDeps {
  /** Working directory; --ledger and git resolve against it. Default process.cwd(). */
  cwd?: string;
  /**
   * Finds the repository root for cwd (the default ledger and the kill switch
   * are read under it; null means no repository, and cwd is used). Default
   * findRepoRoot from self-improvement/ship-record-io, the one skill ship uses.
   */
  findRepoRoot?: (start: string) => string | null;
  /** Process chokepoint for git. Default: allow only 'git', no audit sink. */
  processContext?: ProcessContext;
  /** Runs git with argv in cwd and returns stdout; throws on a non-zero exit. Default execFileSync. */
  execGit?: (argv: readonly string[], cwd: string) => string;
  /** The kill switch value; default reads feature_flags.improve_cli_disabled. */
  disabled?: boolean;
}

const defaultExecGit = (argv: readonly string[], cwd: string): string =>
  execFileSync('git', [...argv], { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

// ─── Small helpers ───────────────────────────────────────────────────────────

function emit(line: string): void {
  console.log(line);
}

function emitJson(value: unknown): void {
  console.log(JSON.stringify(value, null, 2));
}

/** Four decimals without trailing zeros; 'n/a' for a non-finite number. */
function fmt(x: number): string {
  return Number.isFinite(x) ? String(Number(x.toFixed(4))) : 'n/a';
}

function finiteOrNull(x: number): number | null {
  return Number.isFinite(x) ? x : null;
}

function plural(n: number, one: string, many: string): string {
  return String(n) + ' ' + (n === 1 ? one : many);
}

function errorText(e: unknown): string {
  const stderr = (e as { stderr?: unknown } | null)?.stderr;
  const s = typeof stderr === 'string' && stderr.trim() !== '' ? stderr : e instanceof Error ? e.message : String(e);
  return s.trim().split('\n')[0] ?? '';
}

function isTargetKind(s: string): s is TargetKind {
  return (TARGET_KINDS as readonly string[]).includes(s);
}

/** A positive integer from a flag value, or an error message. */
function positiveInt(value: string | undefined, flag: string, fallback: number | undefined): { ok: true; value: number | undefined } | { ok: false; error: string } {
  if (value === undefined) return { ok: true, value: fallback };
  if (!/^\d+$/.test(value.trim()) || Number(value) < 1) return { ok: false, error: flag + ' must be a positive integer, got ' + JSON.stringify(value) };
  return { ok: true, value: Number(value) };
}

function usageError(message: string, json: boolean): number {
  if (json) emitJson({ error: message });
  else console.error('improve: ' + message);
  return 1;
}

function nonZeroCounts(counts: Record<OutcomeLabel, number>): string {
  const parts = OUTCOME_LABELS.filter((l) => counts[l] > 0).map((l) => l + ' ' + String(counts[l]));
  return parts.length > 0 ? parts.join(', ') : 'none';
}

function printParseErrors(errors: readonly { line: number; error: string }[]): void {
  if (errors.length === 0) return;
  emit(plural(errors.length, 'ledger line', 'ledger lines') + ' could not be parsed:');
  for (const e of errors) emit('  line ' + String(e.line) + ': ' + e.error);
}

type Ledger = { path: string; records: AttemptRecord[]; errors: { line: number; error: string }[] };

/**
 * Where improve reads from: cwd (for --ledger and git) and base, the
 * repository root, or cwd when no repository holds it (for the default
 * ledger and the settings files).
 */
type Dirs = { cwd: string; base: string };

/**
 * Read the ledger: --ledger against cwd, else DEFAULT_ATTEMPTS_PATH under the
 * repository root. A missing file is an empty ledger (attempt-io). Other
 * read errors are returned.
 */
function loadLedger(parsed: ParsedImproveArgs, dirs: Dirs): { ok: true; ledger: Ledger } | { ok: false; path: string; error: string } {
  const path = parsed.ledger !== undefined && parsed.ledger !== ''
    ? resolve(dirs.cwd, parsed.ledger)
    : resolve(dirs.base, DEFAULT_ATTEMPTS_PATH);
  try {
    const { records, errors } = readAttempts(path);
    return { ok: true, ledger: { path, records, errors } };
  } catch (e) {
    return { ok: false, path, error: errorText(e) };
  }
}

function ledgerReadFailure(path: string, error: string, json: boolean): number {
  const message = 'could not read the ledger at ' + path + ': ' + error;
  if (json) emitJson({ ledger: path, error: message });
  else console.error('improve: ' + message);
  return 1;
}

/** Records matching the optional name and kind filters, in file order. */
function filterRecords(records: readonly AttemptRecord[], name: string | undefined, kind: TargetKind | undefined): AttemptRecord[] {
  return records.filter((r) => (name === undefined || r.target.name === name) && (kind === undefined || r.target.kind === kind));
}

/** Newest first by createdAt as an instant; among equal instants the later line comes first. */
function newestFirst(records: readonly AttemptRecord[]): AttemptRecord[] {
  return records
    .map((r, i) => ({ r, i, t: Date.parse(r.createdAt) }))
    .sort((a, b) => (b.t - a.t) || (b.i - a.i))
    .map((x) => x.r);
}

function parseKind(value: string | undefined, fallback: TargetKind | undefined): { ok: true; kind: TargetKind | undefined } | { ok: false; error: string } {
  if (value === undefined) return { ok: true, kind: fallback };
  if (!isTargetKind(value)) return { ok: false, error: '--kind must be one of ' + TARGET_KINDS.join(', ') + ', got ' + JSON.stringify(value) };
  return { ok: true, kind: value };
}

// ─── log ─────────────────────────────────────────────────────────────────────

/** One log line: createdAt, outcome, kind/name, changed path count, integrity labels. */
export function formatAttemptLine(r: AttemptRecord): string {
  const n = r.changedPaths.length;
  const labels = r.tamper !== undefined && r.tamper.length > 0 ? r.tamper.join(',') : '-';
  return [r.createdAt, r.outcome.padEnd(8), r.target.kind + '/' + r.target.name, plural(n, 'path', 'paths'), labels].join('  ');
}

function handleLog(parsed: ParsedImproveArgs, dirs: Dirs): number {
  const kind = parseKind(parsed.kind, undefined);
  if (!kind.ok) return usageError(kind.error, parsed.json);
  const limit = positiveInt(parsed.limit, '--limit', undefined);
  if (!limit.ok) return usageError(limit.error, parsed.json);

  const loaded = loadLedger(parsed, dirs);
  if (!loaded.ok) return ledgerReadFailure(loaded.path, loaded.error, parsed.json);
  const { path, records, errors } = loaded.ledger;

  const matching = filterRecords(records, parsed.target, kind.kind);
  const counts = outcomeCounts(matching);
  const ordered = newestFirst(matching);
  const shown = limit.value === undefined ? ordered : ordered.slice(0, limit.value);
  const empty = records.length === 0 && errors.length === 0;

  if (parsed.json) {
    emitJson({
      ledger: path,
      ...(empty ? { message: NO_ATTEMPTS_MESSAGE } : {}),
      total: matching.length,
      shown: shown.length,
      attempts: shown,
      counts,
      errors,
    });
    return 0;
  }
  if (empty) {
    emit(NO_ATTEMPTS_MESSAGE + ' (' + path + ').');
    return 0;
  }
  if (matching.length === 0) {
    emit(records.length === 0 ? 'No valid attempts in ' + path + '.' : 'No attempts match the filter.');
  } else {
    for (const r of shown) emit(formatAttemptLine(r));
  }
  emit('');
  const showing = shown.length < matching.length ? ' (showing ' + String(shown.length) + ' of ' + String(matching.length) + ')' : '';
  emit('Outcomes: ' + nonZeroCounts(counts) + showing);
  printParseErrors(errors);
  return 0;
}

// ─── parents ─────────────────────────────────────────────────────────────────

function handleParents(parsed: ParsedImproveArgs, dirs: Dirs): number {
  const name = parsed.name;
  if (name === undefined || name.trim() === '') return usageError('parents needs a target name: improve parents <name> [--kind skill] [--k 3]', parsed.json);
  const kind = parseKind(parsed.kind, 'skill');
  if (!kind.ok) return usageError(kind.error, parsed.json);
  const k = positiveInt(parsed.k, '--k', DEFAULT_PARENTS_K);
  if (!k.ok) return usageError(k.error, parsed.json);

  const loaded = loadLedger(parsed, dirs);
  if (!loaded.ok) return ledgerReadFailure(loaded.path, loaded.error, parsed.json);
  const { path, records, errors } = loaded.ledger;
  const target = { kind: kind.kind as TargetKind, name };
  const label = target.kind + '/' + target.name;

  if (records.length === 0 && errors.length === 0) {
    if (parsed.json) emitJson({ ledger: path, message: NO_ATTEMPTS_MESSAGE, target, k: k.value, scoredVariants: 0, enoughToChoose: false, stones: [], errors });
    else emit(NO_ATTEMPTS_MESSAGE + ' (' + path + ').');
    return 0;
  }

  // Every scored archived variant has a positive weight when perfect scores
  // are not excluded, so this call counts them with steppingStones' own node
  // rule instead of restating it here.
  const scoredVariants = steppingStones(records, target, records.length, { excludePerfect: false }).length;
  const eligible = steppingStones(records, target, records.length).length;
  const stones = steppingStones(records, target, k.value as number);
  const perfectExcluded = scoredVariants - eligible;
  const enoughToChoose = scoredVariants >= 2;
  const message = scoredVariants === 0
    ? 'No scored variants of ' + label + ' yet; parent selection needs at least two to choose between.'
    : scoredVariants === 1
      ? 'Only 1 scored variant of ' + label + ' exists; parent selection needs at least two to choose between.'
      : undefined;

  if (parsed.json) {
    emitJson({ ledger: path, target, k: k.value, scoredVariants, perfectExcluded, enoughToChoose, ...(message !== undefined ? { message } : {}), stones, errors });
    return 0;
  }
  if (message !== undefined) emit(message);
  if (stones.length > 0) {
    emit('Stepping stones for ' + label + ' (top ' + String(k.value) + ' by DGM parent weight, arXiv 2505.22954):');
    stones.forEach((s, i) => {
      emit('  ' + String(i + 1) + '. ' + s.id + '  weight ' + fmt(s.weight) + '  score ' + fmt(s.score) + '  children ' + String(s.children));
    });
  }
  if (perfectExcluded > 0) {
    emit(plural(perfectExcluded, 'variant has', 'variants have') + ' a perfect score and ' + (perfectExcluded === 1 ? 'is' : 'are') + ' not eligible as a parent (DGM eligible set: score < 1).');
  }
  if (errors.length > 0) emit(plural(errors.length, 'ledger line', 'ledger lines') + ' could not be parsed; run improve log for the details.');
  return 0;
}

// ─── calibration ─────────────────────────────────────────────────────────────

function handleCalibration(parsed: ParsedImproveArgs, dirs: Dirs): number {
  const kind = parseKind(parsed.kind, undefined);
  if (!kind.ok) return usageError(kind.error, parsed.json);
  const loaded = loadLedger(parsed, dirs);
  if (!loaded.ok) return ledgerReadFailure(loaded.path, loaded.error, parsed.json);
  const { path, records, errors } = loaded.ledger;
  const empty = records.length === 0 && errors.length === 0;
  const c = predictionCalibration(filterRecords(records, parsed.target, kind.kind));

  if (parsed.json) {
    emitJson({
      ledger: path,
      ...(empty ? { message: NO_ATTEMPTS_MESSAGE } : {}),
      n: c.n,
      // NaN (n = 0) is written as null on purpose: JSON has no NaN.
      meanAbsError: finiteOrNull(c.meanAbsError),
      meanSignedError: finiteOrNull(c.meanSignedError),
      signAgreement: finiteOrNull(c.signAgreement),
      errors,
    });
    return 0;
  }
  if (empty) {
    emit(NO_ATTEMPTS_MESSAGE + ' (' + path + ').');
    return 0;
  }
  if (c.n === 0) {
    emit('No attempts carry both a recorded prediction and a measured delta yet.');
  } else {
    emit('Prediction calibration over ' + plural(c.n, 'attempt', 'attempts') + ' with a recorded prediction and a measured delta:');
    emit('  mean absolute error  ' + fmt(c.meanAbsError));
    emit('  mean signed error    ' + fmt(c.meanSignedError) + '  (expected - actual; positive means over-optimistic)');
    emit('  sign agreement       ' + (c.signAgreement * 100).toFixed(1) + '%');
  }
  if (errors.length > 0) emit(plural(errors.length, 'ledger line', 'ledger lines') + ' could not be parsed; run improve log for the details.');
  return 0;
}

// ─── check ───────────────────────────────────────────────────────────────────

/** Split a --paths value on commas; entries are trimmed and blank ones dropped. */
export function splitPathsFlag(value: string): string[] {
  return value.split(',').map((s) => s.trim()).filter((s) => s !== '');
}

function zsplit(out: string): string[] {
  return out.split('\0').map((s) => s.replace(/\r?\n$/, '')).filter((s) => s !== '');
}

/**
 * Changed paths from git, relative to the repository root: git diff
 * --name-only <base> (working tree against base, renames split into both
 * paths) plus untracked files that are not ignored. Both commands run from
 * the top level, so the two lists share one frame. A security denial from
 * the process chokepoint propagates; any other git failure is returned.
 */
function gitChangedPaths(
  base: string,
  cwd: string,
  run: (argv: readonly string[], cwd: string) => string,
): { ok: true; paths: string[]; root: string } | { ok: false; error: string } {
  const step = (argv: string[], dir: string): { ok: true; out: string } | { ok: false; error: string } => {
    try {
      return { ok: true, out: run(argv, dir) };
    } catch (e) {
      if (e instanceof ProcessContextDenied) throw e;
      return { ok: false, error: errorText(e) };
    }
  };
  const top = step(['rev-parse', '--show-toplevel'], cwd);
  if (!top.ok) return { ok: false, error: 'not inside a git work tree: ' + top.error };
  const root = top.out.trim();
  const verify = step(['rev-parse', '--verify', '--quiet', '--end-of-options', base + '^{commit}'], root);
  if (!verify.ok) return { ok: false, error: '--base is not a valid commit: ' + base };
  const diff = step(['diff', '--name-only', '--no-renames', '-z', '--end-of-options', base, '--'], root);
  if (!diff.ok) return { ok: false, error: 'git diff failed: ' + diff.error };
  const untracked = step(['ls-files', '--others', '--exclude-standard', '-z'], root);
  if (!untracked.ok) return { ok: false, error: 'git ls-files failed: ' + untracked.error };
  const paths = [...new Set([...zsplit(diff.out), ...zsplit(untracked.out)])];
  return { ok: true, paths, root };
}

function handleCheck(parsed: ParsedImproveArgs, cwd: string, deps: ImproveDeps): number {
  if (parsed.missingValue !== undefined) {
    // Reported, not run: `--paths --json` must not look like a clean check of no paths.
    const error = parsed.missingValue + ' needs a value';
    if (parsed.json) emitJson({ checked: false, error, changedPaths: [], protectedHits: [], labels: [], details: [] });
    else {
      emit('improve check: ' + error + '.');
      emit('No check was made.');
    }
    return 0;
  }
  const ctx = deps.processContext ?? { allowList: ['git'], audit: NULL_PROCESS_AUDIT_SINK };
  const exec = deps.execGit ?? defaultExecGit;
  const runGit = (argv: readonly string[], dir: string): string => {
    ensureProcessAllowed(ctx, SOURCE, 'exec-file-sync', 'git', argv, 'cwd=' + dir);
    return exec(argv, dir);
  };

  const base = parsed.base !== undefined && parsed.base.trim() !== '' ? parsed.base.trim() : 'HEAD';
  let changedPaths: string[];
  let from: string;
  if (parsed.paths !== undefined) {
    changedPaths = splitPathsFlag(parsed.paths);
    from = '--paths';
  } else {
    const g = gitChangedPaths(base, cwd, runGit);
    from = 'git diff ' + base + ' plus untracked files';
    if (!g.ok) {
      // Reported, not hidden: a failed read must not look like a clean check.
      if (parsed.json) emitJson({ source: 'git', base, checked: false, gitError: g.error, changedPaths: [], protectedHits: [], labels: [], details: [] });
      else {
        emit('Could not read changed paths from git: ' + g.error);
        emit('No check was made. Pass --paths a,b,... to check a list of paths.');
      }
      return 0;
    }
    changedPaths = g.paths;
  }

  const hits = protectedHits(changedPaths);
  const labelled = labelChange({ changedPaths, ...(parsed.target !== undefined && parsed.target !== '' ? { targetPath: parsed.target } : {}) });
  const labels: string[] = [];
  const details: string[] = [];
  labelled.labels.forEach((l, i) => {
    if (l === 'self-judged') return; // no proposer or verifier exists for a working-tree diff
    labels.push(l);
    details.push(labelled.details[i]!);
  });

  if (parsed.json) {
    emitJson({
      source: parsed.paths !== undefined ? 'paths' : 'git',
      checked: true,
      ...(parsed.paths === undefined ? { base } : {}),
      ...(parsed.target !== undefined && parsed.target !== '' ? { targetPath: parsed.target } : {}),
      changedPaths,
      protectedHits: hits.map((h) => ({ path: h.path, pattern: h.surface.pattern, reason: h.surface.reason, source: h.surface.source })),
      labels,
      details,
    });
    return 0;
  }
  emit('improve check: ' + plural(changedPaths.length, 'changed path', 'changed paths') + ' (' + from + ')');
  if (hits.length === 0) emit('No protected surfaces touched.');
  else {
    emit('Protected surfaces touched (' + String(hits.length) + '):');
    for (const h of hits) emit('  ' + h.path + '  ' + h.surface.pattern + '  ' + h.surface.reason + ' [' + h.surface.source + ']');
  }
  if (labels.length === 0) emit('No integrity labels.');
  else {
    emit('Integrity labels:');
    labels.forEach((l, i) => emit('  ' + l + ': ' + details[i]!));
  }
  emit('This is a report; nothing was blocked. Enforcement is an operator decision.');
  return 0;
}

// ─── Help ────────────────────────────────────────────────────────────────────

export function improveUsage(): string {
  return [
    'Usage: skill-creator improve <log|parents|calibration|check> [options]',
    '',
    'Read-only views of the self-improvement attempt ledger and the integrity boundary.',
    'Nothing here writes the ledger or blocks a change.',
    '',
    'Subcommands:',
    '  improve log [--target <name>] [--kind <kind>] [--limit <n>] [--json]',
    '      Attempts newest first: createdAt, outcome, kind/name, changed path count, integrity labels;',
    '      footer with outcome counts and ledger lines that could not be parsed.',
    '  improve parents <name> [--kind skill] [--k 3] [--json]',
    '      Stepping stones: the top k archived variants by DGM parent weight (arXiv 2505.22954).',
    '  improve calibration [--target <name>] [--kind <kind>] [--json]',
    '      How recorded expected deltas matched measured deltas.',
    '  improve check [--base <ref>] [--paths a,b,...] [--target <path>] [--json]',
    '      Protected surfaces and integrity labels for a change (arXiv 2612.12732). Paths come from',
    '      --paths, or from git diff --name-only <base> (default HEAD) plus untracked files.',
    '      --target names the artifact main file for the own-test check. Always exits 0.',
    '',
    'Options:',
    '  --ledger <path>   Attempt ledger, resolved against cwd (default: ' + DEFAULT_ATTEMPTS_PATH + ' under the',
    '                    repository root, the nearest directory at or above cwd with a .git entry)',
    '  --kind <kind>     One of ' + TARGET_KINDS.join(', '),
    '  --json            One JSON document on stdout (errors and this help included)',
    '  --help, -h        Show this help',
    '',
    'Kill switch: set feature_flags.' + IMPROVE_KILL_SWITCH + ' to true to turn the command off.',
  ].join('\n');
}

// ─── Entry point ─────────────────────────────────────────────────────────────

/**
 * improve CLI entry point.
 *
 * @param args - argument slice after `improve`
 * @param deps - injectable cwd, repository-root finder, process context, git runner and kill switch
 * @returns exit code: 0 for every report (check always), 1 for a usage error
 *   or a ledger that exists but cannot be read
 */
export async function improveCommand(args: readonly string[], deps: ImproveDeps = {}): Promise<number> {
  const parsed = parseImproveArgs(args);
  if (parsed.subcommand === undefined || parsed.subcommand === 'help' || parsed.help) {
    if (parsed.json) emitJson({ usage: improveUsage() });
    else emit(improveUsage());
    return 0;
  }
  const known = ['log', 'parents', 'calibration', 'check'];
  if (!known.includes(parsed.subcommand)) {
    const message = 'unknown subcommand ' + JSON.stringify(parsed.subcommand);
    // Under --json stdout carries one JSON document and nothing else.
    if (parsed.json) return usageError(message, true);
    console.error('improve: ' + message);
    emit(improveUsage());
    return 1;
  }
  const cwd = deps.cwd ?? process.cwd();
  const base = (deps.findRepoRoot ?? defaultFindRepoRoot)(cwd) ?? cwd;
  const disabled = deps.disabled ?? readBooleanFlag(
    ['feature_flags', IMPROVE_KILL_SWITCH],
    [join(base, DEDICATED_SETTINGS_PATH), join(base, HARNESS_SETTINGS_PATH)],
  );
  if (disabled) {
    if (parsed.json) emitJson({ disabled: true, flag: 'feature_flags.' + IMPROVE_KILL_SWITCH });
    else emit('improve is turned off by feature_flags.' + IMPROVE_KILL_SWITCH + '.');
    return 0;
  }
  // A value flag with no value: a usage error for the ledger views; check
  // reports it as no check made (handleCheck), because check exits 0 on every path.
  if (parsed.missingValue !== undefined && parsed.subcommand !== 'check') {
    return usageError(parsed.missingValue + ' needs a value', parsed.json);
  }
  const dirs: Dirs = { cwd, base };
  switch (parsed.subcommand) {
    case 'log':
      return handleLog(parsed, dirs);
    case 'parents':
      return handleParents(parsed, dirs);
    case 'calibration':
      return handleCalibration(parsed, dirs);
    default:
      return handleCheck(parsed, cwd, deps);
  }
}
