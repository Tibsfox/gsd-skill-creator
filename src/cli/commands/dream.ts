/**
 * Dream CLI command.
 *
 *   dream [run] [--full] [--memory-dir <d>] [--sessions-dir <d>] [--out <d>] [--dry-run] [--json]
 *   dream render [--memory-dir <d>] [--sessions-dir <d>] [--out <d>]
 *   dream digest [--limit n] [--json]
 *   dream eval [--json]
 *   dream history [--json]
 *   dream rescrub [--memory-dir <d>] [--out <d>]
 *
 * At most one subcommand. --full applies to a run only; --dry-run to a run
 * and to the read-only digest, eval and history. render and rescrub always
 * write, so they refuse --dry-run instead of ignoring it.
 *
 * Runs one offline, advisory dream session over the file-based memory
 * directory and the session streams, saves the record under <out>/data and
 * regenerates the static dream wiki (default .planning/dream-wiki). Never
 * writes to the memory directory.
 *
 * @module cli/commands/dream
 */

import { existsSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, isAbsolute, join, relative, resolve, sep } from 'node:path';
import pc from 'picocolors';
import { defaultMemoryDir, gatherCommits, gatherDecisions, gatherMemory, gatherNotes, gatherRecords, gatherSessions } from '../../dream/gather.js';
import { evaluateDreams, formatEvalMarkdown } from '../../dream/eval.js';
import { applyDecisions, DECIDE_ACTIONS, withDecision, type IdeaDecisions } from '../../dream/ideation.js';
import { externalProbeReport, rescrubData, runDream, withheldIdsOf, writeWiki, type ExternalProbeInputs, type RunDreamOptions } from '../../dream/run.js';
import { isStubRecord, type DreamSessionRecord } from '../../dream/types.js';
import { extractSessionFacts } from '../../dream/session-facts.js';
import { traceSlugFor } from '../../dream/run.js';
import { formatProbeMarkdown } from '../../dream/probes.js';
import { formatHistoryMarkdown, ideaLineage } from '../../dream/lineage.js';
import { scrubDecisionsWithheld } from '../../dream/privacy.js';
import { dreamDigest, formatDigest } from '../../dream/digest.js';
import { agendaCoverage, buildAgenda, formatAgenda, markAgendaItem } from '../../dream/agenda.js';
import { readAgendas, writeAgenda } from '../../dream/run.js';

export interface ParsedDreamArgs {
  subcommand: 'run' | 'render' | 'digest' | 'eval' | 'rescrub' | 'history' | 'decide' | 'agenda';
  /** dream agenda: start a new agenda even when the newest one is still open. */
  newAgenda?: boolean;
  /** dream agenda <item> done: the artifact that covers the item. */
  artifact?: string;
  /** dream agenda <item> done|skip|open. */
  agendaItem?: string;
  agendaMark?: 'done' | 'skipped' | 'open';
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
    else if (seen !== 'decide' && seen !== 'agenda' && (a === 'render' || a === 'run' || a === 'digest' || a === 'eval' || a === 'rescrub' || a === 'history' || a === 'decide' || a === 'agenda')) {
      if (seen !== undefined) p.error = 'one subcommand at a time (got ' + seen + ' and ' + a + ')';
      else { seen = a; p.subcommand = a; }
    }
    else if ((seen === 'decide' || seen === 'agenda') && !a.startsWith('-')) positional.push(a);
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
  if (!p.error && p.artifact !== undefined && p.agendaMark !== 'done') p.error = '--artifact applies only to dream agenda <item> done';
  if (!p.error && p.newAgenda && (p.subcommand !== 'agenda' || p.agendaItem)) p.error = '--new applies only to dream agenda (without an item)';
  if (!p.error && p.note !== undefined && p.subcommand !== 'decide' && !p.agendaItem) p.error = '--note applies only to dream decide and dream agenda <item>';
  if (!p.error && p.force && p.subcommand !== 'run') p.error = '--force applies only to a dream run, not to dream ' + p.subcommand;
  if (!p.error && p.dryRun && p.subcommand === 'agenda') p.error = '--dry-run is not supported by dream agenda, which writes only <out>/agenda/';
  if (!p.error && p.dryRun && p.subcommand === 'decide') p.error = '--dry-run is not supported by dream decide, which writes only ideas-decisions.json';
  // Checked after the loop, so flag order does not matter.
  if (!p.error && p.full && p.subcommand !== 'run') p.error = '--full applies only to a dream run, not to dream ' + p.subcommand;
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
    '  dream agenda [--new] [--limit n] [--json]',
    '                           Show the open session agenda, or build one from the latest dream: the work a dream',
    '                           session covers, station by station (writes only <out>/agenda/)',
    '  dream agenda <item> done --artifact <path> [--note "..."] | skip --note "why" | open',
    '                           Mark an agenda item; the session is over when every item is done or skipped',
    '',
    'Options:',
    '  --memory-dir <d>   File-memory directory (default: the Claude Code project memory dir)',
    '  --sessions-dir <d> Session streams (default .planning/sessions)',
    '  --conversations-dir <d> Code-side ConversationStore (default .claude/conversations; fill it with ingest-conversations)',
    '  --out <d>          Wiki directory (default .planning/dream-wiki)',
    '  --dry-run          Compute and print, write nothing (run; render and rescrub refuse it)',
    '  --full             Consolidate the whole store (run only)',
    '  --force            Dream even when inputs and engine match the previous dream (run only)',
    '  --limit <n>        digest: at most n attention items and n ideas (default: 5 work, 2 research ideas)',
    '  --json             Machine-readable output (run: the session record; eval, history, digest: their reports)',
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
    if (records.length === 0) { console.log('No dream yet. Run: skill-creator dream'); return 0; }
    // Stubs (same inputs and engine as an earlier dream) carry no ideas: lineage skips them, the markdown lists them as unchanged.
    if (parsed.json) console.log(JSON.stringify([...ideaLineage(records.filter((r) => !isStubRecord(r)), gatherDecisions(outDir), withheldIds).values()], null, 2));
    else console.log(formatHistoryWithStubs(records, withheldIds));
    return 0;
  }
  if (parsed.subcommand === 'digest') {
    const { docs, index } = gatherMemory(memoryDirFor());
    const withheldIds = withheldIdsOf(docs, index);
    const latest = latestNonStub(gatherRecords(outDir, withheldIds));
    if (!latest) { console.log('No dream yet. Run: skill-creator dream'); return 0; }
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
        current = markAgendaItem(current, parsed.agendaItem, parsed.agendaMark!, { now: Date.now(), ...(artifact ? { artifact } : {}), ...(parsed.note ? { note: parsed.note } : {}) });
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
      if (!latest) { console.log('No dream yet. Run: skill-creator dream --full'); return 0; }
      const notes = gatherNotes(outDir);
      current = buildAgenda(latest, {
        now: Date.now(),
        ...(parsed.limitGiven ? { perStation: parsed.limit } : {}),
        notes,
        decisions: scrubDecisionsWithheld(gatherDecisions(outDir), withheldIds) ?? {},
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
  if (parsed.subcommand === 'eval') {
    const { docs, index } = gatherMemory(memoryDirFor());
    const withheldIds = withheldIdsOf(docs, index);
    const records = gatherRecords(outDir, withheldIds);
    if (records.length === 0) { console.log('No dream yet. Run: skill-creator dream'); return 0; }
    // A missing or empty memory directory is not a store where nothing is answerable.
    if (docs.length === 0) { console.error(pc.red('dream eval: memory directory not found or empty (see --memory-dir)')); return 1; }
    const inputs = probeInputs();
    const commits = inputs.commits.flatMap((c) => typeof c.ms === 'number' ? [{ ms: c.ms, subject: c.subject, files: c.files, ...(c.sha ? { sha: c.sha } : {}) }] : []);
    const report = evaluateDreams(records, { docs, withheldIds, ...(commits.length ? { commits } : {}) }, scrubDecisionsWithheld(gatherDecisions(outDir), withheldIds) ?? {});
    report.externalProbes = externalProbeReport(docs, withheldIds, records.filter((r) => !isStubRecord(r)), inputs);
    console.log(parsed.json ? JSON.stringify(report, null, 2) : formatEvalMarkdown(report) + '\n' + formatProbeMarkdown(report.externalProbes));
    return 0;
  }
  if (parsed.subcommand === 'render') {
    const { docs, index } = gatherMemory(memoryDirFor());
    const records = gatherRecords(outDir, withheldIdsOf(docs, index));
    // Docs are passed even when empty: writeWiki then warns, keeps the existing
    // eval.html and still rescrubs data/ by pattern and index flags.
    const n = writeWiki(outDir, records, cwd, docs, { index, warn: (m) => console.error(pc.yellow('dream render: ' + m)), probes: probeInputs() });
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
