/**
 * Harder probes for the dream eval. The eval's own probes take each memory's
 * description as the question; descriptions are held out of its index, but
 * the memory that wrote a description shares most of its terms, so a lexical
 * retriever over name and body still answers nearly all of them. The probes built here come from text the
 * memory did not author:
 *
 *   session   correction, gap and decision labels from session streams whose
 *             rare terms single out exactly one memory.
 *   finding   finding titles and details of earlier dream records, expected
 *             to retrieve the memories the finding named. Least independent:
 *             the dream wrote these titles from memory text.
 *   commit    commit subjects (gathered by the caller from git log), expected
 *             to retrieve the memories that mention a file the commit touched.
 *             The label comes from the files, not the question.
 *   self      each memory's description as the question, as a baseline. Not
 *             the eval's rate: this index keeps descriptions (see
 *             buildProbeIndex), so self probes can find their own text.
 *
 * Every probe also lists its anchors: the terms that chose its expected
 * answer. evaluateProbeSet reports a second, anchor-masked rate with those
 * terms removed from the question, because a label chosen by token overlap
 * and a retriever that scores token overlap share their evidence.
 *
 * Pure: takes data as arguments, reads no clock, does no IO, writes nothing.
 * Withheld docs, labels, findings and paths never become probes or expected
 * answers, and question text passes through scrubHomePaths.
 *
 * @module dream/probes
 */

import { tokenize } from '../memory/scorer.js';
import { retrieveTopK } from './eval.js';
import { isWithheldText } from './memory-docs.js';
import { scrubHomePaths } from './session.js';
import { scrubDreamRecord } from './privacy.js';
import type { DreamSessionRecord, MemoryDoc, SessionSignal, SignalKind } from './types.js';

// ─── Types ───────────────────────────────────────────────────────────────────

export type ProbeSource = 'session' | 'finding' | 'commit' | 'self';

export const PROBE_SOURCES: readonly ProbeSource[] = ['session', 'finding', 'commit', 'self'];

export interface Probe {
  /** source + ':' + hash of the normalised question; stable across runs. */
  id: string;
  question: string;
  /** Memory doc ids that answer the probe (any one in the top k counts). */
  expected: string[];
  source: ProbeSource;
  /** Terms that chose the expected answer; removed for the masked rate. */
  anchors: string[];
}

/** One commit as the integrator gathers it from git log. */
export interface CommitInfo {
  subject: string;
  /** Commit time, epoch ms (absent when not gathered). */
  ms?: number;
  /** Full commit sha (absent when not gathered). */
  sha?: string;
  /** Repo-relative paths the commit touched. */
  files: string[];
}

/** Probe configuration. Values marked CHOSEN have no paper source. */
export interface ProbeConfig {
  /** Signal kinds whose labels become probes. */
  signalKinds: readonly SignalKind[];
  /** CHOSEN: a term is rare when at most this many docs contain it. */
  rareMaxDf: number;
  /** CHOSEN: rare terms a memory must share with a label to be its answer. */
  minShared: number;
  /** CHOSEN: anchor terms are at least this long. */
  minTermLength: number;
  /** CHOSEN: findings and commits naming more memories than this are skipped. */
  maxExpected: number;
  /** CHOSEN: a commit file matched by base name only labels when at most this many docs mention it. */
  maxBasenameDf: number;
  /** CHOSEN: commit probes kept per expected set (first in input order), so one busy file cannot dominate. */
  maxPerTarget: number;
  /** CHOSEN: percent of probes (by hash of the expected ids) in the held-out split. */
  heldOutPct: number;
  /** Question length cap in characters. */
  maxQuestion: number;
}

export const DEFAULT_PROBE_CONFIG: Readonly<ProbeConfig> = Object.freeze({
  signalKinds: Object.freeze(['correction', 'gap', 'decision'] as SignalKind[]),
  rareMaxDf: 3,
  minShared: 1,
  minTermLength: 4,
  maxExpected: 3,
  maxBasenameDf: 1,
  maxPerTarget: 5,
  heldOutPct: 30,
  maxQuestion: 300,
});

/** The structural doc shape retrieveTopK takes. */
export type ProbeIndexDoc = Parameters<typeof retrieveTopK>[1][number];

/** The probeable store: withheld docs removed, tokens and document frequency. */
export interface ProbeIndex {
  docs: ProbeIndexDoc[];
  df: ReadonlyMap<string, number>;
  /** Lower-cased full text per doc id, for file-mention checks. */
  text: ReadonlyMap<string, string>;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** FNV-1a 32-bit. */
export function fnv1a(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function normQuestion(s: string): string {
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}

function cleanQuestion(s: string, max: number): string {
  const t = scrubHomePaths(s).replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 3) + '...' : t;
}

function hidden(...texts: Array<string | undefined>): boolean {
  return texts.some((t) => isWithheldText(t));
}

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function round(x: number): number {
  return Math.round(x * 1000) / 1000;
}

function probeId(source: ProbeSource, question: string): string {
  return source + ':' + fnv1a(normQuestion(question)).toString(16).padStart(8, '0');
}

function isAnchorTerm(t: string, cfg: ProbeConfig): boolean {
  return t.length >= cfg.minTermLength && !/^[\d-]+$/.test(t) && !t.startsWith('-');
}

/** Keep the first probe per (source, normalised question). */
function dedupe(probes: Probe[]): Probe[] {
  const seen = new Set<string>();
  const out: Probe[] = [];
  for (const p of probes) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    out.push(p);
  }
  return out;
}

// ─── Index ───────────────────────────────────────────────────────────────────

/**
 * Index the probeable store: docs that are not withheld (flag, pattern on id,
 * name or description, or listed in excludeIds, e.g. index-flagged files).
 * Tokens cover name, description and body. evaluateDreams indexes name and
 * body only, because its probe is the description; this index keeps the
 * description, so the self source here is an easier, upper-bound baseline,
 * not a replica of the eval's own rate.
 */
export function buildProbeIndex(docs: readonly MemoryDoc[], excludeIds: ReadonlySet<string> = new Set()): ProbeIndex {
  const keep = docs
    .filter((d) => d.id !== 'MEMORY.md' && !d.withheld && !excludeIds.has(d.id) && !hidden(d.id, d.name, d.description))
    .sort((a, b) => cmp(a.id, b.id));
  const df = new Map<string, number>();
  const text = new Map<string, string>();
  const out: ProbeIndexDoc[] = keep.map((d) => {
    const full = d.name + '\n' + d.description + '\n' + d.body;
    const tokens = tokenize(full);
    for (const t of tokens) df.set(t, (df.get(t) ?? 0) + 1);
    text.set(d.id, full.toLowerCase());
    return { id: d.id, tokens, nameTokens: tokenize(d.name) };
  });
  return { docs: out, df, text };
}

/**
 * The memory a text singles out by rare terms: rare text terms (df between 1
 * and rareMaxDf), and the docs sharing at least minShared of them. Returns the
 * doc and its shared terms when exactly one doc qualifies, else null.
 */
export function uniqueRareMatch(text: string, index: ProbeIndex, cfg: ProbeConfig = DEFAULT_PROBE_CONFIG): { id: string; anchors: string[] } | null {
  const rare = [...tokenize(text)].filter((t) => isAnchorTerm(t, cfg) && (index.df.get(t) ?? 0) >= 1 && (index.df.get(t) ?? 0) <= cfg.rareMaxDf);
  if (rare.length === 0) return null;
  const hits: Array<{ id: string; shared: string[] }> = [];
  for (const d of index.docs) {
    const shared = rare.filter((t) => d.tokens.has(t));
    if (shared.length >= cfg.minShared) hits.push({ id: d.id, shared });
  }
  if (hits.length !== 1) return null;
  return { id: hits[0].id, anchors: [...hits[0].shared].sort() };
}

// ─── Builders ────────────────────────────────────────────────────────────────

/**
 * (a) Session-signal probes: each correction, gap or decision label whose rare
 * terms single out exactly one memory becomes a probe expecting that memory.
 */
export function buildSessionProbes(signals: readonly SessionSignal[], index: ProbeIndex, config?: Partial<ProbeConfig>): Probe[] {
  const cfg: ProbeConfig = { ...DEFAULT_PROBE_CONFIG, ...config };
  const kinds = new Set<string>(cfg.signalKinds);
  const out: Probe[] = [];
  for (const s of signals) {
    if (!kinds.has(s.kind) || hidden(s.label, s.file)) continue;
    const question = cleanQuestion(s.label, cfg.maxQuestion);
    if (question.length === 0) continue;
    const m = uniqueRareMatch(question, index, cfg);
    if (!m) continue;
    out.push({ id: probeId('session', question), question, expected: [m.id], source: 'session', anchors: m.anchors });
  }
  return dedupe(out);
}

/**
 * (b) Finding probes: title and detail of each finding of earlier dream
 * records, expecting the memories it named. Records are re-scrubbed; findings
 * naming more than maxExpected memories (too broad) or no current memory are
 * skipped, and named ids no longer in the store are dropped (counted as missing).
 * Anchors are the expected memories' name tokens, which titles often repeat.
 */
export function buildFindingProbes(
  records: readonly DreamSessionRecord[],
  index: ProbeIndex,
  config?: Partial<ProbeConfig>,
  /** The current store's withheld ids (withheldIdsOf), applied to every record. */
  withheldIds?: ReadonlySet<string>,
): { probes: Probe[]; missing: number } {
  const cfg: ProbeConfig = { ...DEFAULT_PROBE_CONFIG, ...config };
  const byId = new Map(index.docs.map((d) => [d.id, d] as const));
  const out: Probe[] = [];
  const seen = new Set<string>();
  let missing = 0;
  const sorted = [...records].sort((a, b) => a.now - b.now || cmp(a.dreamId, b.dreamId));
  for (const raw of sorted) {
    // A finding that names a withheld memory is dropped whole, not just
    // trimmed to its visible ids: its title and detail quote the withheld one.
    const refs = withheldRefs(raw, withheldIds);
    const tainted = new Set<string>();
    for (const ph of raw.phases) for (const f of ph.findings) {
      if (f.memoryIds.some((id) => refs.ids.has(id) || refs.ids.has(id.replace(/\.md$/, ''))) || mentionsAny(f.title + '\n' + f.detail, refs.text)) {
        tainted.add(ph.id + '\0' + f.id);
      }
    }
    const r = scrubDreamRecord(raw, withheldIds);
    for (const ph of r.phases) {
      for (const f of ph.findings) {
        if (f.memoryIds.length === 0 || hidden(f.title, f.detail) || tainted.has(ph.id + '\0' + f.id)) continue;
        const named = [...new Set(f.memoryIds)];
        const expected = named.filter((id) => byId.has(id)).sort();
        const key = normQuestion(f.title) + '|' + named.sort().join(',');
        if (seen.has(key)) continue;
        seen.add(key);
        missing += named.length - expected.length;
        if (expected.length === 0 || named.length > cfg.maxExpected) continue;
        const question = cleanQuestion(f.title + '. ' + f.detail, cfg.maxQuestion);
        const anchors = new Set<string>();
        for (const id of expected) for (const t of byId.get(id)!.nameTokens) anchors.add(t);
        out.push({ id: probeId('finding', question), question, expected, source: 'finding', anchors: [...anchors].sort() });
      }
    }
  }
  return { probes: dedupe(out), missing };
}

/** Ids, slugs and names of the memories withheld in a record or by the store. */
function withheldRefs(r: DreamSessionRecord, withheldIds?: ReadonlySet<string>): { ids: Set<string>; text: string[] } {
  const ids = new Set<string>();
  const text = new Set<string>();
  const add = (id: string, name?: string) => {
    ids.add(id); ids.add(id.replace(/\.md$/, ''));
    for (const s of [id, id.replace(/\.md$/, ''), name ?? '']) if (s.trim().length >= 3) text.add(s.toLowerCase());
  };
  for (const id of withheldIds ?? []) add(id);
  for (const m of r.memories) {
    if (m.withheld || withheldIds?.has(m.id) || hidden(m.id, m.name, m.description)) add(m.id, m.name);
  }
  return { ids, text: [...text] };
}

/** Whether the text names any ref as a whole word or path segment. */
function mentionsAny(text: string, refs: readonly string[]): boolean {
  if (refs.length === 0) return false;
  const t = text.toLowerCase();
  return refs.some((s) => t.includes(s) && new RegExp('(?:^|[^a-z0-9_-])' + escapeRe(s) + '(?![a-z0-9_-]|\\.[a-z0-9])').test(t));
}

const PATH_RUN = /[a-z0-9._\/-]+/g;
const PATH_NEEDLE = /^[a-z0-9._\/-]+$/;

/**
 * CHOSEN: base names too generic to label a commit on their own, however few
 * memories mention them (lower case, as matched). A memory that quotes
 * dir/agent.md as a placeholder says nothing about a commit touching some
 * agent.md.
 */
export const GENERIC_BASENAMES: ReadonlySet<string> = new Set([
  'index.ts', 'index.js', 'index.mjs', 'index.cjs', 'index.html', 'index.md', 'index.test.ts',
  'types.ts', 'types.test.ts', 'schema.ts', 'schema.test.ts', 'utils.ts', 'util.ts', 'config.ts', 'constants.ts',
  'agent.md', 'skill.md', 'readme.md', 'claude.md', 'memory.md', 'changelog.md', 'state.md', 'roadmap.md',
  '.gitignore', '.gitattributes', '.npmignore', 'package.json', 'package-lock.json', 'tsconfig.json',
  'cargo.toml', 'cargo.lock', 'mod.rs', 'lib.rs', 'main.rs', 'main.ts', 'cli.ts', 'settings.json',
]);

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');
}

/**
 * A base name as a whole path segment: at the start of a path run or after
 * '/', and not followed by more name characters (so schema.ts does not match
 * xschema.ts or schema.tsx). Applied to text, a non-path character before it
 * (space, backtick, quote) also counts as a boundary.
 */
function baseNameRe(base: string): RegExp {
  return new RegExp('(?:^|[^a-z0-9._-])' + escapeRe(base) + '(?![a-z0-9_-]|\\.[a-z0-9])');
}

function fileStem(path: string): string {
  const base = path.replace(/\\/g, '/').split('/').pop() ?? '';
  return base.replace(/\.[A-Za-z0-9]+$/, '');
}

/**
 * (c) Commit-subject probes: the subject is the question; the expected answer
 * is every memory whose text mentions a touched file by repo path, or by base
 * name when that base name is rare: at most maxBasenameDf docs mention it as a
 * whole path segment (after '/', a space, a backtick or the start of a path,
 * see baseNameRe), it is at least minTermLength + 3 characters long, and it is
 * not in GENERIC_BASENAMES (index.ts, agent.md, schema.ts, .gitignore, ...),
 * which the length floor alone does not stop.
 * At most maxPerTarget probes per expected set are kept (input order; git log
 * is newest first). Anchors are the tokens of the matched file names.
 */
export function buildCommitProbes(commits: readonly CommitInfo[], index: ProbeIndex, config?: Partial<ProbeConfig>): Probe[] {
  const cfg: ProbeConfig = { ...DEFAULT_PROBE_CONFIG, ...config };
  const out: Probe[] = [];
  const mentionCache = new Map<string, string[]>();
  // Exact shortcut: a needle made only of PATH_CHAR characters that contains
  // '.' or '/' can only occur inside a maximal PATH_CHAR run of the text that
  // also contains it, so scanning the distinct such runs (about a tenth of the
  // text) finds the same docs as scanning every text.
  let runs: Map<string, string[]> | null = null;
  const runIndex = (): Map<string, string[]> => {
    if (runs) return runs;
    runs = new Map();
    for (const [id, t] of index.text) {
      for (const r of new Set(t.match(PATH_RUN) ?? [])) {
        if (!r.includes('.') && !r.includes('/')) continue;
        const ids = runs.get(r);
        if (ids) ids.push(id); else runs.set(r, [id]);
      }
    }
    return runs;
  };
  const mentions = (needle: string): string[] => {
    let ids = mentionCache.get(needle);
    if (!ids) {
      if (PATH_NEEDLE.test(needle) && (needle.includes('.') || needle.includes('/'))) {
        const hit = new Set<string>();
        for (const [r, rIds] of runIndex()) if (r.includes(needle)) for (const id of rIds) hit.add(id);
        ids = [...index.text.keys()].filter((id) => hit.has(id));
      } else {
        ids = [];
        for (const [id, t] of index.text) if (t.includes(needle)) ids.push(id);
      }
      mentionCache.set(needle, ids);
    }
    return ids;
  };
  const baseCache = new Map<string, string[]>();
  const baseMentions = (base: string): string[] => {
    let ids = baseCache.get(base);
    if (!ids) {
      const re = baseNameRe(base);
      if (PATH_NEEDLE.test(base) && base.includes('.')) {
        const hit = new Set<string>();
        for (const [r, rIds] of runIndex()) if (r.includes(base) && re.test(r)) for (const id of rIds) hit.add(id);
        ids = [...index.text.keys()].filter((id) => hit.has(id));
      } else {
        ids = [];
        for (const [id, t] of index.text) if (re.test(t)) ids.push(id);
      }
      baseCache.set(base, ids);
    }
    return ids;
  };
  const perTarget = new Map<string, number>();
  for (const c of commits) {
    if (hidden(c.subject) || c.files.some((f) => hidden(f))) continue;
    const question = cleanQuestion(c.subject, cfg.maxQuestion);
    if (question.length === 0) continue;
    const expected = new Set<string>();
    const anchors = new Set<string>();
    for (const raw of c.files) {
      const path = raw.replace(/\\/g, '/').toLowerCase();
      const base = path.split('/').pop() ?? '';
      let ids = path.includes('/') ? mentions(path) : [];
      if (ids.length === 0 && base.length >= cfg.minTermLength + 3 && !GENERIC_BASENAMES.has(base)) {
        const byBase = baseMentions(base);
        if (byBase.length <= cfg.maxBasenameDf) ids = byBase;
      }
      if (ids.length === 0) continue;
      for (const id of ids) expected.add(id);
      for (const t of tokenize(fileStem(path))) anchors.add(t);
      for (const t of tokenize(fileStem(path).replace(/[-_.]+/g, ' '))) anchors.add(t);
    }
    if (expected.size === 0 || expected.size > cfg.maxExpected) continue;
    const exp = [...expected].sort();
    const key = exp.join('\n');
    const seenN = perTarget.get(key) ?? 0;
    if (seenN >= cfg.maxPerTarget) continue;
    const id = probeId('commit', question);
    if (out.some((p) => p.id === id)) continue;
    perTarget.set(key, seenN + 1);
    out.push({ id, question, expected: exp, source: 'commit', anchors: [...anchors].sort() });
  }
  return dedupe(out);
}

/** Each memory's description as the question (an easier baseline than the eval's: see buildProbeIndex). */
export function buildSelfProbes(docs: readonly MemoryDoc[], index: ProbeIndex, config?: Partial<ProbeConfig>): Probe[] {
  const cfg: ProbeConfig = { ...DEFAULT_PROBE_CONFIG, ...config };
  const byId = new Map(index.docs.map((d) => [d.id, d] as const));
  const out: Probe[] = [];
  for (const d of [...docs].sort((a, b) => cmp(a.id, b.id))) {
    const ix = byId.get(d.id);
    if (!ix || d.description.trim().length === 0) continue;
    const question = cleanQuestion(d.description, cfg.maxQuestion);
    out.push({ id: probeId('self', question), question, expected: [d.id], source: 'self', anchors: [...ix.nameTokens].sort() });
  }
  return dedupe(out);
}

// ─── Evaluation ──────────────────────────────────────────────────────────────

/**
 * Deterministic split by the hash of the sorted expected ids, so every probe of
 * one target lands on the same side and the held-out half tests unseen targets.
 */
export function isHeldOut(p: Pick<Probe, 'expected'>, heldOutPct: number = DEFAULT_PROBE_CONFIG.heldOutPct): boolean {
  return fnv1a('split:' + [...p.expected].sort().join('\n')) % 100 < heldOutPct;
}

export interface SplitStats {
  probes: number;
  answered: number;
  /** answered / probes, or null when there were no probes. */
  rate: number | null;
  /** Answered with the anchor terms removed from the question. */
  maskedAnswered: number;
  maskedRate: number | null;
  /** Mean reciprocal rank of the first expected hit within k (0 for a miss). */
  mrr: number | null;
}

export interface SourceStats {
  source: ProbeSource | 'all';
  all: SplitStats;
  /** Probes outside the held-out split: tune the config on these. */
  dev: SplitStats;
  /** The held-out split: report these, never tune on them. */
  heldOut: SplitStats;
  /** Probes with no question tokens left after masking (masked misses). */
  emptyMasked: number;
}

export interface ProbeSetReport {
  k: number;
  heldOutPct: number;
  docs: number;
  /** Probes dropped because none of their expected ids is in the store. */
  dropped: number;
  bySource: SourceStats[];
  overall: SourceStats;
  /** Unanswered probe ids (no question text), sorted, capped. */
  unanswered: string[];
}

interface ProbeOutcome { p: Probe; held: boolean; rank: number; maskedHit: boolean; emptyMasked: boolean }

function stats(xs: readonly ProbeOutcome[]): SplitStats {
  const n = xs.length;
  const answered = xs.filter((x) => x.rank > 0).length;
  const masked = xs.filter((x) => x.maskedHit).length;
  const rr = xs.reduce((s, x) => s + (x.rank > 0 ? 1 / x.rank : 0), 0);
  return {
    probes: n,
    answered,
    rate: n > 0 ? round(answered / n) : null,
    maskedAnswered: masked,
    maskedRate: n > 0 ? round(masked / n) : null,
    mrr: n > 0 ? round(rr / n) : null,
  };
}

function sourceStats(source: ProbeSource | 'all', xs: readonly ProbeOutcome[]): SourceStats {
  return {
    source,
    all: stats(xs),
    dev: stats(xs.filter((x) => !x.held)),
    heldOut: stats(xs.filter((x) => x.held)),
    emptyMasked: xs.filter((x) => x.emptyMasked).length,
  };
}

function isProbeIndex(x: readonly MemoryDoc[] | ProbeIndex): x is ProbeIndex {
  return !Array.isArray(x);
}

/**
 * Answerability per source: a probe is answered when any expected memory is in
 * the top k lexical hits (eval.ts retrieveTopK) over the probeable store.
 * Reported for all probes, the dev split and the held-out split, with an
 * anchor-masked rate and MRR. Probes whose expected ids are all outside the
 * store are dropped (counted). Every source appears, empty ones with nulls.
 */
export function evaluateProbeSet(
  probes: readonly Probe[],
  docs: readonly MemoryDoc[] | ProbeIndex,
  k: number,
  opts: { heldOutPct?: number; maxListed?: number } = {},
): ProbeSetReport {
  const heldOutPct = opts.heldOutPct ?? DEFAULT_PROBE_CONFIG.heldOutPct;
  const maxListed = opts.maxListed ?? 25;
  const index = isProbeIndex(docs) ? docs.docs : buildProbeIndex(docs).docs;
  const ids = new Set(index.map((d) => d.id));
  const outcomes: ProbeOutcome[] = [];
  let dropped = 0;
  for (const p of probes) {
    if (hidden(p.question)) { dropped++; continue; }
    const expected = new Set(p.expected.filter((id) => ids.has(id)));
    if (expected.size === 0) { dropped++; continue; }
    const q = tokenize(p.question);
    const at = retrieveTopK(q, index, k).findIndex((d) => expected.has(d.id));
    const anchors = new Set(p.anchors);
    const mq = new Set([...q].filter((t) => !anchors.has(t)));
    const maskedHit = mq.size > 0 && retrieveTopK(mq, index, k).some((d) => expected.has(d.id));
    outcomes.push({ p, held: isHeldOut(p, heldOutPct), rank: at + 1, maskedHit, emptyMasked: mq.size === 0 });
  }
  return {
    k,
    heldOutPct,
    docs: index.length,
    dropped,
    bySource: PROBE_SOURCES.map((s) => sourceStats(s, outcomes.filter((o) => o.p.source === s))),
    overall: sourceStats('all', outcomes),
    unanswered: outcomes.filter((o) => o.rank === 0).map((o) => o.p.id).sort().slice(0, maxListed),
  };
}

// ─── Convenience ─────────────────────────────────────────────────────────────

/** Build every external probe set plus the self baseline from gathered data. */
export function buildAllProbes(
  input: { docs: readonly MemoryDoc[]; signals?: readonly SessionSignal[]; records?: readonly DreamSessionRecord[]; commits?: readonly CommitInfo[]; excludeIds?: ReadonlySet<string> },
  config?: Partial<ProbeConfig>,
): { index: ProbeIndex; probes: Probe[]; findingMissing: number } {
  const index = buildProbeIndex(input.docs, input.excludeIds);
  const findings = buildFindingProbes(input.records ?? [], index, config, input.excludeIds);
  const probes = [
    ...buildSessionProbes(input.signals ?? [], index, config),
    ...findings.probes,
    ...buildCommitProbes(input.commits ?? [], index, config),
    ...buildSelfProbes(input.docs, index, config),
  ];
  return { index, probes, findingMissing: findings.missing };
}

function pct(x: number | null): string {
  return x === null ? 'n/a' : (x * 100).toFixed(1) + '%';
}

/** The report as markdown: one row per source, counts beside every rate. */
export function formatProbeMarkdown(r: ProbeSetReport): string {
  const L: string[] = [];
  L.push('## External probe answerability', '');
  L.push('Top ' + r.k + ' lexical hits over ' + r.docs + ' memories; held-out split ' + r.heldOutPct + '% by hash of the expected memories. Masked: the anchor terms that chose the answer are removed from the question.', '');
  L.push('| Source | Probes | Answered | Rate | Masked | MRR | Held-out n | Held-out rate | Held-out masked |', '|---|---|---|---|---|---|---|---|---|');
  const row = (s: SourceStats) =>
    '| ' + [s.source, s.all.probes, s.all.answered, pct(s.all.rate), pct(s.all.maskedRate), s.all.mrr ?? 'n/a', s.heldOut.probes, pct(s.heldOut.rate), pct(s.heldOut.maskedRate)].join(' | ') + ' |';
  for (const s of r.bySource) L.push(row(s));
  L.push(row(r.overall));
  return L.join('\n') + '\n';
}
