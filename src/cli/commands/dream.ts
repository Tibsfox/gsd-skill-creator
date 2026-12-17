/**
 * Dream CLI command.
 *
 *   dream [run] [--full] [--memory-dir <d>] [--sessions-dir <d>] [--out <d>] [--dry-run] [--json]
 *   dream render [--memory-dir <d>] [--sessions-dir <d>] [--out <d>]
 *   dream digest [--limit n] [--json]
 *   dream eval [--json]
 *   dream history [--json]
 *   dream rescrub [--memory-dir <d>] [--out <d>]
 *   dream decide <idea-id> accept|dismiss|done [--note "..."]
 *   dream judge [--json]
 *   dream judge <finding-id> real|stale|false-positive|fp|mixed [--note "..."] [--expires-days <n>]
 *   dream judge --migrate    re-key finding/v2 verdicts under identity v3 (finding-identity.ts)
 *   dream agenda [--new] [--limit n] [--json]
 *   dream agenda <item> done --artifact <path> | skip --note "why" | open
 *
 * At most one subcommand. --full applies to a run only; --dry-run to a run
 * and to the read-only digest, eval, history and the judge listing. render
 * and rescrub always write, so they refuse --dry-run instead of ignoring it;
 * so do decide, agenda and judge with a finding id.
 *
 * Runs one offline, advisory dream session over the file-based memory
 * directory and the session streams, saves the record under <out>/data and
 * regenerates the static dream wiki (default .planning/dream-wiki). Never
 * writes to the memory directory.
 *
 * @module cli/commands/dream
 */

import { appendFileSync, constants as fsConstants, copyFileSync, existsSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, isAbsolute, join, relative, resolve, sep } from 'node:path';
import pc from 'picocolors';
import { defaultMemoryDir, gatherCommits, gatherDecisions, gatherMemory, gatherNotes, gatherRecords, gatherSessions } from '../../dream/gather.js';
import { evaluateDreams, formatEvalMarkdown } from '../../dream/eval.js';
import { applyDecisions, DECIDE_ACTIONS, withDecision, type IdeaDecisions } from '../../dream/ideation.js';
import { externalProbeReport, rescrubData, runDream, withheldIdsOf, writeWiki, type ExternalProbeInputs, type RunDreamOptions } from '../../dream/run.js';
import { isStubRecord, type DreamFinding, type DreamSessionRecord } from '../../dream/types.js';
import { extractSessionFacts } from '../../dream/session-facts.js';
import { traceSlugFor } from '../../dream/run.js';
import { formatProbeMarkdown } from '../../dream/probes.js';
import { formatHistoryMarkdown, ideaLineage } from '../../dream/lineage.js';
import { scrubDecisionsWithheld } from '../../dream/privacy.js';
import { dreamDigest, formatDigest } from '../../dream/digest.js';
import { agendaCoverage, buildAgenda, formatAgenda, isoDay, markAgendaItem } from '../../dream/agenda.js';
import { readAgendas, writeAgenda } from '../../dream/run.js';
import { carryVerdicts, FINDING_VERDICTS, judgeFinding, locateFinding, migrateVerdicts, parseVerdicts, unjudgedFindings, verdictLogLine, type FindingVerdict, type FindingVerdicts, type UnitDelta, type VerdictEntry } from '../../dream/verdicts.js';

/** File name of the finding-verdict ledger under the wiki directory (dream/verdicts.ts). */
export const VERDICTS_FILE = 'findings-decisions.json';
/** Append-only history of every verdict recorded with dream judge (one JSON object per line). */
export const VERDICT_LOG_FILE = 'findings-verdict-log.jsonl';

/**
 * Nothing to report on yet. With --json stdout carries the empty value of the
 * report (so a consumer can parse it) and the hint goes to stderr.
 */
function noDreamYet(json: boolean, emptyJson: string, hint = 'No dream yet. Run: skill-creator dream'): number {
  if (json) { console.log(emptyJson); console.error(hint); } else console.log(hint);
  return 0;
}

/** CHOSEN: the longest expiry `dream judge --expires-days` takes (100 years), so the expiry date stays one a Date can hold. */
export const MAX_EXPIRES_DAYS = 36_500;

export interface ParsedDreamArgs {
  subcommand: 'run' | 'render' | 'digest' | 'eval' | 'rescrub' | 'history' | 'decide' | 'agenda' | 'judge';
  /** dream judge <finding-id> <verdict>: the finding id as typed (phase/id, or the bare id) and the verdict (fp already mapped to false-positive). Absent for the listing. */
  findingId?: string;
  verdict?: FindingVerdict;
  /** dream judge: days after which the verdict no longer stands. */
  expiresDays?: number;
  /** dream agenda: start a new agenda even when the newest one is still open. */
  newAgenda?: boolean;
  /** dream agenda <item> done: the artifact that covers the item. */
  artifact?: string;
  /** dream agenda <item> done|skip|open. */
  agendaItem?: string;
  agendaMark?: 'done' | 'skipped' | 'open';
  /** dream agenda <item> done: leave the item's findings that have no verdict in the review queue. */
  leaveOpen?: boolean;
  /** dream judge --migrate: re-key finding/v2 verdicts under identity v3. */
  migrate?: boolean;
  limit: number;
  /** True when --limit was given (digest: otherwise the per-board quotas alone bound the ideas). */
  limitGiven?: boolean;
  full: boolean;
  /** Dream even when inputs and engine match the previous dream (run only; passed to runDream as opts.force). */
  force?: boolean;
  /** dream decide: the idea id and the action. */
  ideaId?: string;
  action?: keyof typeof DECIDE_ACTIONS;
  note?: string;
  memoryDir?: string;
  sessionsDir?: string;
  /** Code-side ConversationStore directory (default .claude/conversations). */
  conversationsDir?: string;
  out?: string;
  dryRun: boolean;
  json: boolean;
  help: boolean;
  error?: string;
}

/** Parse the argument slice after `dream`. */
export function parseDreamArgs(args: string[]): ParsedDreamArgs {
  const p: ParsedDreamArgs = { subcommand: 'run', limit: 5, full: false, dryRun: false, json: false, help: false };
  let seen: string | undefined;
  const positional: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    const take = (flag: string): string | undefined => {
      const v = a === flag ? args[++i] : a.slice(flag.length + 1);
      if (v === undefined || v.trim().length === 0 || v.startsWith('--')) { p.error = flag + ' needs a value'; return undefined; }
      return v;
    };
    if (a === '--help' || a === '-h') p.help = true;
    else if (a === '--full') p.full = true;
    else if (a === '--force') p.force = true;
    else if (a === '--note' || a.startsWith('--note=')) p.note = take('--note');
    else if (a === '--artifact' || a.startsWith('--artifact=')) p.artifact = take('--artifact');
    else if (a === '--new') p.newAgenda = true;
    else if (a === '--leave-open') p.leaveOpen = true;
    else if (a === '--migrate') p.migrate = true;
    else if (a === '--dry-run') p.dryRun = true;
    else if (a === '--json') p.json = true;
    else if (a === '--memory-dir' || a.startsWith('--memory-dir=')) p.memoryDir = take('--memory-dir');
    else if (a === '--sessions-dir' || a.startsWith('--sessions-dir=')) p.sessionsDir = take('--sessions-dir');
    else if (a === '--conversations-dir' || a.startsWith('--conversations-dir=')) p.conversationsDir = take('--conversations-dir');
    else if (a === '--out' || a.startsWith('--out=')) p.out = take('--out');
    else if (a === '--limit' || a.startsWith('--limit=')) {
      const v = take('--limit');
      const n = v === undefined ? NaN : Number(v);
      if (Number.isInteger(n) && n > 0) { p.limit = n; p.limitGiven = true; } else if (v !== undefined) p.error = '--limit needs a positive integer';
    }
    else if (a === '--expires-days' || a.startsWith('--expires-days=')) {
      const v = take('--expires-days');
      const n = v === undefined ? NaN : Number(v);
      // The upper bound keeps the expiry inside the range a Date can hold.
      if (Number.isFinite(n) && n > 0 && n <= MAX_EXPIRES_DAYS) p.expiresDays = n; else if (v !== undefined) p.error = '--expires-days needs a positive number of days (at most ' + MAX_EXPIRES_DAYS + ')';
    }
    else if (seen !== 'decide' && seen !== 'agenda' && seen !== 'judge' && (a === 'render' || a === 'run' || a === 'digest' || a === 'eval' || a === 'rescrub' || a === 'history' || a === 'decide' || a === 'agenda' || a === 'judge')) {
      if (seen !== undefined) p.error = 'one subcommand at a time (got ' + seen + ' and ' + a + ')';
      else { seen = a; p.subcommand = a; }
    }
    else if ((seen === 'decide' || seen === 'agenda' || seen === 'judge') && !a.startsWith('-')) positional.push(a);
    else p.error = 'unknown argument: ' + a;
  }
  if (!p.error && p.subcommand === 'decide') {
    const [id, action, ...extra] = positional;
    if (id === undefined || action === undefined) p.error = 'dream decide needs an idea id and an action: dream decide <id> accept|dismiss|done [--note "..."]';
    else if (extra.length) p.error = 'unknown argument: ' + extra[0];
    else if (!/^idea-[0-9a-f]{8}$/.test(id)) p.error = 'not an idea id: ' + id + ' (expected idea-xxxxxxxx, as the digest and wiki print it)';
    else if (!Object.prototype.hasOwnProperty.call(DECIDE_ACTIONS, action)) p.error = 'unknown decision: ' + action + ' (use accept, dismiss or done)';
    else { p.ideaId = id; p.action = action as keyof typeof DECIDE_ACTIONS; }
  }
  if (!p.error && p.subcommand === 'agenda' && positional.length) {
    const [item, mark, ...extra] = positional;
    const marks: Record<string, 'done' | 'skipped' | 'open'> = { done: 'done', skip: 'skipped', skipped: 'skipped', open: 'open', reopen: 'open' };
    if (mark === undefined) p.error = 'dream agenda needs an item and a mark: dream agenda <item> done --artifact <path> | skip --note "why" | open';
    else if (extra.length) p.error = 'unknown argument: ' + extra[0];
    else if (!/^[a-z]+-\d+$/.test(item!)) p.error = 'not an agenda item id: ' + item + ' (expected station-n, as dream agenda prints it)';
    else if (!marks[mark]) p.error = 'unknown mark: ' + mark + ' (use done, skip or open)';
    else { p.agendaItem = item; p.agendaMark = marks[mark]; }
  }
  if (!p.error && p.subcommand === 'judge' && positional.length) {
    // The id is not pattern-checked here: finding ids vary by phase (echo/echo-3, survey/unwired-src-x), and an unknown one is refused against the record.
    const [id, word, ...extra] = positional;
    const verdict = word === 'fp' ? 'false-positive' : word;
    if (word === undefined) p.error = 'dream judge needs a finding id and a verdict: dream judge <finding-id> real|stale|false-positive|fp|mixed [--note "..."] [--expires-days <n>]';
    else if (extra.length) p.error = 'unknown argument: ' + extra[0];
    else if (!FINDING_VERDICTS.includes(verdict as FindingVerdict)) p.error = 'unknown verdict: ' + word + ' (use real, stale, false-positive, fp or mixed)';
    else { p.findingId = id; p.verdict = verdict as FindingVerdict; }
  }
  if (!p.error && p.expiresDays !== undefined && !p.findingId) p.error = '--expires-days applies only to dream judge <finding-id> <verdict>';
  if (!p.error && p.artifact !== undefined && p.agendaMark !== 'done') p.error = '--artifact applies only to dream agenda <item> done';
  if (!p.error && p.leaveOpen && p.agendaMark !== 'done') p.error = '--leave-open applies only to dream agenda <item> done';
  if (!p.error && p.migrate && (p.subcommand !== 'judge' || p.findingId)) p.error = '--migrate applies only to dream judge (without a finding id)';
  if (!p.error && p.migrate && p.json) p.error = '--json is not supported by dream judge --migrate, which prints one line';
  if (!p.error && p.newAgenda && (p.subcommand !== 'agenda' || p.agendaItem)) p.error = '--new applies only to dream agenda (without an item)';
  if (!p.error && p.note !== undefined && p.subcommand !== 'decide' && !p.agendaItem && !p.findingId) p.error = '--note applies only to dream decide, dream judge <finding-id> and dream agenda <item>';
  if (!p.error && p.force && p.subcommand !== 'run') p.error = '--force applies only to a dream run, not to dream ' + p.subcommand;
  if (!p.error && p.dryRun && p.subcommand === 'agenda') p.error = '--dry-run is not supported by dream agenda, which writes only <out>/agenda/';
  if (!p.error && p.dryRun && p.subcommand === 'decide') p.error = '--dry-run is not supported by dream decide, which writes only ideas-decisions.json';
  // The listing (no finding id) is read-only, so --dry-run changes nothing there, as with digest.
  if (!p.error && p.dryRun && p.findingId) p.error = '--dry-run is not supported by dream judge <finding-id>, which writes only ' + VERDICTS_FILE;
  // Checked after the loop, so flag order does not matter.
  if (!p.error && p.full && p.subcommand !== 'run') p.error = '--full applies only to a dream run, not to dream ' + p.subcommand;
  // These three print a line of text and no report, so --json is refused instead of ignored.
  if (!p.error && p.json && (p.subcommand === 'render' || p.subcommand === 'rescrub' || p.subcommand === 'decide')) {
    p.error = '--json is not supported by dream ' + p.subcommand + ', which prints no report';
  }
  if (!p.error && p.dryRun && (p.subcommand === 'render' || p.subcommand === 'rescrub')) {
    p.error = '--dry-run is not supported by dream ' + p.subcommand + ', which always writes; run it without --dry-run, or use dream --dry-run to compute a dream without writing';
  }
  return p;
}

function printDreamHelp(): void {
  console.log([
    'skill-creator dream — offline, advisory dream session over project memory',
    '',
    'Usage:',
    '  dream                    Dream over memory written since the last dream; render the wiki',
    '  dream run                Same as dream (the default subcommand)',
    '  dream --full             Consolidate the whole store',
    '  dream render             Re-render the wiki from saved dream records',
    '  dream digest [--limit n] Short markdown digest of the latest dream (for hooks and other tools)',
    '  dream eval [--json]      Measure across dreams: probe answerability (own and external probes), idea churn, reversals, stability',
    '  dream history [--json]   One line per dream: counts, phases, ideas open/closed, deltas (--json: per-idea lineage)',
    '  dream rescrub            Rewrite saved dream records (data/*.json) through the current withheld filter',
    '  dream decide <id> accept|dismiss|done [--note "..."]',
    '                           Record a decision on an idea in <out>/ideas-decisions.json (only that file is written)',
    '  dream judge [--json]     List the findings of the latest dream that still need a reviewer: no verdict yet, or one',
    '                           that was re-opened (its evidence changed) or has expired. Writes nothing',
    '  dream judge <finding-id> real|stale|false-positive|fp|mixed [--note "..."] [--expires-days <n>]',
    '                           Record a verdict on a finding in <out>/findings-decisions.json (only that file is written).',
    '                           A later dream shows it as a badge while the evidence is unchanged; it never hides a finding',
    '  dream agenda [--new] [--limit n] [--json]',
    '                           Show the open session agenda, or build one from the latest dream: the work a dream',
    '                           session covers, station by station (writes only <out>/agenda/)',
    '  dream agenda <item> done --artifact <path> [--note "..."] | skip --note "why" | open',
    '                           Mark an agenda item; the session is over when every item is done or skipped.',
    '                           A findings item is done only when each finding it hands out has a verdict;',
    '                           --leave-open marks it done and leaves those findings in the review queue',
    '  dream judge --migrate    Re-key verdicts recorded before identity v3 through the record each was judged on',
    '                           (writes findings-decisions.json, after a copy to a new findings-decisions.pre-v3-<time>.json;',
    '                           verdicts that collide on one key with different verdicts are listed)',
    '',
    'Options:',
    '  --memory-dir <d>   File-memory directory (default: the Claude Code project memory dir)',
    '  --sessions-dir <d> Session streams (default .planning/sessions)',
    '  --conversations-dir <d> Code-side ConversationStore (default .claude/conversations; fill it with ingest-conversations)',
    '  --out <d>          Wiki directory (default .planning/dream-wiki)',
    '  --dry-run          Compute and print, write nothing (run; render, rescrub, decide, agenda and judge <finding-id> refuse it)',
    '  --full             Consolidate the whole store (run only)',
    '  --force            Dream even when inputs and engine match the previous dream (run only)',
    '  --limit <n>        digest: at most n attention items and n ideas (default: 5 work, 2 research ideas)',
    '  --note <text>      decide, judge <finding-id>, agenda <item>: the reason, or the path of the note that holds it',
    '  --expires-days <n> judge <finding-id>: the verdict stops standing after n days and the finding is listed again',
    '  --json             Machine-readable output (run: the session record; eval, history, digest: their reports;',
    '                     judge: the listing, or {key, entry} for a recorded verdict)',
    '',
    'The dream never edits memory; every finding is a proposal for a human.',
  ].join('\n'));
}

/**
 * The report link a digest prints for the wiki in outDir: relative to cwd
 * when the wiki is inside it, else a neutral phrase (never an absolute path).
 */
export function digestWikiLink(outDir: string, cwd: string): string {
  const rel = relative(resolve(cwd), resolve(outDir, 'report.html'));
  if (rel === '' || isAbsolute(rel) || rel === '..' || rel.startsWith('..' + sep) || rel.startsWith('../')) return 'report.html in the wiki directory';
  return rel.split(sep).join('/');
}

/**
 * A directory or file as printed on stdout: relative to cwd when inside it,
 * else only its base name. Never an absolute (home) path.
 */
export function displayDir(p: string, cwd: string): string {
  const rel = relative(resolve(cwd), resolve(p));
  if (rel === '') return '.';
  if (isAbsolute(rel) || rel === '..' || rel.startsWith('..' + sep) || rel.startsWith('../')) return basename(resolve(p));
  return rel.split(sep).join('/');
}

/** The newest record that is not a stub (a stub carries no phases, memories or ideas). */
export function latestNonStub(records: readonly DreamSessionRecord[]): DreamSessionRecord | undefined {
  return [...records].filter((r) => !isStubRecord(r)).sort((a, b) => b.now - a.now)[0];
}

/**
 * History markdown with stub dreams listed as unchanged, in time order. The
 * non-stub records go through formatHistoryMarkdown; a stub line prints only
 * dream ids and its time, never idea or memory text.
 */
export function formatHistoryWithStubs(records: readonly DreamSessionRecord[], withheldIds?: ReadonlySet<string>): string {
  const real = records.filter((r) => !isStubRecord(r));
  const stubs = records.filter((r) => isStubRecord(r));
  const base = formatHistoryMarkdown(real, withheldIds);
  if (stubs.length === 0) return base;
  const id = (s: string) => s.replace(/[^A-Za-z0-9._:-]/g, '');
  const minute = (ms: number) => (Number.isFinite(ms) ? new Date(ms).toISOString().slice(0, 16).replace('T', ' ') : '?');
  const entries: { now: number; line: string }[] = [];
  const when = new Map(real.map((r) => [r.dreamId, r.now]));
  const lines = base.split('\n');
  const listStart = lines.findIndex((l) => l.startsWith('- '));
  const listed = listStart < 0 ? [] : lines.slice(listStart).filter((l) => l.startsWith('- '));
  for (const l of listed) {
    const m = /^- \*\*([^*]+)\*\*/.exec(l);
    entries.push({ now: m ? when.get(m[1]) ?? 0 : 0, line: l });
  }
  for (const s of stubs) entries.push({ now: s.now, line: '- **' + id(s.dreamId) + '** ' + minute(s.now) + ' · unchanged: same inputs and engine as **' + id(s.stubOf as string) + '**' });
  entries.sort((a, b) => b.now - a.now);
  const total = real.length + stubs.length;
  return '# Dream history\n\n' + total + ' dream' + (total === 1 ? '' : 's') + ' (' + stubs.length + ' unchanged), newest first.\n\n' + entries.map((e) => e.line).join('\n') + '\n';
}

/**
 * Record one operator decision in <outDir>/ideas-decisions.json and write
 * nothing else. Other entries and their order are kept, the file is written
 * as 2-space JSON with a trailing newline (the hand-edited convention), via a
 * temp file and rename. A file that is not a JSON object is left untouched
 * and an error is thrown.
 */
export function recordIdeaDecision(outDir: string, id: string, action: keyof typeof DECIDE_ACTIONS, now: number, note?: string): { path: string; previous?: string } {
  const path = join(outDir, 'ideas-decisions.json');
  let current: IdeaDecisions = {};
  if (existsSync(path)) {
    const raw = readFileSync(path, 'utf8');
    let v: unknown;
    try { v = raw.trim() === '' ? {} : JSON.parse(raw); } catch { throw new Error(displayDir(path, process.cwd()) + ' is not valid JSON; fix it by hand first (nothing was written)'); }
    if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new Error(displayDir(path, process.cwd()) + ' is not a JSON object; fix it by hand first (nothing was written)');
    current = v as IdeaDecisions;
  }
  const previous = current[id]?.status;
  const next = withDecision(current, id, DECIDE_ACTIONS[action], new Date(now).toISOString(), note);
  const tmp = path + '.tmp-' + process.pid + '-' + now;
  try {
    writeFileSync(tmp, JSON.stringify(next, null, 2) + '\n', 'utf8');
    renameSync(tmp, path);
  } catch (e) {
    try { if (existsSync(tmp)) unlinkSync(tmp); } catch { /* best effort */ }
    throw e;
  }
  return previous !== undefined ? { path, previous } : { path };
}

/**
 * Read the finding-verdict ledger of a wiki directory. A missing or empty
 * file is an empty ledger. `error` is set when the file cannot be read as a
 * JSON object: the ledger returned is then empty, and a writer must leave
 * the file alone. `skipped` counts entries that are not well-formed verdicts
 * (parseVerdicts passes over them).
 */
export function readFindingVerdicts(outDir: string): { verdicts: FindingVerdicts; skipped: number; error?: string } {
  const path = join(outDir, VERDICTS_FILE);
  if (!existsSync(path)) return { verdicts: {}, skipped: 0 };
  const shown = displayDir(path, process.cwd());
  let raw: string;
  try { raw = readFileSync(path, 'utf8'); } catch { return { verdicts: {}, skipped: 0, error: shown + ' cannot be read' }; }
  let v: unknown;
  try { v = raw.trim() === '' ? {} : JSON.parse(raw); } catch { return { verdicts: {}, skipped: 0, error: shown + ' is not valid JSON' }; }
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return { verdicts: {}, skipped: 0, error: shown + ' is not a JSON object' };
  const verdicts = parseVerdicts(v);
  return { verdicts, skipped: Object.keys(v).length - Object.keys(verdicts).length };
}

/**
 * A backup path for `dream judge --migrate` that no file holds yet:
 * findings-decisions.pre-v3-<time>.json (an ISO time with ':' and '.' made
 * '-'), then -2, -3 and so on when two migrates fall in one millisecond. Each
 * migrate keeps its own copy of the ledger it replaced.
 */
export function migrateBackupPath(outDir: string, nowMs: number): string {
  const base = join(outDir, 'findings-decisions.pre-v3-' + new Date(nowMs).toISOString().replace(/[:.]/g, '-'));
  let p = base + '.json';
  for (let n = 2; existsSync(p); n++) p = base + '-' + n + '.json';
  return p;
}

/**
 * Record one verdict in <outDir>/findings-decisions.json and write nothing
 * else. The finding is looked up in `record` (the caller reads it through
 * the withheld scrub, so a withheld finding is "not found"). Other entries
 * are kept; the file is written with its keys sorted, as 2-space JSON with a
 * trailing newline, via a temp file and rename. A file that is not a JSON
 * object is left untouched and an error is thrown. An unknown or ambiguous
 * id, or a bad verdict or expiry, is returned as { error } and nothing is
 * written.
 */
export function recordFindingVerdict(
  outDir: string,
  record: Pick<DreamSessionRecord, 'phases' | 'memories' | 'dreamId'>,
  findingId: string,
  verdict: FindingVerdict,
  opts: { now: number; note?: string; expiresDays?: number },
): { path: string; findingId: string; key: string; entry: VerdictEntry; previous?: FindingVerdict; skipped: number } | { error: string } {
  const led = readFindingVerdicts(outDir);
  if (led.error) throw new Error(led.error + '; fix it by hand first (nothing was written)');
  // The ledger goes in as stored (notes included): only readers scrub notes, the file keeps what the reviewer wrote.
  const res = judgeFinding(record, findingId, verdict, {
    nowMs: opts.now,
    ...(opts.note !== undefined ? { note: opts.note } : {}),
    ...(opts.expiresDays !== undefined ? { expiresDays: opts.expiresDays } : {}),
  }, led.verdicts);
  if ('error' in res) return res;
  const hit = locateFinding(record, findingId);
  const sorted: FindingVerdicts = {};
  for (const k of Object.keys(res.verdicts).sort()) sorted[k] = res.verdicts[k]!;
  const path = join(outDir, VERDICTS_FILE);
  const tmp = path + '.tmp-' + process.pid + '-' + opts.now;
  try {
    writeFileSync(tmp, JSON.stringify(sorted, null, 2) + '\n', 'utf8');
    renameSync(tmp, path);
  } catch (e) {
    try { if (existsSync(tmp)) unlinkSync(tmp); } catch { /* best effort */ }
    throw e;
  }
  // The history is append-only and best effort: the ledger above is the record the engine reads.
  // The replaced entry may sit under the finding's finding/v2 key (judgeFinding), so it is taken from the result.
  try { appendFileSync(join(outDir, VERDICT_LOG_FILE), verdictLogLine(res.key, res.entry, res.replaced) + '\n', 'utf8'); } catch { /* the ledger write stands */ }
  const previous = res.replaced?.verdict;
  return { path, findingId: 'error' in hit ? findingId : hit.finding.id, key: res.key, entry: res.entry, skipped: led.skipped, ...(previous !== undefined ? { previous } : {}) };
}

/** What `dream judge` with no finding id reports. Carries ids, severities, titles, verdicts and dates; never a reviewer's note. */
export interface JudgeListing {
  dreamId: string;
  /** Phases with at least one finding that needs a reviewer, in engine order. */
  phases: {
    phase: string;
    title: string;
    /** Review and attention findings of the phase, judged or not. */
    flagged: number;
    findings: {
      id: string;
      severity: DreamFinding['severity'];
      title: string;
      /** The earlier verdict, when it no longer stands. */
      previous?: { verdict: FindingVerdict; judgedAt: string; state: 'reopened' | 'expired' | 'delta'; delta?: UnitDelta; bulkEdit?: true };
    }[];
  }[];
  /** Findings listed across the phases. */
  needReview: number;
  /** Findings of this dream whose verdict stands: evidence unchanged and not expired. */
  judged: { total: number; real: number; stale: number; falsePositive: number; mixed: number };
}

/**
 * The review and attention findings of a record that have no standing
 * verdict, by phase, and a tally of those that have one. Pure; the record is
 * one the caller read through the withheld scrub, so its titles are safe to
 * print.
 */
export function judgeListing(record: Pick<DreamSessionRecord, 'phases' | 'memories' | 'dreamId'>, verdicts: FindingVerdicts, nowMs: number): JudgeListing {
  const need = new Map(unjudgedFindings(record, verdicts, nowMs).map((u) => [u.finding, u.previous] as const));
  const phases: JudgeListing['phases'] = [];
  for (const p of record.phases) {
    const mine = p.findings.filter((f) => need.has(f));
    if (mine.length === 0) continue;
    phases.push({
      phase: p.id,
      title: p.title,
      flagged: p.findings.filter((f) => f.severity !== 'info').length,
      findings: mine.map((f) => {
        const prev = need.get(f);
        return {
          id: f.id, severity: f.severity, title: titleLine(f.title),
          ...(prev && prev.state !== 'carried' ? { previous: { verdict: prev.verdict, judgedAt: prev.judgedAt, state: prev.state, ...(prev.delta ? { delta: prev.delta } : {}), ...(prev.bulkEdit ? { bulkEdit: true as const } : {}) } } : {}),
        };
      }),
    });
  }
  const judged = { total: 0, real: 0, stale: 0, falsePositive: 0, mixed: 0 };
  for (const c of carryVerdicts(record, verdicts, nowMs).values()) {
    if (c.state !== 'carried') continue;
    judged.total++;
    if (c.verdict === 'real') judged.real++;
    else if (c.verdict === 'stale') judged.stale++;
    else if (c.verdict === 'false-positive') judged.falsePositive++;
    else judged.mixed++;
  }
  return { dreamId: record.dreamId, phases, needReview: phases.reduce((n, p) => n + p.findings.length, 0), judged };
}

function titleLine(s: string, max = 160): string {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1) + '…' : t;
}

/** Plain-text view of a judge listing: one line per finding, "<finding-id>  <severity>  <title>". */
export function formatJudgeListing(l: JudgeListing): string {
  const id = (s: string) => s.replace(/[^A-Za-z0-9._:/-]/g, '');
  const lines: string[] = [l.needReview === 0
    ? 'No finding of ' + id(l.dreamId) + ' needs a reviewer.'
    : l.needReview + ' finding' + (l.needReview === 1 ? '' : 's') + ' of ' + id(l.dreamId) + ' need' + (l.needReview === 1 ? 's' : '') + ' a reviewer (no verdict, one that was re-opened or has expired, or new or edited units):', ''];
  for (const p of l.phases) {
    lines.push(p.phase + ': ' + p.title + ' (' + p.findings.length + ' of ' + p.flagged + ' flagged)');
    for (const f of p.findings) {
      const p0 = f.previous;
      const bulk = p0?.bulkEdit ? '; last edited in a bulk pass' : '';
      const was = !p0 ? '' : p0.state === 'delta' && p0.delta
        ? '  [' + p0.delta.delta + ' of ' + p0.delta.of + ' ' + p0.delta.unit + 's new or edited since ' + p0.verdict + ', judged ' + isoDay(p0.judgedAt) + bulk + ']'
        : '  [' + (p0.state === 'expired' ? 'expired' : 're-opened') + ': was ' + p0.verdict + ', judged ' + isoDay(p0.judgedAt) + bulk + ']';
      lines.push(f.id + '  ' + f.severity + '  ' + f.title + was);
    }
    lines.push('');
  }
  const j = l.judged;
  lines.push(j.total + ' finding' + (j.total === 1 ? ' carries' : 's carry') + ' a verdict (' + j.real + ' real, ' + j.stale + ' stale, ' + j.falsePositive + ' false positive, ' + j.mixed + ' mixed)');
  if (l.needReview > 0) lines.push('Record one: skill-creator dream judge <finding-id> real|stale|false-positive|mixed --note <note path>');
  return lines.join('\n');
}

/** Entry point. Returns a process exit code. */
export async function dreamCommand(args: string[]): Promise<number> {
  const parsed = parseDreamArgs(args);
  if (parsed.help) { printDreamHelp(); return 0; }
  if (parsed.error) { console.error(pc.red('dream: ' + parsed.error)); printDreamHelp(); return 2; }
  const cwd = process.cwd();
  const outDir = resolve(parsed.out ?? join(cwd, '.planning', 'dream-wiki'));
  const memoryDirFor = (): string => resolve(parsed.memoryDir ?? defaultMemoryDir(cwd.replace(/[\\/]+$/, ''), process.env.HOME ?? process.env.USERPROFILE));
  // External probe inputs: every session stream (no time window) and recent commits, read-only.
  const probeInputs = (): ExternalProbeInputs => ({
    signals: gatherSessions(resolve(parsed.sessionsDir ?? join(cwd, '.planning', 'sessions')), { sinceMs: 0, lastDreamTs: 0, repoRoot: cwd }).signals,
    commits: gatherCommits(cwd),
  });
  if (parsed.subcommand === 'history') {
    const { docs, index } = gatherMemory(memoryDirFor());
    const withheldIds = withheldIdsOf(docs, index);
    const records = gatherRecords(outDir, withheldIds);
    if (records.length === 0) return noDreamYet(parsed.json, '[]');
    // Stubs (same inputs and engine as an earlier dream) carry no ideas: lineage skips them, the markdown lists them as unchanged.
    if (parsed.json) console.log(JSON.stringify([...ideaLineage(records.filter((r) => !isStubRecord(r)), gatherDecisions(outDir), withheldIds).values()], null, 2));
    else console.log(formatHistoryWithStubs(records, withheldIds));
    return 0;
  }
  if (parsed.subcommand === 'digest') {
    const { docs, index } = gatherMemory(memoryDirFor());
    const withheldIds = withheldIdsOf(docs, index);
    const latest = latestNonStub(gatherRecords(outDir, withheldIds));
    if (!latest) return noDreamYet(parsed.json, 'null');
    const rec = latest.ideas ? { ...latest, ideas: applyDecisions(latest.ideas, scrubDecisionsWithheld(gatherDecisions(outDir), withheldIds) ?? {}) } : latest;
    const digest = dreamDigest(rec, parsed.limitGiven ? parsed.limit : undefined, Date.now(), digestWikiLink(outDir, cwd));
    console.log(parsed.json ? JSON.stringify(digest, null, 2) : formatDigest(digest));
    return 0;
  }
  if (parsed.subcommand === 'agenda') {
    const agendas = readAgendas(outDir);
    let current = agendas[agendas.length - 1];
    if (parsed.agendaItem) {
      if (!current) { console.error(pc.red('dream agenda: no agenda yet; run dream agenda first')); return 1; }
      let artifact: string | undefined;
      if (parsed.agendaMark === 'done') {
        const abs = resolve(cwd, parsed.artifact ?? '');
        if (!parsed.artifact || !existsSync(abs)) { console.error(pc.red('dream agenda: the artifact must exist on disk (' + (parsed.artifact ?? 'none given') + ')')); return 1; }
        artifact = displayDir(abs, cwd);
      }
      try {
        const ledger = readFindingVerdicts(outDir);
        if (ledger.error) throw new Error(ledger.error + '; the findings it hands out cannot be checked for verdicts');
        current = markAgendaItem(current, parsed.agendaItem, parsed.agendaMark!, {
          now: Date.now(), ...(artifact ? { artifact } : {}), ...(parsed.note ? { note: parsed.note } : {}),
          judgedAt: (k) => ledger.verdicts[k]?.judgedAt, ...(parsed.leaveOpen ? { leaveOpen: true } : {}),
        });
      } catch (e) { console.error(pc.red('dream agenda: ' + (e instanceof Error ? e.message : String(e)))); return 1; }
      writeAgenda(outDir, current);
      const c = agendaCoverage(current);
      console.log('Marked ' + parsed.agendaItem + ' ' + parsed.agendaMark + '. Coverage ' + (c.done + c.skipped) + '/' + c.total + (c.complete ? ': the session is complete. Run dream render.' : ', ' + c.open + ' open.'));
      return 0;
    }
    if (current && !parsed.newAgenda && agendaCoverage(current).complete && !parsed.json) console.log(pc.dim('The newest agenda is complete. Start the next session with: dream agenda --new (after a fresh dream run).'));
    if (!current || parsed.newAgenda) {
      const { docs, index } = gatherMemory(memoryDirFor());
      const withheldIds = withheldIdsOf(docs, index);
      const latest = latestNonStub(gatherRecords(outDir, withheldIds));
      if (!latest) return noDreamYet(parsed.json, 'null', 'No dream yet. Run: skill-creator dream --full');
      const notes = gatherNotes(outDir);
      // The verdict ledger decides which findings still need a reviewer. An unreadable ledger hides nothing: every finding is then handed out.
      const ledger = readFindingVerdicts(outDir);
      if (ledger.error) console.error(pc.yellow('dream agenda: ' + ledger.error + '; every finding is treated as unjudged'));
      current = buildAgenda(latest, {
        now: Date.now(),
        ...(parsed.limitGiven ? { perStation: parsed.limit } : {}),
        notes,
        decisions: scrubDecisionsWithheld(gatherDecisions(outDir), withheldIds) ?? {},
        verdicts: ledger.verdicts,
        previous: agendas,
      });
      writeAgenda(outDir, current);
      if (!parsed.json) console.log(pc.dim('New agenda ' + current.id + ' from ' + latest.dreamId + ' (' + current.items.length + ' items).'));
    }
    console.log(parsed.json ? JSON.stringify({ ...current, coverage: agendaCoverage(current) }, null, 2) : formatAgenda(current, { protocol: true }));
    return 0;
  }
  if (parsed.subcommand === 'decide') {
    const id = parsed.ideaId as string;
    const action = parsed.action as keyof typeof DECIDE_ACTIONS;
    const { docs, index } = gatherMemory(memoryDirFor());
    // Records are read through the withheld scrub, so a withheld idea is "not found" here and nothing of it is printed.
    const latest = latestNonStub(gatherRecords(outDir, withheldIdsOf(docs, index)));
    if (!latest?.ideas?.some((i) => i.id === id)) {
      console.error(pc.yellow('dream decide: ' + id + ' is not among the ideas of the latest dream' + (latest ? ' (' + latest.dreamId + ')' : '') + '; recording the decision anyway'));
    }
    let res;
    try { res = recordIdeaDecision(outDir, id, action, Date.now(), parsed.note); }
    catch (e) { console.error(pc.red('dream decide: ' + (e instanceof Error ? e.message : String(e)))); return 1; }
    console.log('Recorded ' + id + ': ' + DECIDE_ACTIONS[action] + (res.previous ? ' (was ' + res.previous + ')' : '') + ' in ' + displayDir(res.path, cwd) + '. Run: skill-creator dream render, to refresh the pages');
    return 0;
  }
  if (parsed.subcommand === 'judge') {
    const { docs, index } = gatherMemory(memoryDirFor());
    // Records are read through the withheld scrub, as for the agenda: a finding the wiki does not show can be neither listed nor judged.
    const latest = latestNonStub(gatherRecords(outDir, withheldIdsOf(docs, index)));
    if (parsed.migrate) {
      const led = readFindingVerdicts(outDir);
      if (led.error) { console.error(pc.red('dream judge --migrate: ' + led.error + '; fix it by hand first (nothing was written)')); return 1; }
      const records = gatherRecords(outDir, withheldIdsOf(docs, index));
      const m = migrateVerdicts(led.verdicts, records);
      if (m.migrated === 0 && m.superseded === 0) { console.log('Nothing to migrate: ' + m.current + ' verdict(s) already at identity v3, ' + m.unresolved + ' kept under their old key.'); return 0; }
      const path = join(outDir, VERDICTS_FILE);
      // Each migrate keeps its own backup; COPYFILE_EXCL makes sure none is ever overwritten.
      const backup = migrateBackupPath(outDir, Date.now());
      copyFileSync(path, backup, fsConstants.COPYFILE_EXCL);
      const sorted: FindingVerdicts = {};
      for (const k of Object.keys(m.verdicts).sort()) sorted[k] = m.verdicts[k]!;
      const tmp = path + '.tmp-' + process.pid + '-' + Date.now();
      try { writeFileSync(tmp, JSON.stringify(sorted, null, 2) + '\n', 'utf8'); renameSync(tmp, path); }
      catch (e) { try { if (existsSync(tmp)) unlinkSync(tmp); } catch { /* best effort */ } throw e; }
      console.log('Migrated ' + m.migrated + ' verdict(s) to identity v3 (' + m.current + ' already there, ' + m.unresolved + ' not found in their record and kept under their old key, ' + m.superseded + ' replaced by a later verdict on the same key, ' + m.conflicts.length + ' of them with a different verdict). Backup: ' + displayDir(backup, cwd));
      for (const c of m.conflicts) {
        console.error(pc.yellow('dream judge --migrate: conflict on ' + c.phase + '/' + c.rule + ' key ' + c.key + ': kept ' + c.kept.verdict + ' (' + c.kept.judgedAt + '), dropped ' + c.dropped.verdict + ' (' + c.dropped.judgedAt + '); the dropped verdict is in the backup'));
      }
      return 0;
    }
    if (!parsed.findingId) {
      if (!latest) return noDreamYet(parsed.json, 'null');
      const ledger = readFindingVerdicts(outDir);
      if (ledger.error) console.error(pc.yellow('dream judge: ' + ledger.error + '; every finding is listed as unjudged'));
      const listing = judgeListing(latest, ledger.verdicts, Date.now());
      console.log(parsed.json ? JSON.stringify(listing, null, 2) : formatJudgeListing(listing));
      return 0;
    }
    if (!latest) { console.error(pc.red('dream judge: no finding with id ' + parsed.findingId + ': there is no dream yet. Run: skill-creator dream')); return 2; }
    let res;
    try { res = recordFindingVerdict(outDir, latest, parsed.findingId, parsed.verdict as FindingVerdict, { now: Date.now(), ...(parsed.note !== undefined ? { note: parsed.note } : {}), ...(parsed.expiresDays !== undefined ? { expiresDays: parsed.expiresDays } : {}) }); }
    catch (e) { console.error(pc.red('dream judge: ' + (e instanceof Error ? e.message : String(e)))); return 1; }
    // An unknown or ambiguous id is a usage error, like a malformed argument: exit 2, nothing written.
    if ('error' in res) { console.error(pc.red('dream judge: ' + res.error + (/^no finding/.test(res.error) ? ' (' + latest.dreamId + '); dream judge with no id lists them' : ''))); return 2; }
    if (res.skipped > 0) console.error(pc.yellow('dream judge: ' + res.skipped + ' entr' + (res.skipped === 1 ? 'y' : 'ies') + ' of ' + displayDir(res.path, cwd) + ' that ' + (res.skipped === 1 ? 'was' : 'were') + ' not well-formed verdicts ' + (res.skipped === 1 ? 'was' : 'were') + ' dropped from the file'));
    if (parsed.json) { console.log(JSON.stringify({ key: res.key, entry: res.entry }, null, 2)); return 0; }
    console.log('Recorded ' + res.findingId + ': ' + res.entry.verdict + (res.previous ? ' (was ' + res.previous + ')' : '') + (res.entry.expires ? ', stands until ' + isoDay(res.entry.expires) : '') + ' in ' + displayDir(res.path, cwd) + '. Run: skill-creator dream render, to refresh the pages');
    return 0;
  }
  if (parsed.subcommand === 'eval') {
    const { docs, index } = gatherMemory(memoryDirFor());
    const withheldIds = withheldIdsOf(docs, index);
    const records = gatherRecords(outDir, withheldIds);
    if (records.length === 0) return noDreamYet(parsed.json, 'null');
    // A missing or empty memory directory is not a store where nothing is answerable.
    if (docs.length === 0) { console.error(pc.red('dream eval: memory directory not found or empty (see --memory-dir)')); return 1; }
    const inputs = probeInputs();
    const commits = inputs.commits.flatMap((c) => typeof c.ms === 'number' ? [{ ms: c.ms, subject: c.subject, files: c.files, ...(c.sha ? { sha: c.sha } : {}) }] : []);
    // The verdict ledger goes in as the wiki's eval page gets it (run.ts writeWiki), so both show the same per-rule tallies; eval reads phase, rule and verdict, never a note.
    // Passed only when it holds a verdict, so the report of a wiki with no ledger is unchanged.
    const verdicts = readFindingVerdicts(outDir).verdicts;
    const report = evaluateDreams(records, { docs, withheldIds, ...(commits.length ? { commits } : {}), ...(Object.keys(verdicts).length ? { verdicts } : {}) }, scrubDecisionsWithheld(gatherDecisions(outDir), withheldIds) ?? {});
    report.externalProbes = externalProbeReport(docs, withheldIds, records.filter((r) => !isStubRecord(r)), inputs);
    console.log(parsed.json ? JSON.stringify(report, null, 2) : formatEvalMarkdown(report) + '\n' + formatProbeMarkdown(report.externalProbes));
    return 0;
  }
  if (parsed.subcommand === 'render') {
    const { docs, index } = gatherMemory(memoryDirFor());
    const records = gatherRecords(outDir, withheldIdsOf(docs, index));
    // Docs are passed even when empty: writeWiki then warns, keeps the existing
    // eval.html and still rescrubs data/ by pattern and index flags.
    const n = writeWiki(outDir, records, cwd, docs, { index, warn: (m) => console.error(pc.yellow('dream render: ' + m)), probes: probeInputs(), now: Date.now() });
    console.log('Rendered ' + n + ' files from ' + records.length + ' dream record(s) into ' + displayDir(outDir, cwd));
    return 0;
  }
  if (parsed.subcommand === 'rescrub') {
    const { docs, index } = gatherMemory(memoryDirFor());
    if (docs.length === 0) console.error(pc.yellow('dream rescrub: memory directory not found or empty (see --memory-dir); only the withheld pattern is applied'));
    const n = rescrubData(outDir, withheldIdsOf(docs, index));
    console.log('Rescrubbed ' + n + ' dream record(s) in ' + (relative(cwd, join(outDir, 'data')).split(sep).join('/') || 'data') + (n > 0 ? '. Run: skill-creator dream render, to refresh the pages' : ''));
    return 0;
  }
  const memoryDir = memoryDirFor();
  const sessionsDir = resolve(parsed.sessionsDir ?? join(cwd, '.planning', 'sessions'));
  // force: dream even when the inputs and engine match the previous dream (read by runDream as opts.force).
  const runOpts: RunDreamOptions & { force?: boolean } = {
    memoryDir, sessionsDir, outDir, repoRoot: cwd, now: Date.now(),
    full: parsed.full, dryRun: parsed.dryRun, sourceLabel: 'the project memory directory',
    ...(parsed.force ? { force: true } : {}),
  };
  // The code-side ConversationStore (filled by `skill-creator ingest-conversations`) holds every
  // session's transcript facts; the dream reads memory touches and candidate corrections from it.
  const conversationsDir = resolve(parsed.conversationsDir ?? join(cwd, '.claude', 'conversations'));
  if (existsSync(conversationsDir)) {
    const { docs: mdocs, index: midx } = gatherMemory(memoryDir);
    try {
      // The live session's own transcript (CLAUDE_CODE_SESSION_ID) is left out, as the live observe stream is.
      const live = process.env.CLAUDE_CODE_SESSION_ID;
      runOpts.sessionFacts = (await extractSessionFacts(conversationsDir, { projectSlug: traceSlugFor(memoryDir, cwd), withheldIds: withheldIdsOf(mdocs, midx) }))
        .filter((f) => f.sessionId !== live);
    } catch (e) {
      console.error(pc.yellow('dream: conversation store not read (' + (e instanceof Error ? e.message : String(e)) + '); dreaming from traces only'));
    }
  }
  const res = runDream(runOpts);
  if (res.unchangedSince) console.error(pc.dim('dream: inputs and engine unchanged since ' + res.unchangedSince + (parsed.dryRun ? '' : '; saved a stub record (use --force for a full record)')));
  const r = res.record;
  // Warnings go to stderr so --json output stays clean.
  for (const w of res.warnings) console.error(pc.yellow('dream: ' + w));
  if (parsed.json) { console.log(JSON.stringify(r, null, 2)); return 0; }
  console.log(pc.bold('Dream ' + r.dreamId) + pc.dim(' (' + (r.full ? 'full store' : res.previousSessions === 0 ? 'first dream' : 'since last dream') + ')'));
  console.log('  memories ' + r.counts.docs + ', withheld ' + r.counts.withheld + ', session signals ' + r.counts.signals + ', sessions since last ' + r.counts.sessionsSinceLast);
  console.log('  cadence gate: ' + (r.gate.fire ? 'due (' + r.gate.reason + ')' : 'not due, dreamed on demand'));
  for (const ph of r.phases) {
    const att = ph.findings.filter((f) => f.severity === 'attention').length;
    const rev = ph.findings.filter((f) => f.severity === 'review').length;
    console.log('  ' + pc.cyan(ph.stage.padEnd(22)) + ph.title.padEnd(32) + ph.findings.length + ' findings' + (att ? pc.red(' ' + att + ' attention') : '') + (rev ? pc.yellow(' ' + rev + ' review') : ''));
  }
  if (parsed.dryRun) console.log(pc.dim('  dry run: nothing written'));
  else console.log('  wiki: ' + displayDir(res.outDir, cwd) + '/index.html' + pc.dim(' (' + res.filesWritten + ' files)'));
  return 0;
}
