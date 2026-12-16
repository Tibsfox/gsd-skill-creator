/**
 * The dream session: one offline, advisory pass over the memory directory and
 * the session streams, composed from the existing pure memory modules.
 *
 * Phases (each cites what it takes, from docs/research/memory-systems-2025-2026):
 *
 *   0. Gate             shouldDream: every S = 10 sessions or a failure spike
 *                       (arXiv 2610.25561). The CLI dreams on demand anyway and
 *                       records the verdict.
 *   1. Hypnagogia       Index and store audit: orphans, dangling index lines,
 *                       unwritten [[links]], missing frontmatter, index budget
 *                       (arXiv 2609.05510 health gate, 2607.26637 curation).
 *   2. NREM replay      runDreamPass over the store with description probes:
 *                       failure clusters become pending lesson candidates,
 *                       predictable records become redundancy candidates, and
 *                       the probe gate refuses a plan that loses a name-term
 *                       probe answer. A merge is also refused when its text
 *                       drops or changes a number, date, path, version,
 *                       identifier or negation of a source (presence is
 *                       judged, not meaning), and a null-store control
 *                       counts the probes that can detect the loss of their
 *                       own memory
 *                       (arXiv 2605.20616, 2610.25561, 2611.07631, 2603.18718,
 *                       2608.11775, 2608.20664, 2611.39784).
 *   3. Echo scan        Near-duplicate provenance families; serve one per
 *                       family, merge only under keep-every-fact
 *                       (arXiv 2610.17763, 2607.26637).
 *   4. Perishability    ScrubJay type-conditioned decay on each memory's age;
 *                       low-utility memories are flagged for re-verification,
 *                       never deleted, and split by structural load: linked
 *                       from several memories, linked from none, or already
 *                       superseded (arXiv 2608.04746, 2605.06527, 2604.12034,
 *                       2609.32049).
 *   5. REM              Cross-domain recombination proposals, scored against a
 *                       shuffled-partner control (arXiv 2607.16256).
 *   6. Session replay   Recurring corrections and gaps since the last dream,
 *                       checked against the store: an uncovered theme is a
 *                       lesson candidate for lesson-admission-gate; recurring
 *                       friction hotspots are listed with evidence pointers
 *                       (arXiv 2610.24453, 2608.05784, 2611.14326, 2606.24428).
 *
 *   Emission order of the 19 phases (the about page's ABOUT_STAGES in wiki.ts
 *   is the operator-facing copy): index-audit, authority (origin and authority
 *   labels, 2608.01679, 2610.20927, 2605.28009), index-drift (only when index
 *   drift facts and the raw index are given, 2609.05510), verifier-census
 *   (only when verifier facts are given), replay, echo, provenance (only when
 *   tool traces exist, 2612.03740, 2611.02912), perishability, rem,
 *   session-replay, thresholds (echo and cluster threshold sensitivity),
 *   ledger (four-column ledger, only when signals or traces exist,
 *   2608.31057), index-promotion (only when tool traces and the raw index
 *   exist), runtime-passes (only when the runtime memory has logged dream
 *   passes, 2609.33013), verdict-integrity (only when verdict inputs are
 *   given, verdict-integrity.ts: 2612.23467, 2505.22954, 2611.38501),
 *   memory-worth (only when tool traces and recorded session outcomes exist,
 *   src/memory/worth-report.ts: 2604.12007, 2610.26453, 2609.29144,
 *   2509.26354), improvement (only when run.ts gathered attempts or bad lines
 *   from the self-improvement ledger, improvement-phase.ts: 2612.12732,
 *   2505.22954, 2503.13657), survey (project areas), lucid (exploration
 *   ideas, with the idea-archive summary of idea-archive.ts merged into its
 *   stats and findings, computed over the ideas the record's scrub keeps:
 *   2505.22954, 2612.12732, 2607.22375, 2604.24372; those four papers are
 *   not in the lucid phase's paper list, see IDEA_ARCHIVE_PAPERS). The four
 *   phases before verdict-integrity rest on the dream-wiki experiment notes
 *   named in ABOUT_STAGES (local notes, not in the repository); ABOUT_STAGES
 *   does not list verdict-integrity, memory-worth or improvement yet. The numbered list
 *   above is the original narrative order, not the emission order.
 *
 *   Kill switches (DreamSessionConfig, all false by default, set by run.ts
 *   from feature flags): disableVerdictIntegrity, disableMemoryWorth and
 *   disableIdeaArchive each drop their output; disableImprovement drops the
 *   improvement phase (improvement-phase.ts: 2612.12732, 2505.22954,
 *   2503.13657), emitted after memory-worth whenever run.ts gathered
 *   attempts or bad lines from the self-improvement ledger.
 *
 * Advisory only: nothing here writes to a store. Pure and deterministic: no
 * IO, no clock, randomness only from a PRNG seeded by the dream id.
 *
 * @module dream/session
 */

import type { MemoryEntry } from '../types/memory.js';
import {
  runDreamPass,
  shouldDream,
  proposeRecombinations,
  checkProbes,
  type DreamProbe,
  type DreamRecord,
  type TokenCache,
} from '../memory/dream-pass.js';
import { tokenize, keywordRelevance } from '../memory/scorer.js';
import {
  classifyPerishability,
  perishableUtility,
  PERISHABILITY_FALLBACK,
  type PerishabilityLabel,
} from '../memory/lifecycle-policy.js';
import { isWithheldText, withheldIdsOf } from './memory-docs.js';
import { scrubDreamRecord, withheldMatcher } from './privacy.js';
import { runIdeation, type IdeaEntry, type IdeaSeed } from './ideation.js';
import { surveyProject } from './survey.js';
import { phaseAuthority, memoryEdges } from './authority.js';
import { detectResolution } from './resolution.js';
import { brainstormIdeas } from './brainstorm-bridge.js';
import { phaseProvenance, sweepSessions, DEFAULT_PROVENANCE_CONFIG } from './provenance.js';
import { phaseLedger, isAutomatic } from './ledger.js';
import type { TraceEvent } from './trace-events.js';
import { phaseIndexDrift } from './index-drift.js';
import { verifierCensus } from './verifier-census.js';
import { indexPromotion } from './index-promotion.js';
import { thresholdSensitivity } from './threshold-sensitivity.js';
import { bodyHashOf } from './verdicts.js';
import { phaseRuntimePasses } from './runtime-passes.js';
import { bulkPassLine, sweepCensus, writeBursts, type SweepCensus } from './sweeps.js';
import { verdictIntegrityPhase } from './verdict-integrity.js';
import { ideaArchiveSummary } from './idea-archive.js';
import { improvementPhase } from './improvement-phase.js';
// worth-report imports retrievedIdsFrom from this module: the cycle is safe
// because neither module uses the other's exports at load time.
import { worthCounters, worthReport } from '../memory/worth-report.js';

/** Stem of the live session's trace: no stream, and a dream run in it reads every memory file. */
const LIVE_SESSION = 'current';

/**
 * Memory touches for the "which memories did sessions open" phases: trace
 * events before the transcripts' coverage starts, then transcript events
 * (complete: every session, not only observe sessions). Without transcript
 * events this is the trace list unchanged. Exported for tests.
 */
export function memoryTouchEvents(input: Pick<DreamSessionInput, 'traceEvents' | 'transcriptEvents'>): TraceEvent[] | undefined {
  const tx = input.transcriptEvents;
  if (!tx || tx.length === 0) return input.traceEvents;
  const coverStart = tx.reduce((m, e) => Math.min(m, e.t), Number.POSITIVE_INFINITY);
  return [...(input.traceEvents ?? []).filter((e) => e.t < coverStart), ...tx];
}
import type {
  DreamFinding,
  DreamPhase,
  DreamSessionInput,
  DreamSessionRecord,
  MemoryDoc,
  MemoryNote,
  PaperRef,
  SessionSignal,
} from './types.js';

// ─── Configuration ───────────────────────────────────────────────────────────

/** Session configuration. Values marked CHOSEN have no paper source. */
export interface DreamSessionConfig {
  /** CHOSEN: dream-pass region cap in words, raised from 4000 so a whole memory directory fits. */
  maxRegionTokens: number;
  /** CHOSEN: dream-pass cluster threshold, raised from 0.1 (over-merges full markdown bodies). */
  clusterThreshold: number;
  /**
   * Dream-pass evokeTau: the Jaccard at which an outside memory counts as a
   * neighbour that predicts a region memory (the prediction-residue arm).
   * Kept at the dream-pass default 0.7 after calibration on 2026-12-10 with the
   * engine's tokenize over docText: on 377 visible memories the highest
   * pairwise Jaccard is 0.42, and all 54 pairs at or above 0.3 are siblings in
   * one release series (NASA degree notes, ship notes, monthly campaigns),
   * checked against the series lists rather than sampled. They hold distinct
   * facts and are not duplicates. A lower tau would propose dropping those siblings as
   * "predictable", which is wrong; series siblings are handled by rollup
   * memories instead. Override per run only for a store with real duplicates.
   */
  evokeTau: number;
  /** CHOSEN: Jaccard at which two memories are one provenance family. */
  echoThreshold: number;
  /** CHOSEN: perishable utility below which a memory is flagged for re-verification. */
  staleUtility: number;
  /** CHOSEN: MEMORY.md line budget. */
  indexLineBudget: number;
  /** CHOSEN: replay window on a first dream, ms. */
  firstReplayWindowMs: number;
  /** CHOSEN: Jaccard for clustering correction and gap labels. */
  signalClusterThreshold: number;
  /** CHOSEN: keyword relevance at which a memory covers a replayed theme. */
  coverThreshold: number;
  /** CHOSEN: sessions a friction pattern must span to be a hotspot. */
  hotspotMinSessions: number;
  /** CHOSEN: most friction hotspots listed, so mechanical findings cannot crowd out corrections and gaps. */
  maxHotspots: number;
  maxProposals: number;
  maxListed: number;
  /** Kill switch (flag dream_verdict_integrity_disabled): no verdict-integrity phase. */
  disableVerdictIntegrity: boolean;
  /** Kill switch (flag dream_memory_worth_disabled): no memory-worth phase. */
  disableMemoryWorth: boolean;
  /** Kill switch (flag dream_idea_archive_disabled): no idea-archive stats or findings in the lucid phase. */
  disableIdeaArchive: boolean;
  /**
   * Kill switch (flag dream_improvement_phase_disabled): no improvement phase,
   * even when improvementAttempts are given. run.ts also gathers no attempts
   * when it is set.
   */
  disableImprovement: boolean;
}

export const DEFAULT_SESSION_CONFIG: Readonly<DreamSessionConfig> = Object.freeze({
  maxRegionTokens: 250_000,
  clusterThreshold: 0.12,
  evokeTau: 0.7,
  echoThreshold: 0.35,
  staleUtility: 0.1,
  indexLineBudget: 200,
  firstReplayWindowMs: 30 * 86_400_000,
  signalClusterThreshold: 0.3,
  coverThreshold: 0.6,
  hotspotMinSessions: 3,
  maxHotspots: 5,
  maxProposals: 12,
  maxListed: 25,
  disableVerdictIntegrity: false,
  disableMemoryWorth: false,
  disableIdeaArchive: false,
  disableImprovement: false,
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Failure vocabulary for the outcome heuristic on feedback memories. */
const FAILURE_VOCAB = /\b(gotcha|footgun|flake|flaky|fail(?:s|ed|ure)?|broke|broken|bug|trip(?:s|ped)?|clobber\w*|regress\w*)\b/i;

function jaccard(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / (a.size + b.size - inter);
}

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** FNV-1a 32-bit, for seeding. */
function hash32(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 PRNG. */
function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function docText(d: MemoryDoc): string {
  return d.name + '\n' + d.description + '\n' + d.body;
}

/** Corpus document frequency, for distinctiveness ranking. */
type DocFreq = { df: ReadonlyMap<string, number>; n: number };

function docFreq(texts: readonly string[]): DocFreq {
  const df = new Map<string, number>();
  for (const t of texts) for (const w of tokenize(t)) df.set(w, (df.get(w) ?? 0) + 1);
  return { df, n: texts.length };
}

/**
 * Terms present in at least half the members, ranked by share of members
 * times inverse document frequency in the corpus, so generic words sink.
 */
function sharedTerms(texts: readonly string[], corpus: DocFreq, limit = 10): string[] {
  const count = new Map<string, number>();
  for (const t of texts) for (const w of tokenize(t)) count.set(w, (count.get(w) ?? 0) + 1);
  const need = Math.max(2, Math.ceil(texts.length / 2));
  const score = (w: string, c: number) => (c / texts.length) * Math.log((corpus.n + 1) / ((corpus.df.get(w) ?? 0) + 1));
  return [...count.entries()]
    .filter(([w, c]) => c >= need && w.length > 3 && !/^[\d-]+$/.test(w) && !w.startsWith('-'))
    .map(([w, c]) => [w, score(w, c)] as const)
    .sort((a, b) => b[1] - a[1] || cmp(a[0], b[0]))
    .slice(0, limit)
    .map(([w]) => w);
}

/**
 * Replace absolute per-user prefixes with ~ so no user path is shown: home
 * directories (/home, /Users, C:\Users) and per-user mount points (/media,
 * /run/media, /mnt), whose second segment is the user or volume name. Only
 * a path that starts there is touched: relative paths and URL paths such as
 * docs/media/x or ../home/y are left as they are.
 */
export function scrubHomePaths(s: string): string {
  return s.replace(/(?<![\w.~-])(?:\/home|\/Users|\/run\/media|\/media|\/mnt|[A-Za-z]:[\\/]Users)[\\/][^\\/\s"'`)]+/g, '~');
}

function fmtDays(ms: number): string {
  return (ms / 86_400_000).toFixed(1) + ' d';
}

// ─── Phase 1: index audit ────────────────────────────────────────────────────

function phaseIndexAudit(input: DreamSessionInput, docs: MemoryDoc[], cfg: DreamSessionConfig): DreamPhase {
  const findings: DreamFinding[] = [];
  const ids = new Set(input.docs.map((d) => d.id));
  const visible = new Set(docs.map((d) => d.id));
  const index = input.index;
  let orphanCount = 0;
  if (!index) {
    findings.push({
      id: 'index-0', title: 'No MEMORY.md index', severity: 'attention',
      detail: 'The memory directory has no MEMORY.md, so no memory is always loaded.',
      memoryIds: [], evidence: [], action: 'Create a MEMORY.md with one line per memory.',
    });
  } else {
    const indexed = new Set(index.entries.map((e) => e.file));
    const dangling = index.entries.filter((e) => !ids.has(e.file));
    for (const e of dangling) {
      const title = e.flagged || isWithheldText(e.title) || isWithheldText(e.file) ? '(withheld)' : e.title;
      findings.push({
        id: 'index-' + findings.length, severity: 'attention',
        title: 'Index line points at a missing file',
        detail: 'MEMORY.md line ' + e.line + ' links "' + title + '" to a file that does not exist.',
        memoryIds: [], evidence: ['MEMORY.md:' + e.line],
        action: 'Fix the link or remove the line; a dangling index line is a silent failure (2609.05510).',
      });
    }
    const orphans = docs.filter((d) => !indexed.has(d.id)).map((d) => d.id).sort(cmp);
    orphanCount = orphans.length;
    if (orphans.length > 0) {
      findings.push({
        id: 'index-' + findings.length, severity: 'review',
        title: orphans.length + ' memories are not in the index',
        detail: 'These files are read only when an agent chooses to open them. Some are reachable through [[links]] from indexed memories.',
        memoryIds: orphans, evidence: [],
        action: 'Index the load-bearing ones or link them from an indexed memory; leave the rest as on-demand detail.',
      });
    }
    if (index.lineCount > cfg.indexLineBudget) {
      findings.push({
        id: 'index-' + findings.length, severity: 'attention',
        title: 'MEMORY.md is over its line budget',
        detail: 'MEMORY.md has ' + index.lineCount + ' lines against a budget of ' + cfg.indexLineBudget + '; lines past the budget may not be loaded.',
        memoryIds: [], evidence: ['MEMORY.md'],
        action: 'Move detail into topic files and keep one short line per memory.',
      });
    }
  }
  const names = new Set<string>();
  for (const d of input.docs) { names.add(d.name); names.add(d.id); names.add(d.id.replace(/\.md$/, '')); }
  // A link such as [[sub-agent-dispatch-discipline.md]] can name a repository
  // file and not a memory. With the repo paths at hand (verifier facts), a link
  // that carries a file extension and resolves to a tracked or untracked repo
  // file is counted apart and is not an unwritten memory. A link with a
  // directory must match a whole path; a bare file name matches by base name.
  const repoPaths = input.verifierFacts?.paths;
  const repoBase = new Set<string>();
  if (repoPaths) for (const p of repoPaths) repoBase.add(p.slice(p.lastIndexOf('/') + 1));
  const isRepoFile = (l: string) => repoPaths !== undefined && /\.[A-Za-z0-9]{1,5}$/.test(l) &&
    (l.includes('/') ? repoPaths.has(l.replace(/^\.\//, '')) : repoBase.has(l));
  const repoLinks = new Set<string>(); // distinct targets, the unit of 'unwritten links'
  const unwritten = new Map<string, string[]>();
  for (const d of docs) {
    for (const l of d.links) {
      if (names.has(l) || isWithheldText(l)) continue;
      if (isRepoFile(l)) { repoLinks.add(l); continue; }
      const list = unwritten.get(l) ?? [];
      list.push(d.id);
      unwritten.set(l, list);
    }
  }
  for (const [slug, from] of [...unwritten.entries()].sort((a, b) => b[1].length - a[1].length || cmp(a[0], b[0])).slice(0, cfg.maxListed)) {
    findings.push({
      id: 'index-' + findings.length, severity: 'info',
      title: 'Unwritten link target [[' + slug + ']]',
      detail: 'Linked from ' + from.length + ' memor' + (from.length === 1 ? 'y' : 'ies') + ' but no memory has this name yet.',
      memoryIds: [...new Set(from)], evidence: [],
      action: 'Write the memory if it is worth having, or point the link at an existing one.',
    });
  }
  const missing = docs.filter((d) => d.missingFields.length > 0);
  if (missing.length > 0) {
    findings.push({
      id: 'index-' + findings.length, severity: 'review',
      title: missing.length + ' memories lack frontmatter fields',
      detail: 'Missing name, description or type makes a memory hard to recall by description.',
      memoryIds: missing.map((d) => d.id), evidence: [],
      action: 'Add the missing fields.',
    });
  }
  return {
    id: 'index-audit', title: 'Index and store audit', stage: 'Hypnagogia',
    summary: 'Checks that every always-loaded pointer resolves and that the store is reachable, before any consolidation.',
    papers: [
      { arxiv: '2609.05510', use: 'Memory as infrastructure: health checks that make every failure visible, none silent.' },
      { arxiv: '2607.26637', use: 'Filesystem memory: organization buys search economy; maintain the whole store, keep every fact.' },
    ],
    findings,
    stats: {
      'memories': input.docs.length,
      'indexed lines': index ? index.entries.length : 0,
      'not indexed': orphanCount,
      'unwritten links': unwritten.size,
      'links to repository files': repoLinks.size,
      'index lines': index ? index.lineCount : 0,
    },
  };
}

// ─── Phase 2: NREM replay (dream pass) ───────────────────────────────────────

function buildProbes(docs: MemoryDoc[]): DreamProbe[] {
  const df = new Map<string, number>();
  const sets = docs.map((d) => tokenize(docText(d)));
  for (const s of sets) for (const t of s) df.set(t, (df.get(t) ?? 0) + 1);
  const probes: DreamProbe[] = [];
  docs.forEach((d, i) => {
    if (d.description.trim().length === 0) return;
    const own = sets[i];
    const cands = [...tokenize(d.name)].filter((t) => t.length >= 4 && own.has(t) && !/^\d+$/.test(t));
    cands.sort((a, b) => (df.get(a) ?? 0) - (df.get(b) ?? 0) || cmp(a, b));
    const answer = cands.slice(0, 2);
    if (answer.length === 0) return;
    probes.push({ id: 'probe:' + d.id, question: d.description, answer: answer.join(' ') });
  });
  return probes;
}

/**
 * Older memories read since the last dream, for the "retrieved" half of the
 * dream-pass region (2605.20616: region = new writes plus retrieved older
 * entries). A retrieval is a Read of, or a Bash command naming, a memory
 * file in a session trace after `sinceMs`; writes are not retrievals (a
 * write already makes the memory new). The live session (a dream reads
 * every file) is skipped. Trace basenames map to visible doc ids; withheld
 * and unknown files are dropped, so no withheld id reaches the pass. Sorted.
 */
export function retrievedIdsFrom(
  events: readonly Pick<TraceEvent, 'sessionId' | 't' | 'tool' | 'memoryFile'>[],
  docs: readonly Pick<MemoryDoc, 'id'>[],
  sinceMs: number,
  withheldIds: ReadonlySet<string> = new Set(),
): string[] {
  const base = (id: string) => id.split('/').pop() ?? id;
  const withheldBase = new Set([...withheldIds].map(base));
  const byBase = new Map<string, string>();
  for (const d of docs) if (!withheldIds.has(d.id) && !withheldBase.has(base(d.id)) && !isWithheldText(d.id)) byBase.set(base(d.id), d.id);
  const out = new Set<string>();
  for (const e of events) {
    if (e.sessionId === LIVE_SESSION || !(e.t > sinceMs)) continue;
    if (e.tool !== 'Read' && e.tool !== 'Bash') continue;
    const id = byBase.get(base(e.memoryFile));
    if (id !== undefined) out.add(id);
  }
  return [...out].sort(cmp);
}

/** Older memories read since the last dream (empty on a full dream, whose region is already everything). */
function replayRetrievedIds(input: DreamSessionInput, docs: readonly MemoryDoc[], withheldIds: ReadonlySet<string>): string[] {
  return input.full ? [] : retrievedIdsFrom(memoryTouchEvents(input) ?? [], docs as MemoryDoc[], input.lastDreamTs, withheldIds);
}

function phaseReplay(input: DreamSessionInput, docs: MemoryDoc[], cfg: DreamSessionConfig, withheldIds: ReadonlySet<string> = new Set()): DreamPhase {
  // A memory that another memory declares it supersedes (frontmatter supersedes:) already has
  // its consolidation. It stays on disk as a record and is not a candidate for a new rule:
  // on 2026-12-10 two merged pairs came straight back as failure clusters of survivor and source.
  const superseded = new Set<string>();
  for (const d of docs) for (const s of d.declared?.supersedes ?? []) superseded.add(s.endsWith('.md') ? s : s + '.md');
  let supersededLeftOut = 0;
  const records: DreamRecord[] = docs.map((d) => {
    const entry: MemoryEntry = {
      id: d.id, content: docText(d), ts: d.modifiedMs,
      alpha: 1, beta: 1, gamma: d.type === 'feedback' ? 0.5 : 0.25, score: 0.5,
    };
    const failureText = d.type === 'feedback' && FAILURE_VOCAB.test(d.description + ' ' + d.body);
    const failure = failureText && !superseded.has(d.id);
    if (failureText && !failure) supersededLeftOut++;
    return { entry, outcome: failure ? 'failure' : 'neutral', domain: d.type, context: d.type };
  });
  const probes = buildProbes(docs);
  // Null-store control. A check is only evidence if it passes on the reference and fails on
  // a null (2611.39784 validates its graders that way). For a description probe the null is
  // the store without the probe's own memory: if the probe is still answerable there, another
  // memory holds its answer terms and the probe cannot detect that its memory was lost.
  const allEntries = records.map((r) => r.entry);
  const probeCache: TokenCache = new Map();
  let guarding = 0;
  // Counted apart: a probe no memory answers even on the full store says nothing either way.
  let unanswerableProbes = 0;
  for (const p of probes) {
    const own = p.id.replace(/^probe:/, '');
    const r = checkProbes([p], allEntries, allEntries.filter((e) => e.id !== own), undefined, probeCache).results[0];
    if (!r || !r.before) unanswerableProbes++;
    else if (r.lost) guarding++;
  }
  const lastPassTs = input.full ? 0 : input.lastDreamTs;
  // Older memories read since the last dream join the region (a full dream's region is already everything).
  const retrievedIds = replayRetrievedIds(input, docs, withheldIds);
  // Why 'redundant' (the prediction-residue arm) stays 0 on this store, measured 2026-12-10:
  // (1) a --full dream puts every memory in the region, so nothing is "outside" to predict
  //     from, the expectation is empty and every residue is 1;
  // (2) an incremental dream predicts from outside neighbours with Jaccard >= evokeTau
  //     (cfg.evokeTau, 0.7; see DreamSessionConfig.evokeTau), but whole markdown bodies never get
  //     that close: the echo phase's max pairwise Jaccard is 0.42 on 377 visible memories.
  //     So the expectation is again empty (nearest-neighbour Jaccard: median 0.19, p90 0.33).
  //     Not a code bug: evokeTau suits short records. At 0.3, 44 of 377 would fall below
  //     minResidue before the probe check; lowering it is a calibration decision, not made here.
  const pass = () => runDreamPass(records, {
    passId: input.dreamId, now: input.now, lastPassTs, retrievedIds,
    sessionsSinceLast: input.sessionsSinceLast, recentOutcomes: input.recentOutcomes,
    probes, force: true,
  }, { maxRegionTokens: cfg.maxRegionTokens, clusterThreshold: cfg.clusterThreshold, evokeTau: cfg.evokeTau });
  // The probe gate refuses the whole plan when any answer is lost. Hold back
  // the failure memories whose probes were lost (they stay as they are) and
  // re-plan the rest, at most three times; the gate itself is unchanged.
  let res = pass();
  const heldBack: string[] = [];
  for (let attempt = 0; attempt < 3 && res.fired && !res.committed; attempt++) {
    const lost = new Set(res.probeReport.lostIds.map((p) => p.replace(/^probe:/, '')));
    let changed = false;
    for (const r of records) {
      if (r.outcome === 'failure' && lost.has(r.entry.id)) { r.outcome = 'neutral'; heldBack.push(r.entry.id); changed = true; }
    }
    if (!changed) break;
    res = pass();
  }

  const byId = new Map(docs.map((d) => [d.id, d] as const));
  const corpus = docFreq(docs.map(docText));
  const findings: DreamFinding[] = [];
  // Link targets as memory ids, to see whether one member of a family already points at all the others.
  const linkId = new Map<string, string>();
  for (const d of docs) { linkId.set(d.name, d.id); linkId.set(d.id, d.id); linkId.set(d.id.replace(/\.md$/, ''), d.id); }
  for (const rule of res.rules) {
    const texts = rule.sourceIds.map((id) => docText(byId.get(id) as MemoryDoc));
    const terms = sharedTerms(texts, corpus);
    // Shown in the detail only: a link to every other member is a sign of a shared rule, not proof of one.
    const hubs = rule.sourceIds.length < 3 ? [] : rule.sourceIds.filter((id) => {
      const linked = new Set((byId.get(id) as MemoryDoc).links.map((l) => linkId.get(l)));
      return rule.sourceIds.every((o) => o === id || linked.has(o));
    });
    findings.push({
      id: 'replay-' + findings.length, severity: 'review',
      title: 'Failure cluster of ' + rule.sourceIds.length + ' feedback memories' + (terms.length ? ': ' + terms.slice(0, 4).join(', ') : ''),
      detail: 'These failure-bearing memories share the terms ' + (terms.join(', ') || '(none above threshold)') +
        '. Instability ' + rule.instability.toFixed(2) + ' (share of similar successes); level ' + rule.level + '.' +
        (hubs.length > 0 ? ' ' + hubs.map((h) => h.replace(/\.md$/, '')).join(' and ') + (hubs.length === 1 ? ' links' : ' each link') + ' to every other member: if it states their shared rule, there is nothing left to merge here.' : ''),
      memoryIds: [...rule.sourceIds], evidence: [],
      action: 'Pending, unverified. Shared terms make this a topic family, which is not yet one lesson: read the members pair by pair, and where two state the same failure and the same remedy write one rule with explicit conditions of use and keep the sources as evidence. Run lesson-admission-gate before saving it.',
    });
  }
  if (res.droppedRoutineIds.length > 0) {
    findings.push({
      id: 'replay-' + findings.length, severity: 'info',
      title: res.droppedRoutineIds.length + ' memories are predictable from their neighbours',
      detail: 'Most of their tokens already appear in similar memories outside the region (prediction residue below 0.5), and no probe depends on them alone.',
      memoryIds: [...res.droppedRoutineIds], evidence: [],
      action: 'Candidates for merging into a neighbour. Keep every fact when merging (2607.26637).',
    });
  }
  for (const r of res.refusedMerges) {
    findings.push({
      id: 'replay-' + findings.length, severity: 'info',
      title: 'Merge refused (' + r.reasons.join(', ') + ')',
      detail: 'A failure cluster could not be certified as a lossless merge.' +
        (r.reasons.includes('fact-presence') ? ' Its merged text would drop or change a fact token of a source (a number, date, path, version, identifier, negation, or a term only one memory in the store holds).' : ''),
      memoryIds: [...r.sourceIds], evidence: [],
      action: 'Leave these memories separate.',
    });
  }
  if (heldBack.length > 0 && res.committed) {
    findings.push({
      id: 'replay-' + findings.length, severity: 'review',
      title: heldBack.length + ' memories held back by the probe gate',
      detail: 'Merging them would have made their own description probe unanswerable, so they were left out of every rule candidate.',
      memoryIds: [...heldBack], evidence: [],
      action: 'Keep them separate; if they belong to a rule, the rule must carry their distinctive detail.',
    });
  }
  if (!res.committed && res.fired) {
    findings.push({
      id: 'replay-' + findings.length, severity: 'attention',
      title: 'Commit gate refused the consolidation plan',
      detail: res.probeReport.lostIds.length + ' description probes would stop being answerable.',
      memoryIds: res.probeReport.lostIds.map((p) => p.replace(/^probe:/, '')), evidence: [],
      action: 'No change proposed; the plan would have lost recall.',
    });
  }
  return {
    id: 'replay', title: 'Replay and consolidation', stage: 'NREM',
    summary: 'Replays the region written since the last dream, collapses clusters of failure memories into pending rules and finds redundant records. A merge is refused when its text would drop or change a number, date, path, version, identifier or negation of a source, and the whole plan is refused when a name-term probe would stop being answerable. Both checks judge presence, not meaning.',
    papers: [
      { arxiv: '2605.20616', use: 'Auto-Dreamer: region = new writes plus retrieved older entries, bank = (bank minus region) plus replacements, provenance and undo.' },
      { arxiv: '2610.25561', use: 'Let Them Sleep: cadence S = 10 or a failure spike, and failures clustered into pending rules. The paper counts tasks where this gate counts sessions, and the command reports the gate without enforcing it. The paper\'s decaying rule strength and context promotion exist in src/memory, but a dream does not exercise them: nothing reinforces a rule between dreams, and every failure here has the same context.' },
      { arxiv: '2508.03341', use: 'What Deserves Memory: what is predictable from neighbours is redundant (prediction residue).' },
      { arxiv: '2611.07631', use: 'MEMOIR: certified merges (coverage and length gates); consolidation can silently destroy needed evidence.' },
      { arxiv: '2603.18718', use: 'MemMA: probe memory with questions and repair before committing. The refuse-a-commit-that-loses-an-answer gate is this project\'s adaptation (closer to MEMOIR, 2611.07631), and its probes are name-term matches, not model-written questions.' },
      { arxiv: '2608.11775', use: 'The Sleeping Agent: a generic gist kept 3.05% of temporal expressions verbatim and 62.39% once they were protected. That is the motivation, not the regime: the paper measured dates and times in a model-written gist of LoCoMo dialogues and protected them by prompt. This dream runs no summarizer, and its default merge text carries the extracted facts, so the fact-presence check (numbers, dates, paths, versions, identifiers, negations) guards an injected summarizer and the dropping of redundant records.' },
      { arxiv: '2608.20664', use: 'DreamBench-SWE: a hosted memory rewrote an ASCII hyphen as a Unicode look-alike and the stored value became wrong byte for byte. Fact tokens are compared as written, so a look-alike rewrite is a missing fact.' },
      { arxiv: '2611.39784', use: 'Sleep-Time Training validates its graders on a reference and on a null trajectory. The probe control does the same for description probes: the null is the store without the probe\'s own memory.' },
    ],
    findings,
    stats: {
      region: res.regionIds.length,
      retrieved: retrievedIds.length,
      deferred: res.deferredIds.length,
      'failure memories': records.filter((r) => r.outcome === 'failure').length,
      'superseded, left out': supersededLeftOut,
      'rule candidates': res.rules.length,
      redundant: res.droppedRoutineIds.length,
      probes: probes.length,
      'probe distortion': res.probeReport.distortion.toFixed(3),
      'probes guarding their memory': guarding,
      'probes unanswerable on the full store': unanswerableProbes,
      'merges fact-checked': res.factReport.checked,
      'fact refusals': res.factReport.refused,
      'redundant kept for facts': res.factReport.routineKept,
      'held back': heldBack.length,
      committed: res.committed ? 'yes' : 'no',
    },
  };
}

// ─── Phase 3: echo scan ──────────────────────────────────────────────────────

function phaseEcho(docs: MemoryDoc[], cfg: DreamSessionConfig): DreamPhase {
  const sets = docs.map((d) => tokenize(docText(d)));
  const parent = docs.map((_, i) => i);
  const find = (i: number): number => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
  let pairs = 0;
  let maxSim = 0;
  for (let i = 0; i < docs.length; i++) {
    for (let j = i + 1; j < docs.length; j++) {
      const s = jaccard(sets[i], sets[j]);
      if (s > maxSim) maxSim = s;
      if (s >= cfg.echoThreshold) {
        pairs++;
        const a = find(i), b = find(j);
        if (a !== b) parent[Math.max(a, b)] = Math.min(a, b);
      }
    }
  }
  const fam = new Map<number, number[]>();
  docs.forEach((_, i) => { const r = find(i); fam.set(r, [...(fam.get(r) ?? []), i]); });
  const families = [...fam.values()].filter((f) => f.length > 1).sort((a, b) => b.length - a.length || a[0] - b[0]);
  const corpus = docFreq(docs.map(docText));
  // Declared supersession (frontmatter supersedes:): a family whose members are all but one
  // superseded already has its consolidation (a series rollup, say). Two dream sessions on
  // 2026-12-10 judged such families false positives, so they are shown as info, not review.
  const supersededBy = new Map<string, string>();
  for (const d of docs) for (const s of d.declared?.supersedes ?? []) { const key = s.endsWith('.md') ? s : s + '.md'; if (!supersededBy.has(key)) supersededBy.set(key, d.id); }
  const findings: DreamFinding[] = families.slice(0, cfg.maxListed).map((f, k) => {
    const members = f.map((i) => docs[i]);
    const newest = [...members].sort((a, b) => b.modifiedMs - a.modifiedMs || cmp(a.id, b.id))[0];
    const by = [...new Set(members.flatMap((m) => (supersededBy.has(m.id) ? [supersededBy.get(m.id)!] : [])))].sort();
    const covered = members.filter((m) => supersededBy.has(m.id)).length;
    const consolidated = covered >= members.length - 1 && covered > 0;
    return {
      id: 'echo-' + k, severity: consolidated ? ('info' as const) : ('review' as const),
      title: 'Echo family of ' + f.length + ': ' + sharedTerms(members.map(docText), corpus, 4).join(', '),
      detail: 'These memories overlap at Jaccard >= ' + cfg.echoThreshold + ' and can fill several recall slots with one claim. Newest: ' + newest.id + '.' +
        (consolidated ? ' Already consolidated: ' + covered + ' of ' + members.length + ' are superseded by ' + by.join(', ') + '.' : ''),
      memoryIds: members.map((m) => m.id), evidence: [],
      action: 'Serve one per family; if merging, keep every fact and the newest correction.',
    };
  });
  return {
    id: 'echo', title: 'Echo scan', stage: 'NREM',
    summary: 'Groups memories that say nearly the same thing into provenance families, so one claim does not count several times. Families are lexical: they catch restatements that keep the wording (often a template), not rephrased ones, so they are a precise but narrow sample of ancestry.',
    papers: [
      { arxiv: '2610.17763', use: 'Memory Echo: derived copies of one claim crowd recall and compete with corrections; serve one per family.' },
      { arxiv: '2607.26637', use: 'A reorganizing pass condenses silently unless told to keep every fact.' },
    ],
    findings,
    stats: { pairs, families: families.length, 'max similarity': maxSim.toFixed(2), 'already consolidated': findings.filter((x) => x.severity === 'info').length },
  };
}

// ─── Phase 4: perishability ──────────────────────────────────────────────────

/** A declared perishability value as a lifecycle-policy label, or null when it is not one. */
export function declaredPerishability(v: unknown): PerishabilityLabel | null {
  if (typeof v !== 'string') return null;
  const k = v.trim().toLowerCase().replace(/-/g, '_');
  return Object.prototype.hasOwnProperty.call(PERISHABILITY_FALLBACK, k) ? (k as PerishabilityLabel) : null;
}

/**
 * Type-conditioned perishability (2608.04746 conditions decay on content
 * type). Mapping CHOSEN: user, reference and feedback memories are factual
 * (feedback holds standing rules, which age does not stale); project
 * memories use the keyword fallback classifier. A memory that declares
 * `perishability:` in its frontmatter (MemoryDoc.declared) with a label
 * lifecycle-policy.ts defines (factual, procedural, task_specific,
 * ephemeral; case and '-' for '_' tolerated) gets that label instead; any
 * other declared value is ignored and the fallback applies unchanged.
 */
export function perishabilityFor(d: Pick<MemoryDoc, 'type' | 'name' | 'description' | 'declared'>): { label: PerishabilityLabel; pi: number; tauSec: number } {
  const declared = declaredPerishability(d.declared?.perishability);
  if (declared) return { label: declared, ...PERISHABILITY_FALLBACK[declared] };
  if (d.type === 'user' || d.type === 'reference' || d.type === 'feedback') return { label: 'factual', ...PERISHABILITY_FALLBACK.factual };
  return classifyPerishability(d.name + '. ' + d.description);
}

/** A stale memory linked from this many other memories is listed as load-bearing (chosen; EngramRAG (2609.32049) Eq. 4 also uses 3, as total degree and only together with a PageRank cut. Not measured there). */
export const LOAD_BEARING_IN_LINKS = 3;

/**
 * Structural load of each memory, from the visible edge list: the number of
 * distinct memories that link to it or derive from it, and whether a memory
 * declares that it supersedes it. A supersedes edge is not load: it says the
 * target was replaced.
 */
export function structuralLoad(edges: readonly { from: string; to: string; kind: string }[]): { inLinks: Map<string, number>; superseded: Set<string>; supersededBy: Map<string, string[]> } {
  const from = new Map<string, Set<string>>();
  const superseded = new Set<string>();
  const by = new Map<string, Set<string>>();
  for (const e of edges) {
    if (e.kind === 'supersedes') {
      superseded.add(e.to);
      let b = by.get(e.to);
      if (!b) { b = new Set(); by.set(e.to, b); }
      b.add(e.from);
      continue;
    }
    let s = from.get(e.to);
    if (!s) { s = new Set(); from.set(e.to, s); }
    s.add(e.from);
  }
  return {
    inLinks: new Map([...from.entries()].map(([k, v]) => [k, v.size])),
    superseded,
    supersededBy: new Map([...by.entries()].map(([k, v]) => [k, [...v].sort()])),
  };
}

function phasePerishability(input: DreamSessionInput, docs: MemoryDoc[], cfg: DreamSessionConfig, notes: Map<string, MemoryNote>, load: ReturnType<typeof structuralLoad> = { inLinks: new Map(), superseded: new Set(), supersededBy: new Map() }): DreamPhase {
  const rows = docs.map((d) => {
    const c = perishabilityFor(d);
    const elapsed = Math.max(0, input.now - d.modifiedMs) / 1000;
    const u = perishableUtility(1, c.pi, c.tauSec, elapsed);
    const note = notes.get(d.id);
    if (note) note.perishability = { label: c.label, utility: Number(u.toFixed(4)) };
    return { d, label: c.label, u, age: input.now - d.modifiedMs };
  });
  const byLabel: Record<string, number> = {};
  for (const r of rows) byLabel[r.label] = (byLabel[r.label] ?? 0) + 1;
  const stale = rows.filter((r) => r.u < cfg.staleUtility).sort((a, b) => a.u - b.u || cmp(a.d.id, b.d.id));
  const groups = new Map<string, typeof stale>();
  for (const r of stale) groups.set(r.label, [...(groups.get(r.label) ?? []), r]);
  // Decay by age says nothing about what rests on a memory. Split the stale set by structural
  // load, so a finding has a reading order: load-bearing first (others cite them), leaves last
  // (nothing cites them). A memory that a later one declares superseded needs no re-verification,
  // so it leaves the review findings for one info finding, as the echo scan treats a consolidated
  // family (on 2026-12-10, 151 of 171 decayed memories were already superseded by series rollups).
  const inLinksOf = (id: string) => load.inLinks.get(id) ?? 0;
  const isSuperseded = (id: string) => load.superseded.has(id);
  const isBearing = (id: string) => !isSuperseded(id) && inLinksOf(id) >= LOAD_BEARING_IN_LINKS;
  const isLeaf = (id: string) => !isSuperseded(id) && inLinksOf(id) === 0;
  // Between the two: linked from one or two memories. Counted, so the three classes add up to
  // the stale memories still in review (2026-12-11: 3 + 15 were reported against 20 members).
  const isLight = (id: string) => !isSuperseded(id) && inLinksOf(id) > 0 && inLinksOf(id) < LOAD_BEARING_IN_LINKS;
  const findings: DreamFinding[] = [];
  for (const [label, all] of [...groups.entries()].sort((a, b) => cmp(a[0], b[0]))) {
    const rs = all.filter((r) => !isSuperseded(r.d.id));
    if (rs.length === 0) continue;
    const bearing = rs.filter((r) => isBearing(r.d.id)).sort((a, b) => inLinksOf(b.d.id) - inLinksOf(a.d.id) || cmp(a.d.id, b.d.id));
    const leaves = rs.filter((r) => isLeaf(r.d.id));
    const gone = all.length - rs.length;
    findings.push({
      id: 'perish-' + findings.length, severity: 'review' as const,
      title: rs.length + ' ' + label.replace('_', '-') + ' memories have decayed below ' + cfg.staleUtility,
      detail: 'Oldest: ' + rs.slice(0, 3).map((r) => r.d.id + ' (' + fmtDays(r.age) + ')').join(', ') + '.' +
        (bearing.length ? ' Load-bearing (' + bearing.length + ', linked from ' + LOAD_BEARING_IN_LINKS + ' or more memories): ' + bearing.slice(0, 3).map((r) => r.d.id + ' (' + inLinksOf(r.d.id) + ')').join(', ') + '.' : '') +
        (leaves.length ? ' Leaves (' + leaves.length + ', linked from no memory): ' + leaves.slice(0, 3).map((r) => r.d.id).join(', ') + '.' : '') +
        (gone ? ' Not listed: ' + gone + ' more that a later memory already supersedes.' : ''),
      memoryIds: rs.map((r) => r.d.id), evidence: [],
      // The reading order is stated only for the classes this finding has (2026-12-11: two
      // findings with no load-bearing member still said to re-verify those first).
      action: (bearing.length ? 'Re-verify the load-bearing ones first, since other memories rest on them. ' : '') +
        (leaves.length ? (bearing.length ? 'Leaves' : 'The leaves') + ' are the cheap ones to mark superseded. ' : '') +
        'Update or mark superseded; nothing is deleted.',
    });
  }
  const goneAll = stale.filter((r) => isSuperseded(r.d.id));
  if (goneAll.length > 0) {
    const byCount = new Map<string, number>();
    for (const r of goneAll) for (const s of load.supersededBy.get(r.d.id) ?? []) byCount.set(s, (byCount.get(s) ?? 0) + 1);
    const top = [...byCount.entries()].sort((a, b) => b[1] - a[1] || cmp(a[0], b[0])).slice(0, 3);
    findings.push({
      id: 'perish-' + findings.length, severity: 'info' as const,
      title: goneAll.length + ' decayed memories are already declared superseded',
      detail: 'A later memory lists each of them as superseded or says it replaces them, so there is nothing to re-verify.' +
        (top.length ? ' Superseded by: ' + top.map(([id, n]) => id + ' (' + n + ')').join(', ') + '.' : ''),
      memoryIds: goneAll.map((r) => r.d.id), evidence: [],
      action: 'Nothing to do; they are kept as history.',
    });
  }
  const staleIds = stale.map((r) => r.d.id);
  return {
    id: 'perishability', title: 'Perishability and staleness', stage: 'Synaptic homeostasis',
    summary: 'Decays each memory by how perishable its kind of content is, and flags the ones whose utility has fallen so far that they should be re-checked before use.',
    papers: [
      { arxiv: '2608.04746', use: 'ScrubJay: type-conditioned decay U = V exp(-pi dt / tau); memory type picks the class, the keyword fallback covers project memories.' },
      { arxiv: '2605.06527', use: 'STALE (implicit conflict in dialogue): the best model recognized an implicit update when asked (92% / 69% by type) but rejected a stale premise in 30% / 14% and applied the update unasked in 71% / 55%; explicit write-time adjudication (CUPMem) raised GPT-4o-mini from 8.7% to 68.0%. Motivation only: STALE needs a later observation implying the change and excludes drift with no trigger, while this phase flags by elapsed time alone.' },
      { arxiv: '2604.12034', use: 'Memory as Metabolism (a design paper, no experiments): structural load is scored apart from recency, so an old entry that others depend on is not treated like an old leaf.' },
      { arxiv: '2609.32049', use: 'EngramRAG: retention scaled by structural load (Eq. 5-7: a node of degree 2 or more is never evicted). Its hub test (Eq. 4) needs PageRank >= mean + 1.2σ AND total degree >= 3; this phase borrows only the number 3, applied to in-links, as its own chosen cut. Never ablated in the paper.' },
    ],
    findings,
    stats: {
      ...byLabel, 'below threshold': stale.length,
      'stale load-bearing': staleIds.filter(isBearing).length,
      'stale lightly linked': staleIds.filter(isLight).length,
      'stale leaves': staleIds.filter(isLeaf).length,
      'stale superseded': staleIds.filter(isSuperseded).length,
    },
  };
}

// ─── Phase 5: REM recombination ──────────────────────────────────────────────

function phaseRem(input: DreamSessionInput, docs: MemoryDoc[], cfg: DreamSessionConfig): DreamPhase {
  const records: DreamRecord[] = docs.map((d) => ({
    entry: { id: d.id, content: docText(d), ts: d.modifiedMs, alpha: 1, beta: 1, gamma: 0.25, score: 0.5 },
    outcome: 'neutral', domain: d.type,
  }));
  const proposals = proposeRecombinations(records, { maxProposals: cfg.maxProposals });
  const sets = new Map(docs.map((d) => [d.id, tokenize(docText(d))] as const));
  const df = new Map<string, number>();
  for (const s of sets.values()) for (const t of s) df.set(t, (df.get(t) ?? 0) + 1);
  const byDomain = new Map<string, string[]>();
  for (const d of docs) byDomain.set(d.type, [...(byDomain.get(d.type) ?? []), d.id]);
  const rand = prng(hash32(input.dreamId));
  const shared = (a: string, b: string): number => {
    const x = sets.get(a) as Set<string>, y = sets.get(b) as Set<string>;
    let n = 0; for (const t of x) if (y.has(t)) n++; return n;
  };
  let real = 0, ctrl = 0;
  for (const p of proposals) {
    real += p.sharedTokens.length;
    const pool = (byDomain.get(p.domains[1]) ?? []).filter((id) => id !== p.objectId);
    const partner = pool.length > 0 ? pool[Math.floor(rand() * pool.length)] : p.objectId;
    ctrl += shared(p.subjectId, partner);
  }
  const lift = ctrl > 0 ? real / ctrl : 0;
  const findings: DreamFinding[] = proposals.map((p, k) => {
    const bridge = [...p.sharedTokens].filter((t) => t.length > 3 && !/^\d+$/.test(t))
      .sort((a, b) => (df.get(a) ?? 0) - (df.get(b) ?? 0) || cmp(a, b)).slice(0, 8);
    return {
      id: 'rem-' + k, severity: 'info' as const,
      title: p.domains[0] + ' x ' + p.domains[1] + ': ' + bridge.slice(0, 4).join(', '),
      detail: 'A ' + p.domains[0] + ' memory and a ' + p.domains[1] + ' memory share ' + p.sharedTokens.length +
        ' terms; rarest bridge terms: ' + bridge.join(', ') + '. Domain distance ' + p.domainDistance.toFixed(2) + ', confidence ' + p.confidence.toFixed(2) + '.',
      memoryIds: [p.subjectId, p.objectId], evidence: [],
      action: 'A proposal, not a fact: read both and link them only if a real shared mechanism exists.',
    };
  });
  return {
    id: 'rem', title: 'Cross-domain recombination', stage: 'REM',
    summary: 'Pairs memories from different domains that share vocabulary, as candidate bridges. A shuffled partner from the same domain is shown for scale only: proposals are selected for overlap, so the ratio exceeds 1 by construction and does not validate any bridge.',
    papers: [
      { arxiv: '2607.16256', use: 'Discovery by Dreaming: value lies in recombining domains that have not co-occurred; confidence multiplies; test against a shuffled control; within-domain rehearsal was null.' },
      { arxiv: '2611.21648', use: 'Can an LLM dream?: on one model over ten simulated days, noise injected before a rewrite did not help, and plausible wrong details were stored as fact. This dream injects none. This phase rewrites nothing, so the paper\'s measurement bears on the replay phase\'s fact check more than on recombination.' },
    ],
    findings,
    stats: { proposals: proposals.length, 'mean shared terms': proposals.length ? (real / proposals.length).toFixed(1) : '0', 'shared vs random partner': lift.toFixed(2) },
  };
}

// ─── Phase 6: session replay ─────────────────────────────────────────────────

function phaseSessionReplay(input: DreamSessionInput, docs: MemoryDoc[], cfg: DreamSessionConfig, withheldIds: ReadonlySet<string>): DreamPhase {
  const since = input.full || input.lastDreamTs <= 0 ? input.now - cfg.firstReplayWindowMs : input.lastDreamTs;
  const fileWithheld = (f?: string) => f !== undefined && (isWithheldText(f) || withheldIds.has(f.split('/').pop() as string));
  const window = input.signals.filter((s) => s.t > since && s.t <= input.now && !isWithheldText(s.label) && !fileWithheld(s.file));
  const semantic = window.filter((s) => s.kind === 'correction' || s.kind === 'gap').sort((a, b) => a.t - b.t || cmp(a.sessionId, b.sessionId));
  const clusters: { tokens: Set<string>; items: SessionSignal[] }[] = [];
  for (const s of semantic) {
    const t = tokenize(s.label);
    let best = -1, bestSim = -1;
    clusters.forEach((c, i) => { const sim = jaccard(t, c.tokens); if (sim > bestSim) { bestSim = sim; best = i; } });
    if (best >= 0 && bestSim >= cfg.signalClusterThreshold) {
      clusters[best].items.push(s);
      for (const x of t) clusters[best].tokens.add(x);
    } else clusters.push({ tokens: new Set(t), items: [s] });
  }
  const docSets = docs.map((d) => ({ d, t: tokenize(docText(d)) }));
  const findings: DreamFinding[] = [];
  let uncovered = 0;
  for (const c of clusters) {
    const sessions = [...new Set(c.items.map((i) => i.sessionId))];
    const q = tokenize(c.items[0].label);
    let best: MemoryDoc | null = null, bestRel = 0;
    for (const { d, t } of docSets) { const r = keywordRelevance(q, t); if (r > bestRel) { bestRel = r; best = d; } }
    const covered = best !== null && bestRel >= cfg.coverThreshold;
    if (!covered) uncovered++;
    findings.push({
      id: 'session-' + findings.length, severity: covered ? 'info' : (sessions.length > 1 ? 'attention' : 'review'),
      title: (covered ? 'Covered: ' : 'Uncaptured: ') + c.items[0].label.slice(0, 120),
      detail: c.items.length + ' ' + [...new Set(c.items.map((i) => i.kind))].join('/') + ' signal(s) across ' + sessions.length +
        ' session(s).' + (best ? ' Closest memory: ' + best.id + ' (relevance ' + bestRel.toFixed(2) + ').' : ''),
      memoryIds: covered && best ? [best.id] : [],
      evidence: c.items.slice(0, 6).map((i) => i.sessionId + ' @ ' + new Date(i.t).toISOString()),
      action: covered ? 'Check that the memory still says what this replay shows.' :
        'Lesson candidate: verify the outcome externally and run lesson-admission-gate before writing a memory.',
    });
  }
  // Heuristic labels (every friction label, and the automatic win/friction labels the
  // ledger lists in AUTOMATIC_LABELS) describe tool-call shape, and one session can emit
  // thousands. Before replay they become one aggregate per session per label (digits
  // read as N), carrying the session's event count and rate, so a session weighs one
  // observation per label and cannot swamp the hand-recorded corrections and gaps above,
  // which keep a weight of one per event and are listed first and never cut.
  const heuristic = window.filter((s) => s.kind === 'friction' || isAutomatic(s));
  const aggregates = new Map<string, { sessionId: string; kind: string; label: string; n: number }>();
  for (const s of heuristic) {
    const label = s.label.replace(/\d+/g, 'N');
    const key = s.sessionId + '\u0000' + s.kind + '\u0000' + label;
    const g = aggregates.get(key) ?? { sessionId: s.sessionId, kind: s.kind, label, n: 0 };
    g.n++;
    aggregates.set(key, g);
  }
  const heuristicSessions = new Set(heuristic.map((s) => s.sessionId));
  // Hotspots stay per label and file, ranked by distinct sessions (one vote per session).
  const groups = new Map<string, { label: string; file?: string; sessions: Set<string>; n: number; last: number; calls: number }>();
  for (const s of heuristic) {
    if (s.kind !== 'friction') continue;
    const label = s.label.replace(/\d+/g, 'N');
    const key = label + '\u0000' + (s.file ?? '');
    const g = groups.get(key) ?? { label, file: s.file, sessions: new Set<string>(), n: 0, last: 0, calls: 0 };
    if (!g.sessions.has(s.sessionId)) g.calls += input.toolCalls?.get(s.sessionId) ?? 0;
    g.sessions.add(s.sessionId); g.n++; g.last = Math.max(g.last, s.t);
    groups.set(key, g);
  }
  const hotspots = [...groups.values()].filter((g) => g.sessions.size >= cfg.hotspotMinSessions)
    .sort((a, b) => b.sessions.size - a.sessions.size || b.n - a.n || cmp(a.label, b.label));
  for (const h of hotspots.slice(0, Math.min(cfg.maxListed, cfg.maxHotspots))) {
    const rate = h.calls > 0 ? ' (' + ((100 * h.n) / h.calls).toFixed(2) + ' per 100 tool calls in those sessions)' : '';
    findings.push({
      id: 'session-' + findings.length, severity: 'info',
      title: 'Friction hotspot: ' + h.label + (h.file ? ' on ' + h.file : ''),
      detail: 'Seen in ' + h.sessions.size + ' sessions; ' + h.n + ' raw events' + rate + '; last ' + new Date(h.last).toISOString() + '.',
      memoryIds: [], evidence: [...h.sessions].slice(0, 6),
      action: 'Recurring mechanical friction; a candidate for trace-to-skill-inducer or a batching habit, not a memory.',
    });
  }
  // Kinds as replayed: hand-recorded signals one each, heuristic labels one per aggregate.
  const kinds: Record<string, number> = {};
  for (const s of window) if (!(s.kind === 'friction' || isAutomatic(s))) kinds[s.kind] = (kinds[s.kind] ?? 0) + 1;
  for (const g of aggregates.values()) kinds[g.kind] = (kinds[g.kind] ?? 0) + 1;
  const replayed = window.length - heuristic.length + aggregates.size;
  return {
    id: 'session-replay', title: 'Session replay', stage: 'REM',
    summary: 'Replays the session streams since the last dream: recurring corrections and gaps are checked against the store, and recurring friction is listed with evidence pointers. Heuristic labels (friction, parallel-burst wins) count once per session per label, so they cannot outweigh hand-recorded corrections and gaps.',
    papers: [
      { arxiv: '2610.24453', use: 'Hippo: replay surprising attempts; upsert with explicit conditions of use instead of appending.' },
      { arxiv: '2608.05784', use: 'Activity Frames: a deterministic compile of session observations, with evidence pointers back to raw rows.' },
      { arxiv: '2611.14326', use: 'FGSE: a candidate lesson is a hypothesis to falsify before it is committed. Used for routing only: this phase runs no probe or verifier, and FGSE gates only verifier-checkable lessons.' },
      { arxiv: '2606.24428', use: 'EDV: self-reflection stores errors as guidance (Self-Confirmation Trap); on selected Retail tasks 22.0% of lessons an executor wrote from its own run endorsed an execution error, against 5.0% with distillation by a model that did not run the task plus review (the paper gives no item counts). Taken as a warning only: this phase compiles self-recorded correction and gap labels, runs no distiller and no review, and routes an uncovered theme to the lesson-admission gate.' },
    ],
    findings,
    stats: {
      signals: replayed, ...kinds,
      'heuristic events': heuristic.length,
      'heuristic aggregates': aggregates.size,
      'heuristic events/session': heuristicSessions.size ? (heuristic.length / heuristicSessions.size).toFixed(1) : '0',
      themes: clusters.length, uncaptured: uncovered, hotspots: hotspots.length,
    },
  };
}

// ─── Phase 7: lucid exploration ──────────────────────────────────────────────

function phaseLucid(input: DreamSessionInput, docs: MemoryDoc[], earlier: DreamPhase[], surveySeeds: IdeaSeed[] = []): { phase: DreamPhase; ideas: IdeaEntry[] } {
  const gapSeeds: IdeaSeed[] = [];
  for (const ph of earlier) for (const f of ph.findings) {
    const m = /^Unwritten link target \[\[(.+)\]\]$/.exec(f.title);
    if (m) gapSeeds.push({ kind: 'memory-gap', source: 'memory links', line: 0, text: 'Write the missing memory ' + m[1] + ' (' + f.detail + ')', ts: input.now });
    if (f.title.startsWith('Uncaptured: ')) gapSeeds.push({ kind: 'memory-gap', source: 'session replay', line: 0, text: f.title.slice(12), ts: input.now });
  }
  const recent = docs.filter((d) => input.now - d.modifiedMs <= 14 * 86_400_000).map((d) => d.name + ' ' + d.description);
  const { ideas, archived, seedCounts } = runIdeation({
    dreamId: input.dreamId, now: input.now,
    seeds: [...(input.seeds ?? []), ...gapSeeds, ...surveySeeds],
    srcTerms: input.srcTerms ?? new Set(),
    recentMemoryTexts: recent,
    decisions: input.decisions ?? {},
    history: input.ideaHistory ?? new Map(),
  });
  const open = ideas.filter((i) => i.status === 'open' || i.status === 'accepted');
  const findings: DreamFinding[] = open.slice(0, 15).map((i, k) => ({
    id: 'lucid-' + k,
    severity: i.status === 'accepted' ? 'attention' as const : 'review' as const,
    title: i.title,
    detail: i.kinds.join(', ') + '; support ' + i.support + ' source(s), freshness ' + i.freshness.toFixed(2) + ', momentum ' + i.momentum.toFixed(2) +
      (i.builtOverlap >= 0.6 ? ', may already be built' : '') + (i.bridge ? '; bridge to arXiv ' + i.bridge.arxiv : '') + '.',
    memoryIds: [],
    evidence: i.seeds.slice(0, 4).map((s) => s.source + (s.line ? ':' + s.line : '')),
    action: i.bridge ? 'Read arXiv ' + i.bridge.arxiv + ' against this question; if it answers it, scope a spike.' : 'Decide in ideas-decisions.json: accept, dismiss or done.',
  }));
  return {
    ideas,
    phase: {
      id: 'lucid', title: 'Lucid exploration', stage: 'Lucid dreaming',
      summary: 'Harvests open questions, deferred papers, follow-ups and memory gaps across the project and research, groups them into ideas, ages them, and pairs questions with papers that share rare terms.',
      papers: [
        { arxiv: '2607.16256', use: 'Recombination across sources that have not co-occurred: a paper paired with an open question.' },
        { arxiv: '2608.04746', use: 'Decay by kind: handoff next-steps perish fast, research questions slowly.' },
        { arxiv: '2611.02216', use: 'The offline phase decides what to keep and what to let go; archived ideas fade without deletion.' },
      ],
      findings,
      stats: {
        seeds: Object.values(seedCounts).reduce((a, b) => a + b, 0),
        ...Object.fromEntries(Object.entries(seedCounts).map(([k, v]) => ['seeds: ' + k, v])),
        ideas: ideas.length,
        archived,
        bridges: ideas.filter((i) => i.bridge).length,
        'new this dream': ideas.filter((i) => i.timesSeen === 1).length,
      },
    },
  };
}

// ─── Index drift, verifier census, thresholds, index promotion ───────────────

function phaseVerifierCensus(allDocs: readonly MemoryDoc[], facts: NonNullable<DreamSessionInput['verifierFacts']>, withheldIds: ReadonlySet<string>): DreamPhase {
  const vc = verifierCensus(allDocs, facts, withheldIds);
  return {
    id: 'verifier-census', title: 'Verifier census', stage: 'Hypnagogia',
    summary: 'Classifies what each feedback memory cites as its verifier (hook, test, tool, commit or none), checks that the cited verifier still exists, and lists rules a live hook enforces although no memory names it.',
    papers: [],
    findings: vc.findings,
    stats: vc.stats,
  };
}

function phaseThresholds(input: DreamSessionInput, docs: MemoryDoc[], cfg: DreamSessionConfig, withheldIds: ReadonlySet<string>): DreamPhase {
  const ts = thresholdSensitivity({
    docs, withheldIds,
    echoThreshold: cfg.echoThreshold, clusterThreshold: cfg.clusterThreshold,
    replay: { dreamId: input.dreamId, now: input.now, lastDreamTs: input.lastDreamTs, full: input.full, sessionsSinceLast: input.sessionsSinceLast, recentOutcomes: input.recentOutcomes, maxRegionTokens: cfg.maxRegionTokens, retrievedIds: replayRetrievedIds(input, docs, withheldIds) },
  });
  return {
    id: 'thresholds', title: 'Threshold sensitivity', stage: 'NREM',
    summary: 'Counts echo pairs and families at echoThreshold +/-0.05 and rule candidates at clusterThreshold +/-0.01, and flags a default where a one-step move changes a count by more than 30%.',
    papers: [],
    findings: ts.findings,
    stats: ts.stats,
  };
}

function phaseIndexPromotion(input: DreamSessionInput, withheldIds: ReadonlySet<string>, census: SweepCensus | null): DreamPhase {
  // Bulk passes are maintenance, not task use: the census's write bursts and read sweeps are left out too.
  const bulk = census ? [...census.writeBursts, ...census.mappedReadSweeps] : [];
  const r = indexPromotion(input.index, input.indexRaw ?? '', input.docs, memoryTouchEvents(input) ?? [], {
    nowMs: input.now, ignoreSessions: new Set([LIVE_SESSION, ...bulk]),
    ...(input.tracedDays ? { tracedDays: input.tracedDays } : {}),
  }, withheldIds);
  return {
    id: 'index-promotion', title: 'Index promotion and fade', stage: 'Synaptic homeostasis',
    summary: 'Proposes indexing memories that several sessions opened although no index line points at them, and fading index lines nobody read or changed for 90 days, when the tool traces cover enough of that window. Current-head and hot sections never fade.',
    papers: [],
    findings: r.findings,
    stats: { ...r.stats, 'bulk-pass sessions (census)': new Set(bulk).size },
  };
}

// ─── Memory worth ────────────────────────────────────────────────────────────

/** Papers of the memory-worth phase; the rules themselves are in src/memory/worth-report.ts. */
const MEMORY_WORTH_PAPERS: readonly PaperRef[] = Object.freeze([
  { arxiv: '2604.12007', use: 'Memory Worth: success credit over all credit per memory, 1/k credit to each of the k memories a session read, and an evidence gate before a memory is classed (lifecycle-policy).' },
  { arxiv: '2610.26453', use: 'Which memories are worth reusing has to be learned from task outcomes: memories read mostly by sessions that failed are put up for review.' },
  { arxiv: '2509.26354', use: 'Accumulated memory can reward heuristics that conflict with the task in front of the agent, so a low-worth memory is proposed for review rather than kept by default; nothing is deleted.' },
  { arxiv: '2609.29144', use: 'A memory can help one task family and hurt another; worth is compared per family when sessions carry a family label.' },
]) as readonly PaperRef[];

/**
 * Memory worth from the sessions that read each memory and the outcome each
 * session recorded (worth-report.ts). Fed the observe-stream trace events,
 * whose session ids are the stream stems recordedOutcomes is keyed by;
 * transcript events carry the store's session ids and would match no
 * outcome. Events after the dream's time are left out, as the sweep census
 * does. The live session and the census's bulk passes (write bursts and
 * mapped read sweeps, as in index promotion) are never credited, nor are
 * read sweeps (more than sweepReadLimit = 50 distinct memory reads), which
 * index promotion drops itself with sweepSessions. The census reads the
 * touch stream, which holds store session ids where transcripts cover the
 * window, so write bursts and read sweeps are found on the trace events
 * credited here (writeBursts and sweepSessions, the census's own rules).
 * Only visible doc ids are credited, and a finding keeps only visible ids.
 */
function phaseMemoryWorth(input: DreamSessionInput, docs: readonly MemoryDoc[], withheldIds: ReadonlySet<string>, census: SweepCensus | null, outcomes: NonNullable<DreamSessionInput['recordedOutcomes']>): DreamPhase {
  const visible = new Set(docs.map((d) => d.id));
  const events = (input.traceEvents ?? []).filter((e) => e.t <= input.now && e.sessionId !== LIVE_SESSION);
  const bulk = new Set([
    ...(census?.writeBursts ?? []), ...(census?.mappedReadSweeps ?? []),
    ...writeBursts(events, { memoryIds: visible }).keys(), ...sweepSessions(events, DEFAULT_PROVENANCE_CONFIG.sweepReadLimit),
  ]);
  const counters = worthCounters(events, outcomes, [...visible], { excludeSessions: new Set([LIVE_SESSION, ...bulk]), withheldIds });
  const report = worthReport(counters);
  const findings = report.findings
    .map((f) => ({ ...f, memoryIds: f.memoryIds.filter((id) => visible.has(id) && !withheldIds.has(id)) }))
    .filter((f) => f.memoryIds.length > 0);
  return {
    id: 'memory-worth', title: 'Memory worth', stage: 'Synaptic homeostasis',
    summary: 'Credits each memory with the recorded outcomes of the past sessions that read it (1/k credit over the k memories a session read; the live session and bulk passes are left out), and lists memories read mostly by sessions that failed, for review. Report only: no memory is retired or deleted.',
    papers: MEMORY_WORTH_PAPERS.map((p) => ({ ...p })),
    findings,
    stats: { ...report.stats, 'bulk-pass sessions left out': bulk.size },
  };
}

// ─── Session ─────────────────────────────────────────────────────────────────

/**
 * The ideas the record's scrub keeps: privacy.ts scrubDreamRecord, run over a
 * record that holds only these ideas and the session's memory notes, so the
 * rule is the scrub's own (title, id, bridge, seed text, source, linked files
 * and MEMORY.md lines, and the names of memories the scrub drops). With the
 * session's withheld set, a superset of the one run.ts scrubs the record with,
 * no idea the published record drops is kept.
 */
function ideasTheScrubKeeps(ideas: IdeaEntry[], memories: MemoryNote[], withheld: ReadonlySet<string>): IdeaEntry[] {
  const skeleton: DreamSessionRecord = {
    schema: 1, dreamId: '', now: 0, lastDreamTs: 0, full: false, sourceLabel: '', gate: { fire: false, reason: '' },
    counts: { docs: 0, withheld: 0, signals: 0, sessionsSinceLast: 0 }, phases: [], memories, deviations: [], ideas,
  };
  return scrubDreamRecord(skeleton, withheld).ideas ?? [];
}

/** Bulk-pass candidates the provenance phase reported apart, when it ran. */
function bulkCandidatesOf(phases: readonly DreamPhase[]): number | undefined {
  const v = phases.find((p) => p.id === 'provenance')?.stats['bulk-pass candidates'];
  return typeof v === 'number' ? v : undefined;
}

/** Run one dream session. Pure; the caller persists and renders the record. */
export function runDreamSession(input: DreamSessionInput, config?: Partial<DreamSessionConfig>): DreamSessionRecord {
  const cfg: DreamSessionConfig = { ...DEFAULT_SESSION_CONFIG, ...(config ?? {}) };
  // Compared by base name, as withheldIdsOf does: an index line may say sub/x.md for the doc x.md.
  const baseName = (id: string) => id.split('/').pop() ?? id;
  const flagged = new Set((input.index?.entries ?? []).filter((e) => e.flagged).map((e) => baseName(e.file)));
  const isWithheld = (d: MemoryDoc) => d.withheld || flagged.has(baseName(d.id));
  const docs = input.docs.filter((d) => !isWithheld(d) && d.id !== 'MEMORY.md').sort((a, b) => cmp(a.id, b.id));
  const withheldIds = new Set(input.docs.filter(isWithheld).map((d) => d.id));
  const gate = shouldDream({ sessionsSinceLast: input.sessionsSinceLast, recentOutcomes: input.recentOutcomes });
  const indexed = new Set((input.index?.entries ?? []).map((e) => e.file));
  const withheldNames = new Set<string>();
  for (const d of input.docs) if (isWithheld(d)) { withheldNames.add(d.name); withheldNames.add(d.id); withheldNames.add(d.id.replace(/\.md$/, '')); }
  const notes = new Map<string, MemoryNote>(docs.map((d) => [d.id, {
    id: d.id, name: d.name, description: scrubHomePaths(d.description), type: d.type, modifiedMs: d.modifiedMs,
    withheld: false, indexed: indexed.has(d.id), findingIds: [],
    links: d.links.filter((l) => !withheldNames.has(l) && !isWithheldText(l)),
    bodyHash: bodyHashOf(d.body),
  }]));

  // The index-reading phases also skip the index lines and files withheldIdsOf lists.
  const indexWithheld = withheldIdsOf(input.docs, input.index);
  for (const id of withheldIds) indexWithheld.add(id);

  const edges = memoryEdges(input.docs, withheldIds);
  const load = structuralLoad(edges);
  // One sweep census per dream, read by provenance, index promotion and the deviations (sweeps.ts).
  const touches = memoryTouchEvents(input);
  const census = touches ? sweepCensus({
    events: touches, traceEvents: input.traceEvents, transcriptEvents: input.transcriptEvents,
    ignoreSessions: new Set([LIVE_SESSION]), nowMs: input.now, memoryIds: docs.map((d) => d.id),
  }) : null;
  if (touches && census && census.writeBursts.length > 0) {
    const bursts = new Set(census.writeBursts);
    const lastWrite = new Map<string, TraceEvent>();
    for (const e of touches) {
      if ((e.tool !== 'Write' && e.tool !== 'Edit') || e.sessionId === LIVE_SESSION || e.t > input.now) continue;
      const prev = lastWrite.get(e.memoryFile);
      if (!prev || e.t >= prev.t) lastWrite.set(e.memoryFile, e);
    }
    for (const [id, e] of lastWrite) { const n = notes.get(id); if (n && bursts.has(e.sessionId)) n.bulkEdit = true; }
  }
  const phases: DreamPhase[] = [
    phaseIndexAudit(input, docs, cfg),
    phaseAuthority(docs, withheldIds),
    // Full input.docs: withheld names are needed to skip lines that mention them unlinked.
    ...(input.indexDriftFacts && input.indexRaw !== undefined ? [phaseIndexDrift(input.index, input.indexRaw, input.docs, input.indexDriftFacts, indexWithheld)] : []),
    ...(input.verifierFacts ? [phaseVerifierCensus(input.docs, input.verifierFacts, indexWithheld)] : []),
    phaseReplay(input, docs, cfg, withheldIds),
    phaseEcho(docs, cfg),
    // Full input.docs, so the gold link set matches memoryEdges below.
    ...(touches ? [phaseProvenance({ docs: input.docs, withheldIds, events: touches.filter((e) => e.sessionId !== LIVE_SESSION), bulkSessions: new Set(census?.writeBursts ?? []) })] : []),
    phasePerishability(input, docs, cfg, notes, load),
    phaseRem(input, docs, cfg),
    phaseSessionReplay(input, docs, cfg, withheldIds),
    phaseThresholds(input, docs, cfg, withheldIds),
  ];
  if (input.ledgerSignals || input.traceEvents) {
    phases.push(phaseLedger({
      signals: input.ledgerSignals ?? [], trace: input.traceEvents ?? [], toolCalls: input.toolCalls,
      recordedOutcomes: input.recordedOutcomes, wrapperCalls: input.wrapperCalls, cutCommands: input.cutCommands,
      ...(input.indexRaw !== undefined ? { index: { bytes: Buffer.byteLength(input.indexRaw, 'utf8'), lines: input.indexRaw.split(/\r?\n/).filter((l) => l.trim().length > 0).length } } : {}),
      ...(input.cueInjections !== undefined ? { cueInjections: input.cueInjections } : {}),
      now: input.now, excludeSessionIds: new Set([LIVE_SESSION]), withheldIds,
    }));
  }
  if (memoryTouchEvents(input) && input.indexRaw !== undefined) {
    phases.push(phaseIndexPromotion(input, indexWithheld, census));
  }
  // The runtime memory's own passes (src/memory/read-write-reflect.ts), when it has logged any.
  if (input.runtimePasses?.length) {
    phases.push(phaseRuntimePasses([...input.runtimePasses], { lastDreamTs: input.lastDreamTs, full: input.full === true }));
  }
  // Verdict history audit (verdict-integrity.ts), when run.ts gathered the log and the ledger.
  if (input.verdictIntegrity && !cfg.disableVerdictIntegrity) {
    phases.push(verdictIntegrityPhase({ ...input.verdictIntegrity, nowMs: input.now }));
  }
  // Memory worth (src/memory/worth-report.ts), when sessions touched memories and recorded outcomes.
  const worthRan = touches !== undefined && input.recordedOutcomes !== undefined && !cfg.disableMemoryWorth;
  if (worthRan) phases.push(phaseMemoryWorth(input, docs, indexWithheld, census, input.recordedOutcomes!));
  // Self-improvement ledger (improvement-phase.ts), when run.ts gathered attempts or bad ledger lines.
  if (input.improvementAttempts !== undefined && !cfg.disableImprovement) {
    phases.push(improvementPhase({ attempts: input.improvementAttempts, nowMs: input.now, ...(input.improvementParseErrors ? { parseErrors: input.improvementParseErrors } : {}) }));
  }
  const survey = input.project ? surveyProject(input.project, input.now) : null;
  if (survey) phases.push(survey.phase);
  const lucid = phaseLucid(input, docs, phases, survey?.seeds ?? []);
  // Idea-archive views over the lucid ideas (idea-archive.ts): stats merged, findings appended as archive-<n>.
  // Stats are never scrubbed later, so the archive sees only the ideas the record's scrub keeps, and a
  // cluster title is checked against the session's withheld names too.
  if (!cfg.disableIdeaArchive) {
    const visibleIdeas = ideasTheScrubKeeps(lucid.ideas, [...notes.values()], indexWithheld);
    const archive = ideaArchiveSummary(visibleIdeas, { hiddenText: withheldMatcher(indexWithheld, withheldNames).hiddenText });
    Object.assign(lucid.phase.stats, archive.stats);
    lucid.phase.findings.push(...archive.findings);
  }
  phases.push(lucid.phase);
  if (input.repoFacts) {
    const facts = input.repoFacts;
    for (const i of lucid.ideas) if (i.status === 'open') i.resolution = detectResolution(i, facts);
  }
  const brainstorm = brainstormIdeas(lucid.ideas, { limit: 5, seed: input.dreamId });
  for (const ph of phases) {
    for (const f of ph.findings) {
      f.id = ph.id + '/' + f.id;
      f.title = scrubHomePaths(f.title);
      f.detail = scrubHomePaths(f.detail);
      f.memoryIds = f.memoryIds.filter((id) => notes.has(id));
      for (const id of f.memoryIds) notes.get(id)?.findingIds.push(f.id);
    }
  }
  return {
    schema: 1,
    dreamId: input.dreamId,
    now: input.now,
    lastDreamTs: input.lastDreamTs,
    full: input.full === true,
    sourceLabel: input.sourceLabel ?? 'memory directory',
    gate: { fire: gate.fire, reason: gate.reason },
    counts: {
      docs: input.docs.filter((d) => d.id !== 'MEMORY.md').length,
      withheld: input.docs.filter((d) => isWithheld(d) && d.id !== 'MEMORY.md').length,
      signals: input.signals.length,
      sessionsSinceLast: input.sessionsSinceLast,
    },
    phases,
    ideas: lucid.ideas,
    ...(input.project ? { project: input.project } : {}),
    edges,
    brainstorm,
    memories: [...notes.values()],
    deviations: [
      'Dream-pass region cap raised from 4000 to ' + cfg.maxRegionTokens + ' words so a whole memory directory fits one region (chosen).',
      'Dream-pass cluster threshold raised from 0.1 to ' + cfg.clusterThreshold + ' because 0.1 over-merges full markdown bodies (chosen).',
      'Failure outcomes are inferred from feedback memories by keyword (heuristic), not observed task outcomes.',
      'Perishability class comes from the memory type (user, reference and feedback factual, since standing rules do not age); project memories use the ScrubJay keyword fallback (chosen mapping). A valid perishability declared in a memory\'s frontmatter overrides both.',
      'The REM "shared vs random partner" ratio is inflated by selection: proposals are the pairs with the most shared terms, so a random partner shares fewer by construction. It is a sanity floor, not evidence that a bridge is real.',
      'When the probe gate refuses the plan, failure memories whose probes were lost are held back and the rest is re-planned, at most three times (chosen).',
      'The fact-presence check on a merge is lexical: it compares numbers (with a neighbouring word), dates, paths, versions, identifiers and negated phrases as written. A paraphrase that moves a number away from every word it stood beside is reported as missing, and a changed meaning that keeps every token is not seen.',
      'A description probe guards its memory only when no other memory holds its answer terms; the replay stats count the probes that do, and separately those no memory answers even on the full store. A probe in neither count is answered by another memory, so it cannot detect the loss of its own and a probe distortion of 0 is weak evidence for it.',
      'Four replay numbers say little on this path (counterfactual runs, 2026-12-11). Probe distortion has been 0 on every saved record: a merge that loses a member\'s probe is refused earlier, the plan is repaired before the stat is taken, and the gate refuses a plan that still loses a probe; read it with "held back" and "committed". Fact refusals stay near 0 with the default merge text, which carries the extracted facts (one refusal was produced, for a store-unique token written with a digit and an edge underscore); the check mainly guards a model-written merge. Rule instability and rule level cannot move in a dream at all: the session gives the pass no success record and one context per cluster.',
      'A stale memory is called load-bearing when ' + LOAD_BEARING_IN_LINKS + ' or more visible memories link to it or derive from it (chosen cut); supersedes edges and the MEMORY.md index line are not counted as load.',
      'Ideas are ranked by a kind prior (open question 1, paper 0.9, memory gap 0.8, memory thread 0.7, follow-up 0.6) times freshness times log2(1 + support), plus half the momentum and a bridge bonus (chosen); seed ages come from the last git commit of the source file, falling back to its modification time for untracked or ignored files (so a tracked file with uncommitted edits looks as old as its last commit); support, freshness, momentum and looks-built are shown separately. Looks-built is a term-overlap heuristic against src names.',
      'No summarizer or judge is injected: rule candidates are shown as shared terms plus their source memories, never as new memory text.',
      'The authority audit is lexical (approval words, label lines, Why/How-to-apply headings); authority is judged by source, so each flag is a prompt to recover the source, not a verdict (chosen).',
      'Follow-up resolution is checked against repository facts (tracked files, branch sync, skill deploy parity) and shown as advice; it never closes an idea (chosen).',
      'Every output is advisory. The dream writes no memory file, index line or store record.',
      ...(worthRan ? ['Memory worth credits only the observe-stream tool traces, whose session ids match the recorded outcomes; reads seen only in native transcripts are not credited, and write bursts and read sweeps are found on those traces as well as in the sweep census. No task-family labels are gathered, so the per-family comparison of worth-report.ts never fires here.'] : []),
      ...(census ? [bulkPassLine(census, bulkCandidatesOf(phases))].filter((l): l is string => l !== null) : []),
    ],
  };
}
