/**
 * Lucid exploration: harvest idea seeds from the project's research and
 * planning documents, the arXiv picks and the memory index, then group,
 * age and rank them as candidate work. Pure: parsers take file text, the
 * phase takes seeds. The IO walk lives in gather.ts.
 *
 * Seeds carry evidence pointers (path:line). Ranking keeps its signals
 * separate (support, freshness, momentum, looks-built) instead of one opaque
 * weight. Recombination pairs a paper seed with an open question that shares
 * rare terms, after Discovery by Dreaming (arXiv 2607.16256); freshness
 * reuses ScrubJay decay (arXiv 2608.04746) so stale handoff next-steps fade
 * while research questions persist.
 *
 * @module dream/ideation
 */

import { tokenize, keywordRelevance } from '../memory/scorer.js';
import { perishableUtility, PERISHABILITY_FALLBACK, type PerishabilityLabel } from '../memory/lifecycle-policy.js';
import { expandToIndexItems, indexStructure, isWithheldText } from './memory-docs.js';
import type { MemoryIndex } from './types.js';

// ─── Types ───────────────────────────────────────────────────────────────────

/** Where a seed came from. */
export type SeedKind =
  | 'open-question'   // docs/research open-question sections
  | 'paper'           // a picked paper kept as study or deferred
  | 'followup'        // next steps / follow-ups / deferred in planning and docs
  | 'memory-thread'   // LEGACY: MEMORY.md index line with pending / deferred / next. Kept so old records still type-check; runIdeation no longer turns these seeds into ideas.
  | 'memory-gap'
  | 'module-wiring'   // a built src module no shipped product reaches (project survey)
  | 'concept-gap'     // a College concept other concepts reference but nobody wrote
  | 'code-note';      // next steps / open questions in markdown beside the code

/**
 * Idea boards (improvements 2026-12-10 item 8): work an operator can pick up,
 * research questions, and inventory gaps (unwritten College concepts), so the
 * digest can give each a quota instead of one ranking where research wins.
 */
export type IdeaBoard = 'work' | 'research' | 'inventory';

/** Board per seed kind. memory-thread (legacy, no new seeds) counts as work in old records. */
export const BOARD_OF_KIND: Readonly<Record<SeedKind, IdeaBoard>> = Object.freeze({
  'module-wiring': 'work',
  followup: 'work',
  'memory-gap': 'work',
  'code-note': 'work',
  'memory-thread': 'work',
  'open-question': 'research',
  paper: 'research',
  'concept-gap': 'inventory',
});

/** Board order: the first board any of an idea's kinds maps to wins (work before research before inventory). */
export const IDEA_BOARDS: readonly IdeaBoard[] = ['work', 'research', 'inventory'];

/** An idea's board: the stored one, else derived from its kinds (records written before boards existed). */
export function ideaBoard(i: Pick<IdeaEntry, 'kinds'> & { board?: IdeaBoard }): IdeaBoard {
  if (i.board && IDEA_BOARDS.includes(i.board)) return i.board;
  const boards = new Set(i.kinds.map((k) => BOARD_OF_KIND[k] ?? 'inventory'));
  return IDEA_BOARDS.find((b) => boards.has(b)) ?? 'inventory';
}

export interface IdeaSeed {
  kind: SeedKind;
  /** Repo-relative path (or memory file name), never absolute. */
  source: string;
  line: number;
  text: string;
  /** Source modification time, epoch ms. */
  ts: number;
  arxiv?: string;
  /** Memory files a MEMORY.md seed line links (memory-thread seeds), so a later withhold drops it. */
  files?: string[];
}

export type IdeaStatus = 'open' | 'accepted' | 'dismissed' | 'done';

/**
 * Operator decisions in ideas-decisions.json, hand-edited or written by
 * `dream decide`; never written by a dream run. decidedAt (ISO time) is set
 * by `dream decide` so eval can measure decision latency.
 */
export type IdeaDecisions = Record<string, { status?: IdeaStatus; note?: string; decidedAt?: string }>;

/** `dream decide` actions and the status each records. */
export const DECIDE_ACTIONS: Readonly<Record<'accept' | 'dismiss' | 'done', IdeaStatus>> = Object.freeze({
  accept: 'accepted',
  dismiss: 'dismissed',
  done: 'done',
});

/**
 * Decisions with one entry set (pure): the other entries and their key order
 * are kept; an existing entry is updated in place and keeps any other keys.
 * Without a note, an existing note is kept.
 */
export function withDecision(decisions: IdeaDecisions, id: string, status: IdeaStatus, decidedAt: string, note?: string): IdeaDecisions {
  const prev = decisions[id];
  const next = { ...(prev && typeof prev === 'object' ? prev : {}), status, decidedAt } as IdeaDecisions[string];
  if (note !== undefined) next.note = note;
  return { ...decisions, [id]: next };
}

export interface IdeaEntry {
  id: string;
  title: string;
  kinds: SeedKind[];
  seeds: IdeaSeed[];
  /** Distinct source files. */
  support: number;
  /** Max ScrubJay utility over the seeds, in [0,1]. */
  freshness: number;
  /** Age of the newest seed, days. */
  ageDays: number;
  /** Keyword relevance to memories changed in the last 14 days, in [0,1]. */
  momentum: number;
  /** Share of distinctive terms that already name a src module or file (heuristic). */
  builtOverlap: number;
  /** A paper that shares rare terms with this idea (recombination). */
  bridge?: { arxiv: string; text: string; source: string };
  status: IdeaStatus;
  /** Board (work, research, inventory); absent in records before boards existed, see ideaBoard. */
  board?: IdeaBoard;
  note?: string;
  /** Advisory resolution check against repo facts (never changes status). */
  resolution?: { status: 'likely-done' | 'likely-open' | 'unknown'; check: string; evidence: string };
  firstSeen: string;
  timesSeen: number;
}

// ─── Parsers ─────────────────────────────────────────────────────────────────

/** Section headings whose content is a list of open work. */
export const IDEA_HEADING =
  /^(#{2,4})\s+(?:\d+[.)]\s*)?(open questions?|future work|next steps?|open items|deferred|follow-?ups?|unanswered questions?|what'?s next|ideas|open threads|limitations and next steps|remaining work|todo)\b/i;

const NOISE = /^(?:bash|npm|npx|node|git|cd|see \[|```)|^\[[^\]]*\]\([^)]*\)\.?$/i;
/** Items that are already resolved or are tool boilerplate, not open work. */
const RESOLVED = /~~|\bDONE\b|✅|\b(?:closed|resolved|fixed|shipped) (?:in|by|on|at)\b|^\s*_.*_\s*$|regenerate any time|^source: git log/i;
const COMMIT_LINE = /^[0-9a-f]{7,40}\s/;

function cleanText(s: string): string {
  return s
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Harvest seeds from one markdown file: bullet items and paragraphs under an
 * IDEA_HEADING section, until a heading of the same or higher level.
 */
export function seedsFromMarkdown(source: string, raw: string, ts: number, kind: SeedKind): IdeaSeed[] {
  const out: IdeaSeed[] = [];
  const lines = raw.split(/\r?\n/);
  let level = 0;
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^\s*```/.test(l)) { fence = !fence; continue; }
    if (fence) continue;
    const h = /^(#{1,6})\s/.exec(l);
    if (h) {
      const m = IDEA_HEADING.exec(l);
      if (m) level = m[1].length;
      else if (level && h[1].length <= level) level = 0;
      continue;
    }
    if (!level) continue;
    const b = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?(.*)$/.exec(l);
    let text: string | null = null;
    if (b) text = b[1];
    else if (l.trim().length > 40 && !/^\s*[|>]/.test(l)) text = l.trim();
    if (text === null) continue;
    if (b && /^\s*[-*+]\s+\[[xX]\]/.test(l)) continue; // checked-off item
    if (RESOLVED.test(text) || text.includes(' | ')) continue;
    const t = cleanText(text);
    if (t.length < 25 || NOISE.test(t) || COMMIT_LINE.test(t) || RESOLVED.test(t) || /^see |^after completing/i.test(t) || isWithheldText(t)) continue;
    out.push({ kind, source, line: i + 1, text: t.slice(0, 280), ts });
  }
  return out;
}

/**
 * Harvest paper seeds from a picks table: any row with an arXiv id whose
 * outcome cells say study or deferred.
 */
export function seedsFromPicks(source: string, raw: string, ts: number): IdeaSeed[] {
  const out: IdeaSeed[] = [];
  const lines = raw.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!l.startsWith('|')) continue;
    const id = /\b(\d{4}\.\d{4,5})\b/.exec(l);
    if (!id) continue;
    const cells = l.split('|').map((c) => c.trim()).filter((c) => c.length > 0);
    const outcome = cells.slice(-2).join(' ');
    if (!/\bstudy\b|deferred/i.test(outcome)) continue;
    const title = cells.map((c) => cleanText(c)).filter((c) => c.length > 20 && !c.includes(id[1])).sort((a, b) => b.length - a.length)[0];
    if (!title || isWithheldText(title)) continue;
    out.push({ kind: 'paper', source, line: i + 1, text: cleanText(title).slice(0, 200) + ' (' + cleanText(outcome).slice(0, 120) + ')', ts, arxiv: id[1] });
  }
  return out;
}

/**
 * Open threads from MEMORY.md index lines (index text only, never bodies).
 * No longer a source of ideas: runIdeation drops memory-thread seeds (index
 * lines are state, not follow-ups); kept for its privacy tests and callers. A
 * line is skipped when any of its links is flagged or points at a memory in
 * `withheldIds` (withheldIdsOf: body, frontmatter or index withholds), or when
 * the line is in a withheld class. A list item is judged whole: a skip on any
 * of its lines skips its continuation lines and nested items too (indexItemTree);
 * fenced, HTML comment and reference definition lines are never seeds. Kept
 * seeds record the files their list item links.
 */
export function seedsFromIndex(raw: string, index: MemoryIndex | null, ts: number, withheldIds?: ReadonlySet<string>): IdeaSeed[] {
  const out: IdeaSeed[] = [];
  const byLine = new Map<number, string[]>();
  // Lines the index withholds without a parsed link (a marked heading's section,
  // a marked line whose link did not parse) are blocked too (fail closed).
  const blocked = new Set<number>(((index as { withheldLines?: Iterable<number> } | null)?.withheldLines) ?? []);
  for (const e of index?.entries ?? []) {
    byLine.set(e.line, [...(byLine.get(e.line) ?? []), e.file]);
    if (e.flagged || withheldIds?.has(e.file) || withheldIds?.has(e.file.split('/').pop() as string)) blocked.add(e.line);
  }
  // Lines the withheld set lists (nested items of a withheld entry, definition lines of a withheld file).
  for (const l of (withheldIds as { indexLines?: Iterable<number> } | undefined)?.indexLines ?? []) blocked.add(l);
  const lines = raw.replace(/^\uFEFF/, '').split(/\r?\n/);
  lines.forEach((l, i) => { if (isWithheldText(l)) blocked.add(i + 1); });
  const st = indexStructure(raw);
  const items = st.items;
  // Expansion takes the tree (nested items fall with their parent); a seed's files come from its own item.
  const hidden = expandToIndexItems(blocked, st.tree);
  lines.forEach((l, i) => {
    // Fenced lines, HTML comment lines and reference definitions are never seeds.
    if (st.opaque.has(i + 1) || st.defs.has(i + 1)) return;
    if (!/\b(pending|deferred|open items?|top-up|unanswered|not published|todo)\b/i.test(l) && !/\bNEXT\b/.test(l)) return;
    if (hidden.has(i + 1)) return;
    const t = cleanText(l.replace(/^\s*[-*]\s+/, ''));
    if (t.length < 25) return;
    // The files of the whole list item, so a wrapped line is judged by its entry's links.
    const itemFiles = (items.get(i + 1) ?? [i + 1]).flatMap((n) => byLine.get(n) ?? []);
    const files = itemFiles.length > 0 ? [...new Set(itemFiles)] : undefined;
    // A link-less line still records files: [], so a later scrub judges it by
    // its (empty) file list, not by a line number that may have shifted.
    out.push({ kind: 'memory-thread', source: 'MEMORY.md', line: i + 1, text: t.slice(0, 280), ts, files: files ?? [] });
  });
  return out;
}

// ─── Phase core ──────────────────────────────────────────────────────────────

/** Overlay operator decisions on ideas (render time), so an edit needs only a re-render. */
export function applyDecisions(ideas: readonly IdeaEntry[], decisions: IdeaDecisions): IdeaEntry[] {
  return ideas.map((i) => {
    const d = decisions[i.id];
    if (!d) return i;
    const out: IdeaEntry = { ...i, status: d.status ?? i.status };
    if (d.note !== undefined) out.note = d.note;
    return out;
  });
}

/**
 * Counts that survey seeds state in their text (files, test importers,
 * referring concepts). They change between dreams, so they are left out of
 * the id: otherwise a recorded decision stops applying when a count moves
 * (found by the 2026-12-10 dream session, work station).
 */
export const VOLATILE_ID_TEXT: readonly RegExp[] = Object.freeze([
  /\s*\(adoption [^)]*\)/gi,
  /;\s*\d+ concepts? already refers? to it/gi,
  /\s*\(\d+ concepts?\)/gi,
]);

/** FNV-1a hex, for stable idea ids. Volatile counts (VOLATILE_ID_TEXT) do not change the id. */
export function ideaId(source: string, text: string): string {
  const stable = VOLATILE_ID_TEXT.reduce((t, re) => t.replace(re, ''), text);
  const s = source + '\u0000' + stable.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return 'idea-' + (h >>> 0).toString(16).padStart(8, '0');
}

/** Decay class per seed kind (CHOSEN mapping onto the ScrubJay table). */
const KIND_DECAY: Record<SeedKind, PerishabilityLabel> = {
  'open-question': 'factual',
  paper: 'factual',
  'memory-thread': 'procedural',
  'memory-gap': 'procedural',
  followup: 'procedural',
  'module-wiring': 'factual',
  'concept-gap': 'factual',
  'code-note': 'procedural',
};

export interface IdeationConfig {
  /** CHOSEN: Jaccard on distinctive terms at which seeds are one idea. */
  clusterThreshold: number;
  /** CHOSEN: Jaccard at which a paper bridges to a question. */
  bridgeThreshold: number;
  /** CHOSEN: freshness below which an idea is archived, not listed. */
  minFreshness: number;
  /** CHOSEN: built-overlap at which an idea is marked as possibly built. */
  builtThreshold: number;
  momentumWindowMs: number;
  maxIdeas: number;
}

export const DEFAULT_IDEATION_CONFIG: Readonly<IdeationConfig> = Object.freeze({
  clusterThreshold: 0.4,
  bridgeThreshold: 0.08,
  minFreshness: 0.05,
  builtThreshold: 0.6,
  momentumWindowMs: 14 * 86_400_000,
  maxIdeas: 800,
});

export interface IdeationInput {
  dreamId: string;
  now: number;
  seeds: IdeaSeed[];
  /** Tokens naming src modules and files (dir and file names). */
  srcTerms: ReadonlySet<string>;
  /** Name + description of recently changed memories. */
  recentMemoryTexts: string[];
  decisions: IdeaDecisions;
  /** Earlier ideas by id: first-seen dream and times seen. */
  history: ReadonlyMap<string, { firstSeen: string; timesSeen: number }>;
}

function distinctive(text: string, df: ReadonlyMap<string, number>, n: number): Set<string> {
  const out = new Set<string>();
  for (const t of tokenize(text)) {
    if (t.length < 4 || /^[\d.-]+$/.test(t)) continue;
    if ((df.get(t) ?? 0) > Math.max(3, n * 0.08)) continue; // too common to identify an idea
    out.add(t);
  }
  return out;
}

function jaccard(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / (a.size + b.size - inter);
}

/**
 * CHOSEN prior per seed kind: research questions and picked papers outrank
 * operational follow-ups, which are numerous and mostly short-lived. Since
 * boards exist (ideaBoard) the prior orders ideas within a board and the
 * digest gives each board its own quota, so research no longer crowds out work.
 */
export const KIND_PRIOR: Record<SeedKind, number> = {
  'open-question': 1,
  paper: 0.9,
  'memory-gap': 0.8,
  'memory-thread': 0.7,
  followup: 0.6,
  'module-wiring': 0.65,
  'concept-gap': 0.55,
  'code-note': 0.6,
};

/** A repo path (dir/file.ext or a known top-level dir), as idea text names it. */
const LOCATOR_PATH = /(?:^|[\s(])(?:\.{1,2}\/)?[\w.-]+\/[\w./-]*\.(?:tsx?|[cm]?js|json|md|rs|py|sh|ya?ml|toml|glsl)\b|\b(?:src|tools|scripts|docs|desktop|src-tauri|project-claude|\.planning|\.claude|\.college)\/[\w.-]+/;
/** A code symbol: camelCase identifier or a call. */
const LOCATOR_SYMBOL = /\b(?!arXiv\b)[a-z][a-z0-9]+[A-Z][A-Za-z0-9]*\b|\b[A-Za-z_]\w*\(\)/;
/** A command an operator can run. */
const LOCATOR_COMMAND = /\b(?:npx \w|npm (?:run|test)\b|vitest\b|tsc\b|cargo (?:test|build|run)\b|node [\w./-]+\.[cm]?js\b|git (?:status|log|diff|grep|ls-files|tag|show|rev-parse|branch)\b|gh (?:pr|run|release|api)\b|skill-creator [a-z])/;
/** A check that would show the idea done. */
const DONE_CHECK = /\b(?:done when|until (?:the |it |its |a )?(?:tests?|check|gate|suite)|pass(?:es|ing)? (?:the |its |a )?(?:tests?|check|gate|suite)|fails? closed|exit(?: code)? 0|tests? (?:pass|fail|that|for)|a test\b|acceptance|verify (?:that|by|with)|check(?: that|:)|measured? (?:by|with)|record why)\b/i;

/**
 * Actionability (CHOSEN heuristic, item 8 of the 2026-12-10 review): does the
 * idea name a locator (repo path, code symbol or command) and a check that
 * would show it done? Read from the title and seed texts only. A research
 * question that names a local path or command is one a local experiment
 * could answer, so the same term ranks those up within the research board.
 */
export function actionability(i: { title?: string; seeds?: readonly Pick<IdeaSeed, 'text'>[] }): { locator: boolean; check: boolean } {
  const text = [i.title ?? '', ...(i.seeds ?? []).map((s) => s.text)].join('\n');
  return {
    locator: LOCATOR_PATH.test(text) || LOCATOR_SYMBOL.test(text) || LOCATOR_COMMAND.test(text),
    check: DONE_CHECK.test(text),
  };
}

/** CHOSEN weights of the actionability term in rankScore. */
export const ACTIONABILITY_WEIGHT = Object.freeze({ locator: 0.3, check: 0.2 });

/**
 * Rank: best kind prior x freshness x log2(1 + support), plus momentum, a
 * bridge bonus, the actionability term (when title or seeds are given) and
 * the accepted bonus.
 */
export function rankScore(i: Pick<IdeaEntry, 'kinds' | 'freshness' | 'support' | 'momentum' | 'bridge' | 'status'> & Partial<Pick<IdeaEntry, 'title' | 'seeds'>>): number {
  const prior = Math.max(...i.kinds.map((k) => KIND_PRIOR[k] ?? 0.5));
  const a = actionability(i);
  return prior * i.freshness * Math.log2(1 + i.support) + 0.5 * i.momentum + (i.bridge ? 0.25 : 0)
    + (a.locator ? ACTIONABILITY_WEIGHT.locator : 0) + (a.check ? ACTIONABILITY_WEIGHT.check : 0)
    + (i.status === 'accepted' ? 1 : 0);
}

/** Group, age and rank seeds into ideas. Pure and deterministic. */
const SINGLE_KINDS: ReadonlySet<SeedKind> = new Set<SeedKind>(['paper', 'module-wiring', 'concept-gap']);

export function runIdeation(input: IdeationInput, config?: Partial<IdeationConfig>): { ideas: IdeaEntry[]; archived: number; seedCounts: Record<string, number> } {
  const cfg = { ...DEFAULT_IDEATION_CONFIG, ...(config ?? {}) };
  // MEMORY.md index lines are state, not follow-ups (2026-12-10 review, item 8):
  // memory-thread seeds no longer become ideas. The kind stays in SeedKind so
  // ideas in older records still read; seedsFromIndex is kept for its callers.
  const seeds = [...input.seeds]
    .filter((s) => s.kind !== 'memory-thread')
    .filter((s) => !isWithheldText(s.text) && !isWithheldText(s.source))
    .sort((a, b) => (a.source < b.source ? -1 : a.source > b.source ? 1 : a.line - b.line));
  const seedCounts: Record<string, number> = {};
  for (const s of seeds) seedCounts[s.kind] = (seedCounts[s.kind] ?? 0) + 1;
  const df = new Map<string, number>();
  for (const s of seeds) for (const t of tokenize(s.text)) df.set(t, (df.get(t) ?? 0) + 1);
  const toks = seeds.map((s) => distinctive(s.text, df, seeds.length));

  // Greedy clustering on distinctive terms. Papers stay single (they bridge);
  // survey seeds stay single (one module or one concept each, templated text).
  const clusters: { tokens: Set<string>; idx: number[] }[] = [];
  seeds.forEach((s, i) => {
    if (!SINGLE_KINDS.has(s.kind)) {
      let best = -1, bestSim = 0;
      clusters.forEach((c, k) => {
        if (SINGLE_KINDS.has(seeds[c.idx[0]].kind)) return;
        const sim = jaccard(toks[i], c.tokens);
        if (sim > bestSim) { bestSim = sim; best = k; }
      });
      if (best >= 0 && bestSim >= cfg.clusterThreshold) {
        clusters[best].idx.push(i);
        for (const t of toks[i]) clusters[best].tokens.add(t);
        return;
      }
    }
    clusters.push({ tokens: new Set(toks[i]), idx: [i] });
  });

  const recent = input.recentMemoryTexts.map((t) => tokenize(t));
  const paperIdx = seeds.map((s, i) => (s.kind === 'paper' ? i : -1)).filter((i) => i >= 0);
  let archived = 0;
  const ideas: IdeaEntry[] = [];
  for (const c of clusters) {
    const members = c.idx.map((i) => seeds[i]);
    const head = members[0];
    let freshness = 0;
    let newest = 0;
    for (const s of members) {
      const d = PERISHABILITY_FALLBACK[KIND_DECAY[s.kind]];
      freshness = Math.max(freshness, perishableUtility(1, d.pi, d.tauSec, Math.max(0, input.now - s.ts) / 1000));
      newest = Math.max(newest, s.ts);
    }
    const id = ideaId(head.source, head.text);
    const decision = input.decisions[id];
    if (freshness < cfg.minFreshness && !decision) { archived++; continue; }
    let momentum = 0;
    for (const r of recent) momentum = Math.max(momentum, keywordRelevance(c.tokens, r));
    let built = 0;
    for (const t of c.tokens) if (input.srcTerms.has(t)) built++;
    const entry: IdeaEntry = {
      id,
      title: head.text.length > 140 ? head.text.slice(0, 137) + '...' : head.text,
      kinds: [...new Set(members.map((m) => m.kind))].sort(),
      board: ideaBoard({ kinds: members.map((m) => m.kind) }),
      seeds: members.slice(0, 8),
      support: new Set(members.map((m) => m.source)).size,
      freshness: Number(freshness.toFixed(3)),
      ageDays: Number(((input.now - newest) / 86_400_000).toFixed(1)),
      momentum: Number(momentum.toFixed(3)),
      builtOverlap: c.tokens.size ? Number((built / c.tokens.size).toFixed(3)) : 0,
      status: decision?.status ?? 'open',
      firstSeen: input.history.get(id)?.firstSeen ?? input.dreamId,
      timesSeen: (input.history.get(id)?.timesSeen ?? 0) + 1,
    };
    if (decision?.note) entry.note = decision.note;
    if (head.kind !== 'paper') {
      let bestP = -1, bestSim = 0;
      for (const p of paperIdx) {
        const sim = jaccard(c.tokens, toks[p]);
        if (sim > bestSim) { bestSim = sim; bestP = p; }
      }
      if (bestP >= 0 && bestSim >= cfg.bridgeThreshold) {
        const p = seeds[bestP];
        entry.bridge = { arxiv: p.arxiv as string, text: p.text, source: p.source + ':' + p.line };
      }
    }
    ideas.push(entry);
  }
  ideas.sort((a, b) => rankScore(b) - rankScore(a) || (a.id < b.id ? -1 : 1));
  return { ideas: ideas.slice(0, cfg.maxIdeas), archived: archived + Math.max(0, ideas.length - cfg.maxIdeas), seedCounts };
}
