/**
 * Index drift check (dream phase 'index-drift').
 *
 * MEMORY.md is always loaded, and its lines restate locators (commit shas,
 * release versions, repo paths) that also live in the linked topic files and
 * in git. A locator that no longer holds is an always-loaded wrong fact. This
 * module verifies, per non-withheld index line:
 *
 *   - every local commit sha exists (dead sha) and is reachable from dev
 *     (not reachable: history rewritten or a side branch);
 *   - every "tag on <sha>" / "tag <sha>" claim matches what the nearest
 *     preceding version tag resolves to;
 *   - every repo-rooted path exists;
 *   - every sha and version the line states also appears in a linked topic
 *     file (index/topic drift: one side was updated without the other).
 *
 * Noise rules (from the 2026-12-09 index-drift experiment): a sha that does
 * not resolve locally, on a line that names another repository (owner/repo),
 * is counted as unverifiable here, never reported; paths without a known top
 * directory (module-relative, prose like a/b) are not checked; paths under an
 * ignored directory are checked only when probed; versions without a tag are
 * not findings (index lines carry deliberate forward references).
 *
 * Pure: no fs, no child_process, no clock. Repository facts come in as an
 * argument. Advisory only (severity info or review). Withheld memories are
 * skipped whole: a line that touches one is not analysed, and no withheld id,
 * name or text reaches the output. Topic bodies are searched, never copied.
 *
 * @module dream/index-drift
 */

import { expandToIndexItems, indexStructure, isWithheldText } from './memory-docs.js';
import { withheldMatcher } from './privacy.js';
import type { DreamFinding, DreamPhase, MemoryDoc, MemoryIndex } from './types.js';

// ─── Facts ───────────────────────────────────────────────────────────────────

/** Repository facts the check judges locators against (gathered by the caller). */
export interface IndexDriftFacts {
  /** True when the sha names a commit in this repo; null when unknown. */
  shaExists(sha: string): boolean | null;
  /** True when the commit is an ancestor of dev; null when unknown. */
  shaOnDev(sha: string): boolean | null;
  /** Tag names (e.g. v1.49.1137). */
  tags: ReadonlySet<string>;
  /** Tag name to the full sha of the commit it points at (annotated tags peeled). */
  tagSha: ReadonlyMap<string, string>;
  /** True when the repo-relative path (file or directory) exists. */
  pathExists(path: string): boolean;
  /** Repo-relative ignored directories; a path under one is checked only when probed. */
  ignoredDirs?: readonly string[];
  /** Paths the gatherer statted directly (exempt from the ignored-dir skip). */
  probed?: ReadonlySet<string>;
  /** Top-level directories of the repo; a path is repo-rooted when its first segment is one. */
  topDirs?: ReadonlySet<string>;
  /** This repository as owner/name, never treated as a foreign repo. */
  ownRepo?: string;
}

/** Top directories assumed when the facts carry none. */
export const DEFAULT_TOP_DIRS: ReadonlySet<string> = new Set([
  'src', 'src-tauri', 'desktop', 'tools', 'scripts', 'docs', 'project-claude', '.claude',
  '.planning', '.college', 'www', 'tests', 'test', 'examples', 'infra', 'lib', 'bin',
]);

// ─── Extraction ──────────────────────────────────────────────────────────────

/** A "tag on <sha>" claim: the nearest preceding version on the line names the tag. */
export interface TagClaim { tag: string; sha: string }

/** Locators stated on one index line. */
export interface Locators {
  /** Lower-case hex shas, 7-40 chars with a digit and a letter, in order, de-duplicated. */
  shas: string[];
  /** Shas in a clause that names another repository (owner/repo). */
  foreignShas: string[];
  /** True when the line names another repository anywhere. */
  namesForeignRepo: boolean;
  /** Full versions vX.Y.Z, in order, de-duplicated. */
  versions: string[];
  /** Repo-rooted path candidates (cleaned), in order, de-duplicated. */
  paths: string[];
  tagClaims: TagClaim[];
}

const SHA_RE = /(?<![\w#./-])[0-9a-fA-F]{7,40}(?![\w-])/g;
const VERSION_RE = /(?<![\w.])v(\d+\.\d+\.\d+)(?![\d.]*\d)/g;
const TAG_CLAIM_RE = /\btag(?:ged)?\s*(?:on|at|=|:)?\s*\x60?([0-9a-fA-F]{7,40})(?![\w-])/gi;
/**
 * owner/repo: a Capitalised mixed-case owner and a lower-case-initial repo
 * (Tibsfox/skills). Root paths here are lower-case, and prose pairs such as
 * PASS/FAIL, GPU/NVRTC or Commit/Patterns do not match.
 */
const FOREIGN_REPO_RE = /(?<![\w./-])([A-Z](?=[\w-]*[a-z])[\w-]*\/[a-z][\w.-]*[a-z0-9])(?![\w/])/g;
const KNOWN_EXT = /\.(?:ts|tsx|mts|cts|js|mjs|cjs|jsx|json|jsonl|md|mdx|rs|sh|bash|py|toml|ya?ml|glsl|wgsl|html|css|txt|sql|cu|c|h|cpp|lock)$/i;
/** Words right before a hex token that say it is not a commit. */
const NOT_SHA_BEFORE = /\b(?:arxiv|cert(?:ificate)?|md5|sha256|uuid|session|colou?r|hex)\b[\s:#-]*$/i;

function uniq<T>(xs: T[]): T[] { return [...new Set(xs)]; }

/** Start of the clause holding column at: after a semicolon, a spaced dash, pipe or middot, a sentence end, or a link target. */
function clauseStart(line: string, at: number): number {
  let s = 0;
  const re = /;|\s[—–|·]\s|\.\s|\]\(/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line)) !== null && m.index < at) s = m.index + m[0].length;
  return s;
}

function foreignRepos(line: string, ownRepo?: string): Array<{ at: number; name: string }> {
  const out: Array<{ at: number; name: string }> = [];
  for (const m of line.matchAll(FOREIGN_REPO_RE)) {
    const name = m[1];
    if (ownRepo && name.toLowerCase() === ownRepo.toLowerCase()) continue;
    if (KNOWN_EXT.test(name)) continue;
    out.push({ at: m.index ?? 0, name });
  }
  return out;
}

/** Clean a raw path token; null when it is not a checkable repo-rooted path. */
export function cleanPath(raw: string, topDirs: ReadonlySet<string> = DEFAULT_TOP_DIRS): string | null {
  let p = raw.trim().replace(/^[\x60'"(<[]+|[\x60'")>\],;:!?.]+$/g, '');
  p = p.replace(/:\d+(?:[-:]\d+)?$/, '').replace(/[.:]+$/, '');
  if (!p.includes('/')) return null;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/|~)/i.test(p)) return null;
  if (/[=<>*\x7b\x7d|$\s[\]]|\.\.|NNN|XXX/.test(p)) return null;
  p = p.replace(/^\.\//, '').replace(/\/+$/, '');
  const segs = p.split('/');
  if (segs.some((s) => s.length === 0)) return null;
  if (!topDirs.has(segs[0])) return null;
  if (!/^[\w.@-]+(?:\/[\w.@-]+)*$/.test(p)) return null;
  return p;
}

/**
 * Locators stated on one line. Paths are taken from backticked spans (split
 * on whitespace, so a command's file argument counts) and from bare
 * slash-bearing tokens, and kept only when repo-rooted (first segment a known
 * top directory). Hex tokens need a digit and a letter, and are skipped after
 * words that mark them as something else (arxiv, cert, md5, ...).
 */
export function extractLocators(line: string, opts: { topDirs?: ReadonlySet<string>; ownRepo?: string } = {}): Locators {
  const topDirs = opts.topDirs ?? DEFAULT_TOP_DIRS;
  const repos = foreignRepos(line, opts.ownRepo);
  const shas: string[] = [];
  const foreign: string[] = [];
  for (const m of line.matchAll(SHA_RE)) {
    const tok = m[0];
    if (!/\d/.test(tok) || !/[a-f]/i.test(tok)) continue;
    const at = m.index ?? 0;
    if (NOT_SHA_BEFORE.test(line.slice(Math.max(0, at - 24), at))) continue;
    const sha = tok.toLowerCase();
    shas.push(sha);
    const cs = clauseStart(line, at);
    if (repos.some((r) => r.at >= cs && r.at < at)) foreign.push(sha);
  }
  const versions = uniq([...line.matchAll(VERSION_RE)].map((m) => 'v' + m[1]));
  const claims = new Map<string, TagClaim>();
  for (const m of line.matchAll(TAG_CLAIM_RE)) {
    const at = m.index ?? 0;
    const sha = m[1].toLowerCase();
    if (!/\d/.test(sha) || !/[a-f]/i.test(sha)) continue;
    let tag: string | null = null;
    for (const v of line.matchAll(VERSION_RE)) if ((v.index ?? 0) < at) tag = 'v' + v[1];
    if (tag) claims.set(tag + '@' + sha, { tag, sha });
  }
  const raws: string[] = [];
  const ticked = /\x60([^\x60\n]+)\x60/g;
  for (const m of line.matchAll(ticked)) for (const w of m[1].split(/\s+/)) raws.push(w);
  const unticked = line.replace(ticked, ' ').replace(/\]\([^)]*\)/g, '] ');
  for (const w of unticked.split(/\s+/)) if (w.includes('/')) raws.push(w);
  const paths: string[] = [];
  for (const r of raws) {
    const p = cleanPath(r, topDirs);
    if (p) paths.push(p);
  }
  return { shas: uniq(shas), foreignShas: uniq(foreign), namesForeignRepo: repos.length > 0, versions, paths: uniq(paths), tagClaims: [...claims.values()] };
}

// ─── Topic comparison ────────────────────────────────────────────────────────

/** True when the topic text carries the sha (by its 7-char prefix, case-insensitive). */
export function topicHasSha(text: string, sha: string): boolean {
  return new RegExp('(?<![0-9a-f])' + sha.slice(0, 7).replace(/[^0-9a-f]/gi, ''), 'i').test(text);
}

/**
 * True when the topic text carries the version vX.Y.Z, written in full
 * (with or without the v), or in the short patch form vZ (v1043 for
 * v1.49.1043) that topics use.
 */
export function topicHasVersion(text: string, version: string): boolean {
  const core = version.replace(/^v/, '');
  if (!/^\d+\.\d+\.\d+$/.test(core)) return false;
  const patch = core.split('.').pop() as string;
  return new RegExp('(?<![\\w.])v?' + core.replace(/\./g, '\\.') + '(?!\\d)').test(text)
    || new RegExp('(?<![\\w.])v' + patch + '(?![\\d.])').test(text);
}

// ─── Analysis ────────────────────────────────────────────────────────────────

export type DriftKind = 'dead-sha' | 'sha-off-dev' | 'tag-mismatch' | 'missing-path' | 'topic-drift';

export interface IndexDriftStats {
  linesAnalysed: number;
  linesSkippedWithheld: number;
  linesWithLocators: number;
  shas: number;
  foreignUnverified: number;
  versions: number;
  paths: number;
  pathsSkippedIgnored: number;
  tagClaims: number;
  byKind: Record<DriftKind, number>;
}

/** CHOSEN: findings listed before the remainder is summarised. */
const MAX_LISTED = 40;

interface Hit { kind: DriftKind; line: number; token: string; topics: string[]; extra?: string }

function underIgnored(p: string, dirs: readonly string[]): boolean {
  return dirs.some((d) => { const x = d.replace(/\/+$/, ''); return x.length > 0 && (p === x || p.startsWith(x + '/')); });
}

const TEXT: Record<DriftKind, { title: (h: Hit) => string; detail: (h: Hit) => string; action: string }> = {
  'dead-sha': {
    title: (h) => 'Index line ' + h.line + ' cites a commit that does not exist',
    detail: (h) => 'MEMORY.md line ' + h.line + ' states ' + h.token + ', which names no commit in this repository.',
    action: 'Correct the sha from the topic file or git log, or say which repository it belongs to.',
  },
  'sha-off-dev': {
    title: (h) => 'Index line ' + h.line + ' cites a commit not reachable from dev',
    detail: (h) => 'MEMORY.md line ' + h.line + ' states ' + h.token + '; the commit exists but is not an ancestor of dev (history rewritten, or a side branch).',
    action: 'Point the line at the commit that landed on dev, or say the sha is from a side branch.',
  },
  'tag-mismatch': {
    title: (h) => 'Index line ' + h.line + ' tag claim does not match git',
    detail: (h) => 'MEMORY.md line ' + h.line + ' says the tag is on ' + h.token + '; git says ' + (h.extra ?? '') + '.',
    action: 'Re-read the tag target (git rev-list -n1 <tag>) and correct the line.',
  },
  'missing-path': {
    title: (h) => 'Index line ' + h.line + ' names a path that does not exist',
    detail: (h) => 'MEMORY.md line ' + h.line + ' names ' + h.token + ', which is not in the working tree.',
    action: 'Update the path to where the file lives now, or drop it if the thing was removed.',
  },
  'topic-drift': {
    title: (h) => 'Index line ' + h.line + ' states locators its topic file lacks',
    detail: (h) => 'MEMORY.md line ' + h.line + ' states ' + h.token + ', which the linked topic file does not contain. One side was updated without the other.',
    action: 'Decide which side is current and bring the other into line in the same edit (index lines paraphrase, so check before changing).',
  },
};

const ORDER: DriftKind[] = ['tag-mismatch', 'dead-sha', 'sha-off-dev', 'missing-path', 'topic-drift'];

/**
 * The MEMORY.md lines this check may read: non-blank, outside fences and HTML comments, and
 * touching no withheld memory. A line is skipped when an entry on it is
 * flagged or links a withheld file, when the parser withheld it (a marked
 * heading above it), when its text falls in a withheld class or names a
 * withheld memory, or when a [[slug]] on it is withheld. A list item is
 * judged whole: when any of its lines is skipped, its wrapped continuation
 * lines and nested items (indexItemTree) are skipped with it. Works with a plain
 * Set of ids; a WithheldSet's indexLines are honoured too. Pure.
 */
export function visibleIndexLines(
  index: MemoryIndex | null,
  rawIndexText: string,
  docs: readonly MemoryDoc[],
  withheldIds: ReadonlySet<string>,
): { lines: Array<{ line: number; text: string }>; skipped: number } {
  const out: Array<{ line: number; text: string }> = [];
  if (!index) return { lines: out, skipped: 0 };
  const base = (id: string) => (id.split('/').pop() ?? id).toLowerCase();
  const withheldBase = new Set([...withheldIds].map(base));
  const isWithheldDoc = (d: MemoryDoc) => d.withheld || withheldIds.has(d.id) || withheldBase.has(base(d.id));
  const byBase = new Map<string, MemoryDoc>();
  for (const d of docs) byBase.set(base(d.id), d);
  const hiddenNames: string[] = [];
  for (const d of docs) if (isWithheldDoc(d)) hiddenNames.push(d.name);
  const hiddenNameSet = new Set(hiddenNames.map((n) => n.trim().toLowerCase()));
  const matcher = withheldMatcher(withheldIds, hiddenNames);
  const info = index as MemoryIndex & { withheldLines?: Iterable<number>; withheldFiles?: Iterable<string> };
  const ws = withheldIds as ReadonlySet<string> & { indexLines?: ReadonlySet<number> };
  const lineHidden = new Set<number>([...(info.withheldLines ?? []), ...(ws.indexLines ?? [])]);
  const hiddenFiles = new Set<string>([...(info.withheldFiles ?? [])].map(base));
  const entriesByLine = new Map<number, MemoryIndex['entries']>();
  for (const e of index.entries) { const l = entriesByLine.get(e.line) ?? []; l.push(e); entriesByLine.set(e.line, l); }
  const fileHidden = (f: string) => withheldBase.has(base(f)) || hiddenFiles.has(base(f)) || (byBase.get(base(f))?.withheld ?? false);
  const slugHidden = (slug: string) => {
    const k = slug.trim().toLowerCase();
    return fileHidden(k.endsWith('.md') ? k : k + '.md') || hiddenNameSet.has(k);
  };

  const candidates: Array<{ line: number; text: string }> = [];
  const hidden = new Set<number>();
  const text = rawIndexText.replace(/^\uFEFF/, '');
  // Fenced lines (CommonMark fences) and HTML comment lines are never read.
  const st = indexStructure(text);
  text.split(/\r?\n/).forEach((line, i) => {
    const n = i + 1;
    if (st.opaque.has(n) || line.trim() === '') return;
    candidates.push({ line: n, text: line });
    const entries = entriesByLine.get(n) ?? [];
    const withheld = lineHidden.has(n)
      || entries.some((e) => e.flagged || fileHidden(e.file))
      || isWithheldText(line)
      || matcher.hiddenText(line)
      || [...line.matchAll(/\[\[([^\]\n]+)\]\]/g)].some((m) => slugHidden(m[1]));
    if (withheld) hidden.add(n);
  });
  // A list item is withheld on every line: its wrapped continuation lines and the items nested below it too.
  const hiddenAll = expandToIndexItems(hidden, st.tree);
  let skipped = 0;
  for (const c of candidates) { if (hiddenAll.has(c.line)) skipped++; else out.push(c); }
  return { lines: out, skipped };
}

/**
 * The shas and paths the gatherer must resolve: those on visible lines only,
 * so nothing from a withheld line reaches a git argument or a stat. Pure.
 */
export function driftCandidates(
  index: MemoryIndex | null,
  rawIndexText: string,
  docs: readonly MemoryDoc[],
  withheldIds: ReadonlySet<string>,
  opts: { topDirs?: ReadonlySet<string>; ownRepo?: string } = {},
): { shas: string[]; paths: string[] } {
  const shas = new Set<string>();
  const paths = new Set<string>();
  for (const { text } of visibleIndexLines(index, rawIndexText, docs, withheldIds).lines) {
    const loc = extractLocators(text, opts);
    for (const s of loc.shas) shas.add(s);
    for (const c of loc.tagClaims) shas.add(c.sha);
    for (const p of loc.paths) paths.add(p);
  }
  return { shas: [...shas].sort(), paths: [...paths].sort() };
}

/**
 * Full analysis: findings plus counts. index null (no MEMORY.md) analyses
 * nothing. docs may be the full or the filtered list. Pure.
 */
export function analyzeIndexDrift(
  index: MemoryIndex | null,
  rawIndexText: string,
  docs: readonly MemoryDoc[],
  facts: IndexDriftFacts,
  withheldIds: ReadonlySet<string>,
): { findings: DreamFinding[]; stats: IndexDriftStats } {
  const byKind: Record<DriftKind, number> = { 'dead-sha': 0, 'sha-off-dev': 0, 'tag-mismatch': 0, 'missing-path': 0, 'topic-drift': 0 };
  const stats: IndexDriftStats = { linesAnalysed: 0, linesSkippedWithheld: 0, linesWithLocators: 0, shas: 0, foreignUnverified: 0, versions: 0, paths: 0, pathsSkippedIgnored: 0, tagClaims: 0, byKind };
  if (!index) return { findings: [], stats };
  const base = (id: string) => (id.split('/').pop() ?? id).toLowerCase();
  const withheldBase = new Set([...withheldIds].map(base));
  const isWithheldDoc = (d: MemoryDoc) => d.withheld || withheldIds.has(d.id) || withheldBase.has(base(d.id));
  const byBase = new Map<string, MemoryDoc>();
  for (const d of docs) byBase.set(base(d.id), d);
  const vis = visibleIndexLines(index, rawIndexText, docs, withheldIds);
  stats.linesSkippedWithheld = vis.skipped;
  const ignored = facts.ignoredDirs ?? [];
  const topDirs = facts.topDirs ?? DEFAULT_TOP_DIRS;
  const hits: Hit[] = [];
  for (const { line: n, text: line } of vis.lines) {
    stats.linesAnalysed++;
    const loc = extractLocators(line, { topDirs, ownRepo: facts.ownRepo });
    if (loc.shas.length + loc.versions.length + loc.paths.length === 0) continue;
    stats.linesWithLocators++;
    // Linked visible topic docs on this line.
    const topicDocs: MemoryDoc[] = [];
    for (const m of line.matchAll(/\[[^\]\n]*\]\(<?([^)\s>]+\.md)(?:[#?][^)]*)?>?\)/g)) {
      const d = byBase.get(base(m[1]));
      if (d && !isWithheldDoc(d) && !topicDocs.includes(d)) topicDocs.push(d);
    }
    const topics = topicDocs.map((d) => d.id);
    const absentFromAll = (has: (t: string) => boolean) => topicDocs.length > 0 && topicDocs.every((d) => !has(d.description + '\n' + d.body));

    for (const sha of loc.shas) {
      stats.shas++;
      const exists = facts.shaExists(sha);
      if (exists === false) {
        if (loc.foreignShas.includes(sha) || loc.namesForeignRepo) { stats.foreignUnverified++; continue; }
        hits.push({ kind: 'dead-sha', line: n, token: sha, topics });
        continue;
      }
      if (loc.foreignShas.includes(sha)) continue;
      if (exists === true && facts.shaOnDev(sha) === false) hits.push({ kind: 'sha-off-dev', line: n, token: sha, topics });
    }
    for (const c of loc.tagClaims) {
      stats.tagClaims++;
      if (!facts.tags.has(c.tag)) { hits.push({ kind: 'tag-mismatch', line: n, token: c.sha, topics, extra: 'there is no tag ' + c.tag }); continue; }
      const target = facts.tagSha.get(c.tag);
      if (target !== undefined && !target.toLowerCase().startsWith(c.sha)) hits.push({ kind: 'tag-mismatch', line: n, token: c.sha, topics, extra: c.tag + ' is on ' + target.slice(0, Math.max(9, c.sha.length)) });
    }
    stats.versions += loc.versions.length;
    for (const p of loc.paths) {
      if (underIgnored(p, ignored) && !(facts.probed?.has(p) ?? false)) { stats.pathsSkippedIgnored++; continue; }
      stats.paths++;
      if (!facts.pathExists(p)) hits.push({ kind: 'missing-path', line: n, token: p, topics });
    }
    // Index/topic drift: shas and versions the line states that no linked topic carries.
    const missing: string[] = [];
    for (const sha of loc.shas) if (absentFromAll((t) => topicHasSha(t, sha))) missing.push(sha);
    for (const v of loc.versions) if (absentFromAll((t) => topicHasVersion(t, v))) missing.push(v);
    if (missing.length > 0) hits.push({ kind: 'topic-drift', line: n, token: missing.join(', '), topics });
  }

  for (const h of hits) byKind[h.kind]++;
  const findings: DreamFinding[] = [];
  const sorted = [...hits].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.line - b.line || (a.token < b.token ? -1 : a.token > b.token ? 1 : 0));
  for (const h of sorted.slice(0, MAX_LISTED)) {
    const t = TEXT[h.kind];
    findings.push({ id: 'drift-' + findings.length, severity: 'review', title: t.title(h), detail: t.detail(h), memoryIds: h.topics, evidence: ['MEMORY.md:' + h.line], action: t.action });
  }
  if (sorted.length > MAX_LISTED) {
    findings.push({
      id: 'drift-' + findings.length, severity: 'info', title: (sorted.length - MAX_LISTED) + ' more index locator problems',
      detail: 'The first ' + MAX_LISTED + ' are listed; the rest are of the same kinds.',
      memoryIds: [], evidence: [], action: 'Fix the listed ones and dream again.',
    });
  }
  return { findings, stats };
}

/** Findings only. Pure. */
export function indexDriftFindings(
  index: MemoryIndex | null,
  rawIndexText: string,
  docs: readonly MemoryDoc[],
  facts: IndexDriftFacts,
  withheldIds: ReadonlySet<string>,
): DreamFinding[] {
  return analyzeIndexDrift(index, rawIndexText, docs, facts, withheldIds).findings;
}

/** The phase wrapper for session.ts. Pure. */
export function phaseIndexDrift(
  index: MemoryIndex | null,
  rawIndexText: string,
  docs: readonly MemoryDoc[],
  facts: IndexDriftFacts,
  withheldIds: ReadonlySet<string>,
): DreamPhase {
  const { findings, stats } = analyzeIndexDrift(index, rawIndexText, docs, facts, withheldIds);
  return {
    id: 'index-drift', title: 'Index locator drift', stage: 'Hypnagogia',
    summary: 'Checks the shas, tag claims and paths that always-loaded index lines state against git and against their topic files.',
    papers: [{ arxiv: '2609.05510', use: 'Memory as infrastructure: health checks that make every failure visible, none silent.' }],
    findings,
    stats: {
      'lines analysed': stats.linesAnalysed,
      'lines withheld': stats.linesSkippedWithheld,
      'lines with locators': stats.linesWithLocators,
      'shas': stats.shas,
      'tag claims': stats.tagClaims,
      'paths checked': stats.paths,
      'unverifiable (other repo)': stats.foreignUnverified,
    },
  };
}
