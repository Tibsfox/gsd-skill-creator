/**
 * Dream session orchestration: gather (read-only), run the pure session,
 * persist the record and regenerate the wiki. The only writes go under the
 * wiki output directory; no memory file or store is touched.
 *
 * Self-improvement inputs (read-only, each behind a kill switch read from
 * feature_flags; a missing key reads false, so each runs by default): the
 * verdict history and ledger for the verdict-integrity phase
 * (verdict-integrity.ts, arXiv 2612.23467, 2505.22954), the memory-worth
 * phase (src/memory/worth-report.ts, arXiv 2604.12007, 2610.26453), the
 * idea-archive summary (idea-archive.ts, arXiv 2607.22375) and the attempt
 * ledger (src/self-improvement/attempt-io.ts, arXiv 2612.12732) carried for
 * the improvement phase.
 *
 * @module dream/run
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { gatherCommits, gatherLedgerInputs, gatherCueInjections, gatherVerifierFacts, gatherTraceDays, gatherDecisions, gatherVerdicts, gatherMemory, gatherNotes, gatherRecords, gatherSeeds, gatherSessions, gatherSrcTerms, gatherCodeNotes, gatherProject, gatherCreative } from './gather.js';
import { runDreamSession, DEFAULT_SESSION_CONFIG, type DreamSessionConfig } from './session.js';
import { renderDreamWiki, sessionSlug, type WikiOptions } from './wiki.js';
import { scrubDecisionsWithheld, scrubDreamRecord, withheldMatcher } from './privacy.js';
import { scrubVerdictNotes, type FindingVerdicts } from './verdicts.js';
import { sha } from './finding-identity.js';
import type { DreamSessionRecord, MemoryDoc, MemoryIndex } from './types.js';
import { evaluateDreams, renderEvalPage } from './eval.js';
import { brainstormIdeas, renderBrainstormMarkdown } from './brainstorm-bridge.js';
import { gatherRepoFacts, gatherIndexDriftFacts } from './repo-facts.js';
import { extractPaths, seedAgeFromGit, type RepoFacts } from './resolution.js';
import { applyDecisions, type IdeaSeed } from './ideation.js';
import { withheldIdsOf } from './memory-docs.js';
import { buildAllProbes, evaluateProbeSet, type CommitInfo, type ProbeSetReport } from './probes.js';
import { projectSlugFor } from './trace-events.js';
import { factsToSignals, factsToTraceEvents, type SessionFacts } from './session-facts.js';
import type { SessionSignal } from './types.js';
import { isStubRecord } from './types.js';
import { formatAgenda, type DreamAgenda } from './agenda.js';
import { sweepAwareDates } from './clock.js';
import { bodyHashOf } from './verdicts.js';
import { readRuntimePasses } from './runtime-passes-file.js';
import { DREAM_PASS_LOG_FILE } from '../memory/dream-pass-log.js';
import { inputsFingerprint, memoryFingerprint, repoHeadOf, sameFingerprint, sessionsFingerprint, type DreamFingerprint } from './fingerprint.js';
import { readBooleanFlag } from '../settings/read-settings.js';
import { DEFAULT_ATTEMPTS_PATH, readAttempts } from '../self-improvement/attempt-io.js';
import type { AttemptRecord } from '../self-improvement/types.js';

/**
 * Version of the dream engine, written into every record. Bump it by hand
 * (date plus a counter) whenever a change to src/dream can change what a
 * dream records, so a dream over unchanged inputs is not saved as a stub of
 * a record the old engine wrote.
 */
export const ENGINE_VERSION = '2026-12-16.1';

/**
 * Kill switches of the self-improvement wiring and the feature flag behind
 * each (feature_flags.<name>; a missing key reads false, so the behaviour
 * runs). A switch set to true in RunDreamOptions.config also turns it off.
 */
export const DREAM_SI_FLAGS = Object.freeze({
  disableVerdictIntegrity: 'dream_verdict_integrity_disabled',
  disableMemoryWorth: 'dream_memory_worth_disabled',
  disableIdeaArchive: 'dream_idea_archive_disabled',
  disableImprovement: 'dream_improvement_phase_disabled',
} as const);

/** The self-improvement kill switches of DreamSessionConfig. */
export type DreamSiSwitches = Pick<DreamSessionConfig, keyof typeof DREAM_SI_FLAGS>;

/** File name of the verdict history under the wiki directory, written by `dream judge` (VERDICT_LOG_FILE in cli/commands/dream.ts). */
const VERDICT_LOG = 'findings-verdict-log.jsonl';

/** The switches from the feature flags, or from config when it sets one to true. */
export function readSiSwitches(config?: Partial<DreamSessionConfig>): DreamSiSwitches {
  const out = {} as DreamSiSwitches;
  for (const k of Object.keys(DREAM_SI_FLAGS) as (keyof DreamSiSwitches)[]) {
    out[k] = config?.[k] === true || readBooleanFlag(['feature_flags', DREAM_SI_FLAGS[k]]);
  }
  return out;
}

/** Self-improvement parts of the inputs fingerprint; each is folded in only when present. */
export interface SiFingerprintParts {
  /** Non-blank lines of findings-verdict-log.jsonl. */
  verdictLogLines?: number;
  /** verdictLedgerDigest of findings-decisions.json; absent when the ledger is empty. */
  verdictLedger?: string;
  /** Ids of the attempt ledger's records (content hashes), in file order. */
  attemptIds?: readonly string[];
  /** Attempt ledger lines that did not parse. */
  attemptParseErrors?: number;
  /** Flags of the switches that are turned off, so turning one off is not stubbed against a record that ran it. */
  disabled?: readonly string[];
}

/**
 * The inputs hash with the self-improvement parts folded in. A part that is
 * absent, 0 or empty is left out, and with nothing left the base hash comes
 * back unchanged, so a dream without a verdict log, attempts or a switch
 * turned off keeps the hash it had before this wiring. inputsFingerprint
 * takes a fixed set of parts, so the base hash and the extra parts go
 * through it once more as one tagged value rather than through a second
 * hash helper. Only counts, content-hash ids, a ledger digest and flag names
 * go in, and only a digest comes out.
 */
export function inputsWithSelfImprovement(baseInputs: string, parts: SiFingerprintParts): string {
  const present = Object.entries(parts)
    .filter(([, v]) => v !== undefined && v !== 0 && !(Array.isArray(v) && v.length === 0))
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  if (present.length === 0) return baseInputs;
  return inputsFingerprint({ seeds: ['self-improvement/v1', baseInputs, Object.fromEntries(present)] });
}

/**
 * Digest of the verdict ledger as parsed (parseVerdicts), keys sorted, or
 * undefined for an empty ledger. The log line count alone misses a ledger
 * that changes without a log line (`dream judge --migrate`, a hand edit),
 * and verdict-integrity reads the ledger, so the ledger goes into the inputs
 * fingerprint too. Formatting and key order in the file do not change it.
 */
export function verdictLedgerDigest(ledger: FindingVerdicts): string | undefined {
  const keys = Object.keys(ledger).sort();
  if (keys.length === 0) return undefined;
  return sha(['verdict-ledger/v1', ...keys.map((k) => k + '\u0000' + JSON.stringify(ledger[k]))]);
}

export { withheldIdsOf };

export interface RunDreamOptions {
  memoryDir: string;
  sessionsDir: string;
  outDir: string;
  repoRoot?: string;
  now: number;
  full?: boolean;
  /** Compute the record but write nothing. */
  dryRun?: boolean;
  /** Shown in the wiki instead of the memory path. */
  sourceLabel?: string;
  config?: Partial<DreamSessionConfig>;
  /** Survey the project (src, College, other areas); default true when repoRoot is set. */
  survey?: boolean;
  /**
   * Always write a full record. Without it, a dream whose input fingerprint
   * and engine version match the latest full record is saved as a stub.
   */
  force?: boolean;
  /**
   * Per-session facts from the code-side ConversationStore (session-facts.ts
   * extractSessionFacts, gathered by the caller because the store reads are
   * async). Their memory touches feed the replay region, provenance and index
   * promotion; their candidate corrections join the session signals.
   */
  sessionFacts?: readonly SessionFacts[];
}

export interface RunDreamResult {
  record: DreamSessionRecord;
  outDir: string;
  filesWritten: number;
  previousSessions: number;
  /** Operator-facing warnings (e.g. eval skipped because the memory dir is missing). */
  warnings: string[];
  /** Earlier data/*.json files rewritten through the current withheld filter. */
  rescrubbed: number;
  /**
   * Set when the inputs and engine matched the latest full record: the dreamId
   * of that record. The record written (and returned, except under dryRun) is
   * then a stub. A dry run returns the full record and sets this field.
   */
  unchangedSince?: string;
}

/** Extra inputs for writeWiki. */
export interface WriteWikiOptions {
  /** Current MEMORY.md index: memories flagged on their index line are withheld too. */
  index?: MemoryIndex | null;
  /** Receives operator-facing warnings; default console.warn. */
  warn?: (message: string) => void;
  /** Inputs for the external probes on eval.html (all session signals, recent commits); omitted = no external probes. */
  probes?: ExternalProbeInputs;
  /** Render time, epoch ms: decides whether a finding verdict has expired. Omitted = the newest record's pass time. */
  now?: number;
}

/** Gathered inputs for the external probes. */
export interface ExternalProbeInputs {
  signals: readonly SessionSignal[];
  commits: readonly CommitInfo[];
}

/**
 * External probe report (probes.ts) over the current store: withheld and
 * index-flagged memories stay out of the retrieval pool. Pure.
 */
export function externalProbeReport(docs: readonly MemoryDoc[], withheldIds: ReadonlySet<string>, records: readonly DreamSessionRecord[], inputs: ExternalProbeInputs, k = 5): ProbeSetReport {
  const { index, probes } = buildAllProbes({ docs, signals: inputs.signals, records, commits: inputs.commits, excludeIds: withheldIds });
  return evaluateProbeSet(probes, index, k);
}

/**
 * Claude Code project slug for trace filtering: the memory dir's parent when
 * it sits at <home>/.claude/projects/<slug>/memory, else derived from the repo root.
 */
export function traceSlugFor(memoryDir: string, repoRoot?: string): string | undefined {
  const parent = dirname(resolve(memoryDir));
  if (basename(dirname(parent)) === 'projects') return basename(parent);
  return repoRoot ? projectSlugFor(resolve(repoRoot)) : undefined;
}

const DAY_MS = 86_400_000;

/** UTC days ('YYYY-MM-DD') a transcript session spans, for trace coverage (index promotion). */
export function transcriptDays(facts: readonly SessionFacts[]): string[] {
  const days = new Set<string>();
  for (const f of facts) {
    const end = f.endedAt ?? f.startedAt;
    if (!Number.isFinite(f.startedAt) || !Number.isFinite(end) || end < f.startedAt) continue;
    for (let t = Date.UTC(new Date(f.startedAt).getUTCFullYear(), new Date(f.startedAt).getUTCMonth(), new Date(f.startedAt).getUTCDate()); t <= end; t += DAY_MS) days.add(new Date(t).toISOString().slice(0, 10));
  }
  return [...days].sort();
}

/**
 * Apply the current withheld set to a stored record. Thin wrapper over the
 * one scrub (privacy.ts scrubDreamRecord), kept for existing imports: drops
 * withheld memories and everything that touches or quotes them (findings,
 * links, edges, ideas incl. seeds, notes and bridges, brainstorm sessions).
 */
export function rescrubRecord(r: DreamSessionRecord, withheldIds: ReadonlySet<string>): DreamSessionRecord {
  return scrubDreamRecord(r, withheldIds);
}

/**
 * Rewrite <outDir>/data/*.json through rescrubRecord, so material withheld
 * since a record was written does not stay on disk. Only files whose content
 * changes are rewritten; unreadable files are left alone. Returns the count.
 */
export function rescrubData(outDir: string, withheldIds: ReadonlySet<string>): number {
  const dir = join(outDir, 'data');
  if (!existsSync(dir)) return 0;
  let n = 0;
  for (const f of readdirSync(dir).sort()) {
    if (!f.endsWith('.json')) continue;
    const p = join(dir, f);
    let r: DreamSessionRecord;
    try { r = JSON.parse(readFileSync(p, 'utf8')) as DreamSessionRecord; } catch { continue; }
    if (!r || r.schema !== 1 || typeof r.dreamId !== 'string' || !Array.isArray(r.phases) || !Array.isArray(r.memories)) continue;
    const before = JSON.stringify(r);
    const clean = rescrubRecord(r, withheldIds);
    if (JSON.stringify(clean) === before) continue;
    writeFileSync(p, JSON.stringify(clean, null, 2) + '\n');
    n++;
  }
  return n;
}

/**
 * Seeds with ages from git: a seed whose source has a last-commit time takes
 * it (a checkout resets mtimes, not history); untracked or ignored sources
 * keep their mtime.
 */
export function seedsWithGitAges(seeds: readonly IdeaSeed[], facts: Pick<RepoFacts, 'lastCommitMs'>, now: number): IdeaSeed[] {
  return seeds.map((s) => {
    if (s.source === 'MEMORY.md') return s;
    const age = seedAgeFromGit(s.source, facts, now);
    return age === null ? s : { ...s, ts: now - age * DAY_MS };
  });
}

/** Dream id for a time: dream-YYYY-MM-DDTHH-MM-SSZ. */
export function dreamIdFor(now: number): string {
  return 'dream-' + new Date(now).toISOString().replace(/\.\d{3}Z$/, 'Z').replace(/:/g, '-');
}

/** Relative path from the wiki root to the repo root, when the wiki lives inside the repo. */
export function repoRelFor(outDir: string, repoRoot?: string): string | undefined {
  if (!repoRoot) return undefined;
  const rel = relative(resolve(outDir), resolve(repoRoot)).replace(/\\/g, '/');
  return rel === '' || /^(\.\.\/)*\.\.$/.test(rel) ? rel || '.' : undefined;
}

/**
 * Idea history across records: first-seen dream and times seen. "Times seen"
 * counts distinct input states, not runs: consecutive records with the same
 * fingerprint (or, for records written before fingerprints, the same UTC day)
 * count once, so re-running a dream over unchanged inputs does not age ideas
 * toward the digest's WIP limit. Stubs carry no ideas and count nothing.
 */
export function ideaHistory(records: readonly DreamSessionRecord[]): Map<string, { firstSeen: string; timesSeen: number }> {
  const out = new Map<string, { firstSeen: string; timesSeen: number }>();
  const stateOf = (r: DreamSessionRecord) => r.fingerprint ? 'fp:' + r.fingerprint.memory + ':' + r.fingerprint.sessions + ':' + (r.fingerprint.repoHead ?? '') : 'day:' + new Date(r.now).toISOString().slice(0, 10);
  let prevState: string | null = null;
  for (const r of [...records].filter((x) => !isStubRecord(x)).sort((a, b) => a.now - b.now)) {
    const state = stateOf(r);
    const repeat = state === prevState;
    prevState = state;
    for (const i of r.ideas ?? []) {
      if (repeat && out.has(i.id)) continue;
      const h = out.get(i.id);
      out.set(i.id, h ? { firstSeen: h.firstSeen, timesSeen: h.timesSeen + 1 } : { firstSeen: r.dreamId, timesSeen: 1 });
    }
  }
  return out;
}

/**
 * Write every rendered wiki file under outDir (notes are read from outDir/notes).
 * When `docs` is given (the current memory store), data/*.json is first
 * rewritten through the current withheld filter. An absent or empty store
 * skips the eval (the existing eval.html, or the placeholder, is kept) with a
 * warning, instead of measuring every dream against nothing.
 */
export function writeWiki(outDir: string, input: readonly DreamSessionRecord[], repoRoot?: string, docs?: readonly MemoryDoc[], wopts: WriteWikiOptions = {}): number {
  const warn = wopts.warn ?? ((m: string) => console.warn(m));
  const withheld = withheldIdsOf(docs ?? [], wopts.index);
  if (docs) rescrubData(outDir, withheld);
  const records = input.map((r) => rescrubRecord(r, withheld));
  const opts: WikiOptions = { notes: gatherNotes(outDir), creative: gatherCreative(outDir), repoRel: repoRelFor(outDir, repoRoot), decisions: scrubDecisionsWithheld(gatherDecisions(outDir), withheld), withheldIds: withheld };
  // Reviewer verdicts on findings: read here and never written (only `dream judge` writes the ledger);
  // a note that names or quotes a withheld memory is dropped before any page or the eval sees it.
  opts.verdicts = scrubVerdictNotes(gatherVerdicts(outDir), withheldMatcher(withheld).hiddenText);
  if (wopts.now !== undefined) opts.now = wopts.now;
  // A stub (unchanged inputs) is never the latest dream: it has no phases, ideas or memories.
  const full = records.filter((r) => !isStubRecord(r));
  const latest = [...full].sort((a, b) => b.now - a.now)[0];
  // Generated note: structured brainstorm over the newest dream's top open ideas,
  // rebuilt with the current decisions applied (no model ran). Records from
  // before the brainstorm existed get none.
  const handBrainstorm = (opts.notes ?? []).some((n) => n.slug === 'brainstorm');
  let generatedBrainstorm = false;
  if (latest?.brainstorm !== undefined && !handBrainstorm) {
    const sessions = brainstormIdeas(applyDecisions(latest.ideas ?? [], opts.decisions ?? {}), { limit: 5, seed: latest.dreamId });
    if (sessions.length > 0) {
      const markdown = renderBrainstormMarkdown(sessions, { seed: latest.dreamId }).replace(/^# Brainstorm\n/, '# Brainstorm (generated)\n');
      opts.notes = [...(opts.notes ?? []), { slug: 'brainstorm', markdown, generated: true }];
      generatedBrainstorm = true;
    }
  }
  // Generated note: the newest session agenda with its coverage (src/dream/agenda.ts).
  const handAgenda = (opts.notes ?? []).some((n) => n.slug === 'agenda');
  const agendas = readAgendas(outDir);
  const newestAgenda = agendas[agendas.length - 1];
  if (newestAgenda && !handAgenda) {
    const older = agendas.slice(0, -1).reverse().map((a) => '- ' + a.id + ' (' + a.items.filter((i) => i.status !== 'open').length + '/' + a.items.length + ' covered)');
    const markdown = formatAgenda(newestAgenda).replace(/^# Dream session agenda /, '# Dream session agenda (generated) ') + (older.length ? '\n## Earlier agendas\n\n' + older.join('\n') + '\n' : '');
    opts.notes = [...(opts.notes ?? []), { slug: 'agenda', markdown, generated: true }];
  }
  const haveDocs = docs !== undefined && docs.length > 0;
  if (haveDocs && full.length > 0) {
    const commits = (wopts.probes?.commits ?? []).filter((c): c is CommitInfo & { ms: number } => typeof c.ms === 'number').map((c) => ({ ms: c.ms, subject: c.subject, files: c.files, ...(c.sha ? { sha: c.sha } : {}) }));
    const report = evaluateDreams(full, { docs, withheldIds: withheld, ...(commits.length ? { commits } : {}), verdicts: opts.verdicts }, opts.decisions ?? {});
    if (wopts.probes) report.externalProbes = externalProbeReport(docs, withheld, full, wopts.probes);
    opts.evalHtml = renderEvalPage(report);
  }
  else if (docs !== undefined && full.length > 0) warn('memory dir not found or empty: eval skipped (eval.html left as it was)');
  const files = renderDreamWiki(records, opts);
  // Keep a previously measured eval page rather than replacing it with the placeholder.
  if (!opts.evalHtml && existsSync(join(outDir, 'eval.html'))) files.delete('eval.html');
  // A generated brainstorm page with no current note behind it is stale.
  const brainstormPage = join(outDir, 'notes', 'brainstorm.html');
  if (!generatedBrainstorm && !handBrainstorm && existsSync(brainstormPage)) unlinkSync(brainstormPage);
  const agendaPage = join(outDir, 'notes', 'agenda.html');
  if (!newestAgenda && !handAgenda && existsSync(agendaPage)) unlinkSync(agendaPage);
  // Remove generated session pages whose record is gone; other files (notes, decisions) are never touched.
  for (const [dir, re] of [['sessions', /^dream-.*\.html$/], ['api/sessions', /^dream-.*\.json$/], ['memories', /\.html$/], ['studio', /^w-.*\.html$/]] as const) {
    const d = join(outDir, dir);
    if (!existsSync(d)) continue;
    for (const f of readdirSync(d)) if (re.test(f) && !files.has(dir + '/' + f)) unlinkSync(join(d, f));
  }
  for (const [rel, content] of files) {
    const p = join(outDir, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, content);
  }
  return files.size;
}

/** Run one dream session end to end. */
export function runDream(opts: RunDreamOptions): RunDreamResult {
  const { docs, index, indexRaw, indexMtime } = gatherMemory(opts.memoryDir);
  const withheld = withheldIdsOf(docs, index);
  const previous = gatherRecords(opts.outDir, withheld);
  const lastDreamTs = previous.reduce((m, r) => Math.max(m, r.now), 0);
  const warnings: string[] = [];
  const cfg = { ...DEFAULT_SESSION_CONFIG, ...(opts.config ?? {}) };
  const sinceMs = opts.full || lastDreamTs <= 0 ? opts.now - cfg.firstReplayWindowMs : lastDreamTs;
  const sessions = gatherSessions(opts.sessionsDir, { sinceMs, lastDreamTs, repoRoot: opts.repoRoot });
  const rawSeeds = opts.repoRoot ? [...gatherSeeds(opts.repoRoot, opts.outDir, { raw: indexRaw, parsed: index, mtime: indexMtime }, withheld), ...gatherCodeNotes(opts.repoRoot, opts.outDir)] : [];
  const repoFacts = opts.repoRoot && opts.survey !== false
    ? gatherRepoFacts(opts.repoRoot, { probePaths: [...new Set(rawSeeds.flatMap((s) => extractPaths(s.text)))], sources: [...new Set(rawSeeds.map((s) => s.source))] })
    : undefined;
  const seeds = repoFacts ? seedsWithGitAges(rawSeeds, repoFacts, opts.now) : rawSeeds;
  // Whole history, read once for both the provenance and ledger phases; never persisted.
  const ledger = gatherLedgerInputs(opts.sessionsDir, { projectSlug: traceSlugFor(opts.memoryDir, opts.repoRoot) });
  // Index-drift and verifier-census facts (git and stat, read-only; withheld
  // index lines and memories never reach a git argument or a re-read).
  const indexDriftFacts = opts.repoRoot ? gatherIndexDriftFacts(opts.repoRoot, { index, indexRaw, docs }, withheld, { ownRepo: 'Tibsfox/gsd-skill-creator' }) : null;
  const verifierFacts = opts.repoRoot ? gatherVerifierFacts(opts.repoRoot, opts.memoryDir, docs, withheld) : undefined;
  const decisions = scrubDecisionsWithheld(gatherDecisions(opts.outDir), withheld) ?? {};
  // The runtime memory's own dream passes, if it has logged any (counts and reasons only, so no scrub is needed).
  const runtimePasses = opts.repoRoot ? readRuntimePasses(join(opts.repoRoot, '.planning', 'memory', DREAM_PASS_LOG_FILE)) : [];
  const srcTerms = opts.repoRoot ? gatherSrcTerms(opts.repoRoot) : new Set<string>();
  // Self-improvement inputs, each behind its kill switch (DREAM_SI_FLAGS). Read here, never written:
  // only `dream judge` writes the verdict ledger and log, and only the improvement tools append attempts.
  const si = readSiSwitches(opts.config);
  let verdictLogText = '';
  let verdictLedger: FindingVerdicts = {};
  if (!si.disableVerdictIntegrity) {
    try { verdictLogText = readFileSync(join(opts.outDir, VERDICT_LOG), 'utf8'); } catch { /* no history yet */ }
    verdictLedger = gatherVerdicts(opts.outDir);
  }
  const verdictIntegrity = si.disableVerdictIntegrity ? undefined : {
    logText: verdictLogText,
    ledger: verdictLedger,
    engineByDream: new Map(previous.filter((r) => typeof r.engineVersion === 'string').map((r) => [r.dreamId, r.engineVersion as string] as const)),
    currentEngine: ENGINE_VERSION,
  };
  let attempts: AttemptRecord[] = [];
  let attemptErrors = 0;
  if (opts.repoRoot && !si.disableImprovement) {
    try {
      const read = readAttempts(join(opts.repoRoot, DEFAULT_ATTEMPTS_PATH));
      attempts = read.records;
      attemptErrors = read.errors.length;
    } catch {
      warnings.push('attempt ledger ' + DEFAULT_ATTEMPTS_PATH + ' could not be read: the dream carries no attempts');
    }
  }
  // Hashes only (fingerprint.ts): no memory id, path or text reaches the record.
  const fingerprint: DreamFingerprint = {
    memory: memoryFingerprint(docs, indexRaw),
    sessions: sessionsFingerprint(opts.sessionsDir),
    ...(opts.repoRoot ? (() => { const h = repoHeadOf(opts.repoRoot as string); return h ? { repoHead: h } : {}; })() : {}),
    // rawSeeds, not seeds: git ages are relative to now, so they change every dream.
    inputs: inputsWithSelfImprovement(
      inputsFingerprint({ decisions, seeds: rawSeeds, srcTerms, full: opts.full, config: opts.config ?? null, ...(opts.sessionFacts?.length ? { transcripts: opts.sessionFacts.map((f) => [f.sessionId, f.turnsRead, f.memoryReads.length, f.memoryWrites.length, f.corrections.length]) } : {}), ...(runtimePasses.length ? { runtimePasses: runtimePasses.map((p) => [p.now, p.fired, p.committed, p.counts.merged, p.facts.refused]) } : {}) }),
      // A new verdict (one more log line), a ledger change without one (a migrate, a hand edit) or a new attempt
      // changes the hash; absent parts leave it as it was.
      {
        verdictLogLines: verdictLogText.split('\n').filter((l) => l.trim() !== '').length,
        verdictLedger: verdictLedgerDigest(verdictLedger),
        attemptIds: attempts.map((a) => a.id),
        attemptParseErrors: attemptErrors,
        disabled: (Object.keys(DREAM_SI_FLAGS) as (keyof DreamSiSwitches)[]).filter((k) => si[k]).map((k) => DREAM_SI_FLAGS[k]),
      },
    ),
  };
  // Sweep-aware dates (clock.ts): a bulk re-stamp of many memories at once does not make them new.
  // Body digests let it keep the date of a memory whose content really changed inside a sweep.
  const clock = sweepAwareDates(docs.map((d) => ({ id: d.id, modifiedMs: d.modifiedMs, bodyHash: bodyHashOf(d.body) })), previous.filter((r) => !isStubRecord(r)).map((r) => ({ now: r.now, memories: r.memories })));
  const datedDocs = clock.adjusted.size ? docs.map((d) => (clock.adjusted.has(d.id) ? { ...d, modifiedMs: clock.adjusted.get(d.id)! } : d)) : docs;
  const rawRecord = runDreamSession({
    dreamId: dreamIdFor(opts.now),
    now: opts.now,
    lastDreamTs,
    docs: datedDocs,
    index,
    signals: [...sessions.signals, ...factsToSignals(opts.sessionFacts ?? []).filter((s) => s.t >= sinceMs)],
    sessionsSinceLast: sessions.sessionsSinceLast,
    recentOutcomes: sessions.recentOutcomes,
    full: opts.full,
    sourceLabel: opts.sourceLabel,
    seeds,
    ...(repoFacts ? { repoFacts } : {}),
    ...(opts.repoRoot && opts.survey !== false ? { project: gatherProject(opts.repoRoot, opts.now) } : {}),
    srcTerms,
    decisions,
    ideaHistory: ideaHistory(previous),
    traceEvents: ledger.traceEvents,
    ...(opts.sessionFacts?.length ? { transcriptEvents: factsToTraceEvents(opts.sessionFacts) } : {}),
    ledgerSignals: ledger.ledgerSignals,
    toolCalls: ledger.toolCalls,
    recordedOutcomes: ledger.recordedOutcomes,
    wrapperCalls: ledger.wrapperCalls,
    cutCommands: ledger.cutCommands,
    ...(opts.repoRoot ? { cueInjections: gatherCueInjections(opts.repoRoot) } : {}),
    indexRaw,
    ...(indexDriftFacts ? { indexDriftFacts } : {}),
    ...(verifierFacts ? { verifierFacts } : {}),
    tracedDays: [...new Set([...gatherTraceDays(opts.sessionsDir), ...transcriptDays(opts.sessionFacts ?? [])])].sort(),
    ...(runtimePasses.length ? { runtimePasses } : {}),
    ...(verdictIntegrity ? { verdictIntegrity } : {}),
    ...(attempts.length > 0 || attemptErrors > 0 ? { improvementAttempts: attempts, improvementParseErrors: attemptErrors } : {}),
  }, { ...(opts.config ?? {}), ...si });
  if (clock.sweeps.length) {
    rawRecord.deviations.push('Memory dates: ' + clock.sweeps.map((s) => s.size + ' memories re-stamped together at ' + new Date(s.at).toISOString().slice(0, 16) + 'Z').join('; ') +
      ' (bulk metadata passes, clock.ts). ' + clock.adjusted.size + ' memories are dated by their last date before the sweep, so the timeline, perishability and momentum do not count them as new writes.' +
      (clock.editedInSweep ? ' ' + clock.editedInSweep + ' memories stamped in a sweep keep their new date because their body changed.' : ''));
  }
  // Scrubbed once, here: dry-run --json, data/*.json and the wiki all see the same record.
  const fullRecord: DreamSessionRecord = { ...scrubDreamRecord(rawRecord, withheld), fingerprint, engineVersion: ENGINE_VERSION };
  // A re-run with the same `now` replaces its own record: never stub against it.
  const match = opts.force ? undefined : unchangedSince(previous.filter((r) => r.dreamId !== fullRecord.dreamId), fingerprint, opts);
  const record = match ? stubRecord(fullRecord, match) : fullRecord;
  const unchanged = match ? { unchangedSince: match } : {};
  if (opts.dryRun) return { record: fullRecord, outDir: opts.outDir, filesWritten: 0, previousSessions: previous.length, warnings, rescrubbed: 0, ...unchanged };
  const rescrubbed = rescrubData(opts.outDir, withheld);
  const dataPath = join(opts.outDir, 'data', sessionSlug(record.dreamId) + '.json');
  mkdirSync(dirname(dataPath), { recursive: true });
  writeFileSync(dataPath, JSON.stringify(record, null, 2) + '\n');
  const probes = { signals: gatherSessions(opts.sessionsDir, { sinceMs: 0, lastDreamTs: 0, repoRoot: opts.repoRoot }).signals, commits: opts.repoRoot ? gatherCommits(opts.repoRoot) : [] };
  const n = writeWiki(opts.outDir, [...previous.filter((r) => r.dreamId !== record.dreamId), record], opts.repoRoot, docs, { index, warn: (m) => warnings.push(m), probes, now: opts.now });
  return { record, outDir: opts.outDir, filesWritten: n + 1, previousSessions: previous.length, warnings, rescrubbed, ...unchanged };
}

/**
 * The dreamId of the latest full (non-stub) record when this dream's
 * fingerprint and engine version match it, else undefined. Never matches
 * under a config override (the override is not persisted in the record).
 */
export function unchangedSince(previous: readonly DreamSessionRecord[], fingerprint: DreamFingerprint, opts: Pick<RunDreamOptions, 'config' | 'full'> = {}): string | undefined {
  if (opts.config && Object.keys(opts.config).length > 0) return undefined;
  const last = [...previous].filter((r) => !isStubRecord(r)).sort((a, b) => b.now - a.now)[0];
  if (!last || last.engineVersion !== ENGINE_VERSION) return undefined;
  if ((opts.full === true) !== (last.full === true)) return undefined;
  return sameFingerprint(last.fingerprint as DreamFingerprint | undefined, fingerprint) ? last.dreamId : undefined;
}

/**
 * The stub saved instead of a full record when inputs and engine are
 * unchanged: header fields, gate and counts of this dream, no phases,
 * memories, deviations or ideas, and stubOf naming the earlier record.
 */
export function stubRecord(r: DreamSessionRecord, stubOf: string): DreamSessionRecord {
  return {
    schema: 1, dreamId: r.dreamId, now: r.now, lastDreamTs: r.lastDreamTs, full: r.full, sourceLabel: r.sourceLabel,
    gate: r.gate, counts: r.counts, phases: [], memories: [], deviations: [],
    ...(r.fingerprint ? { fingerprint: r.fingerprint } : {}), engineVersion: r.engineVersion ?? ENGINE_VERSION, stubOf,
  };
}

// ---------------------------------------------------------------------------
// Session agendas (<outDir>/agenda/<agenda-id>.json), see agenda.ts
// ---------------------------------------------------------------------------

/** Every saved agenda, oldest first. A file that does not parse as an agenda is skipped. */
export function readAgendas(outDir: string): DreamAgenda[] {
  const dir = join(outDir, 'agenda');
  if (!existsSync(dir)) return [];
  const out: DreamAgenda[] = [];
  for (const f of readdirSync(dir).filter((x) => /^agenda-.*\.json$/.test(x)).sort()) {
    try {
      const v = JSON.parse(readFileSync(join(dir, f), 'utf8')) as DreamAgenda;
      if (v && v.schema === 1 && typeof v.id === 'string' && Array.isArray(v.items) && Array.isArray(v.stations)) out.push(v);
    } catch { /* not an agenda */ }
  }
  return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** Save an agenda as <outDir>/agenda/<id>.json via a temp file and rename. */
export function writeAgenda(outDir: string, a: DreamAgenda): string {
  const dir = join(outDir, 'agenda');
  mkdirSync(dir, { recursive: true });
  const p = join(dir, a.id.replace(/[^A-Za-z0-9._-]/g, '-') + '.json');
  const tmp = p + '.tmp-' + process.pid;
  writeFileSync(tmp, JSON.stringify(a, null, 2) + '\n', 'utf8');
  renameSync(tmp, p);
  return p;
}
