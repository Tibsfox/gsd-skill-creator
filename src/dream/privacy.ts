/**
 * The one withheld-material scrub of the dream engine. Every reader (the wiki,
 * rescrub of data/, gather, views, lineage, search, eval, probes, the CLI and
 * the MCP dream tools through the wiki.ts wrappers) goes through
 * scrubDreamRecord, so no path applies a weaker filter than another.
 *
 * Pure: no fs, no clock. Imports only memory-docs at run time (types
 * elsewhere), so wiki.ts, run.ts and gather.ts can all import it without a
 * cycle.
 *
 * The withheld set is the one withheldIdsOf(docs, index) builds: memory ids,
 * plus (attached to the Set) the names and MEMORY.md link titles of those
 * memories and the index lines that list them. A bare Set of ids also works;
 * names then come from the record's own memories.
 *
 * @module dream/privacy
 */

import type { DreamSessionRecord, MemoryNote } from './types.js';
import type { IdeaDecisions, IdeaEntry, IdeaSeed } from './ideation.js';
import { isWithheldText, type WithheldSet } from './memory-docs.js';

/** Text and id checks built from one withheld set. */
export interface WithheldMatcher {
  /** A memory id, file name, slug or link target that is withheld. */
  hiddenId(id: string | undefined): boolean;
  /** A text in a withheld class, or one that names a withheld id, slug or name. */
  hiddenText(s: string | undefined): boolean;
  /** Add the names of more withheld memories (e.g. the record's own). */
  addNames(names: Iterable<string>): void;
}

/**
 * An index title is used as a text key only when it is distinctive:
 * at least 10 characters and more than one word (or a slug). A one-word
 * title such as "Legal" would otherwise drop every text that uses the word.
 */
function distinctiveName(n: string): boolean {
  const t = n.trim();
  return t.length >= 10 && /[\s_./-]/.test(t);
}

function nameLike(n: string): boolean {
  const t = n.trim();
  return t.length >= 4 && (/[\s_./-]/.test(t) || t.length >= 12);
}

/**
 * Common English words that are never used as a one-word name key, even for a
 * memory withheld explicitly: a memory named "Release" must not withhold every
 * text that says release. Ids and exact references still catch it.
 */
const COMMON_WORDS = new Set([
  'action', 'actions', 'agents', 'archive', 'background', 'branch', 'budget', 'change', 'changes', 'config', 'context',
  'current', 'default', 'design', 'details', 'feature', 'features', 'feedback', 'general', 'history', 'identity',
  'ideas', 'import', 'important', 'install', 'journal', 'legacy', 'manual', 'memory', 'memories', 'minutes', 'notes',
  'personal', 'planning', 'policy', 'private', 'process', 'profile', 'project', 'projects', 'record', 'records',
  'reference', 'release', 'releases', 'report', 'research', 'review', 'roadmap', 'security', 'session', 'sessions',
  'settings', 'status', 'summary', 'system', 'things', 'update', 'updates', 'workflow', 'secrets', 'passwords',
]);

/**
 * A name of a memory withheld by an explicit route is a key from 6 characters,
 * one word included (a codename such as "Brightpay"), unless it is a common word.
 * Trade-off: a short codename that is also an ordinary word in other text (an
 * uncommon one the stop list misses) withholds that text too; that is the
 * fail-closed side. Pattern-only withholds keep the narrower nameLike rule.
 */
function explicitNameLike(n: string): boolean {
  const t = n.trim();
  if (t.length < 6) return false;
  if (/[\s_./-]/.test(t)) return nameLike(t);
  return !COMMON_WORDS.has(t.toLowerCase());
}

function lower(s: string): string { return s.toLowerCase(); }

/**
 * True when key occurs in text as a whole word: no letter or digit glued to
 * either end. With slugGlued (MEMORY.md link titles), a slug separator (- _ .)
 * between it and another letter or digit also glues, so a title "x-ii" does not
 * match inside an id "x-ii-launch.md"; a sentence-final period still ends a
 * word. Memory names keep the plain boundary (fail closed: "post-Name" matches).
 */
function containsWord(text: string, key: string, slugGlued = true): boolean {
  const glued = (sep: string, beyond: string) => /[a-z0-9]/.test(sep) || (slugGlued && /[-_.]/.test(sep) && /[a-z0-9]/.test(beyond));
  let i = text.indexOf(key);
  while (i >= 0) {
    const before = i === 0 ? '' : text[i - 1];
    const before2 = i < 2 ? '' : text[i - 2];
    const after = text[i + key.length] ?? '';
    const after2 = text[i + key.length + 1] ?? '';
    if (!glued(before, before2) && !glued(after, after2)) return true;
    i = text.indexOf(key, i + 1);
  }
  return false;
}

/** Build the matcher for a withheld set (ids, with optional names and titles attached). */
export function withheldMatcher(withheld?: ReadonlySet<string> | null, extraNames: Iterable<string> = []): WithheldMatcher {
  const ids = new Set<string>();
  for (const id of withheld ?? []) {
    const base = lower(id.split('/').pop() ?? id);
    ids.add(base); ids.add(base.replace(/\.md$/, ''));
  }
  // Ids and slugs are file names: matched as plain substrings (case-insensitive).
  // A bare slug counts only when it looks like one (a separator or 12+ chars):
  // a memory saved as nasa.md must not withhold every text that says NASA.
  const idKeys = [...ids].filter((k) => k.length >= 4 && (k.endsWith('.md') || /[-_.]/.test(k) || k.length >= 12));
  const nameKeys = new Set<string>();
  // Memory names match as whole words when they look like a name, not a word:
  // 4+ characters with a space or separator, or 12+ (the bare-slug rule), so a
  // memory named "Gamma" does not withhold every text that says gamma; ids and
  // exact references still catch it. MEMORY.md link titles need more (distinctiveName).
  const addNames = (names: Iterable<string>) => { for (const n of names) if (typeof n === 'string' && nameLike(n)) nameKeys.add(lower(n.trim())); };
  const ws = withheld as Partial<WithheldSet> | null | undefined;
  if (ws?.names) addNames(ws.names);
  if (ws?.explicitNames) for (const n of ws.explicitNames) if (typeof n === 'string' && explicitNameLike(n)) nameKeys.add(lower(n.trim()));
  const titleKeys = new Set<string>();
  if (ws?.titles) for (const t of ws.titles) if (distinctiveName(t)) titleKeys.add(lower(t.trim()));
  addNames(extraNames);
  const hiddenId = (id: string | undefined): boolean => {
    if (typeof id !== 'string' || id.length === 0) return false;
    const base = lower(id.split('/').pop() ?? id);
    return ids.has(base) || ids.has(base.replace(/\.md$/, '')) || isWithheldText(id);
  };
  const hiddenText = (s: string | undefined): boolean => {
    if (typeof s !== 'string' || s.length === 0) return false;
    if (isWithheldText(s)) return true;
    const t = lower(s);
    if (idKeys.some((k) => t.includes(k))) return true;
    for (const k of nameKeys) if (containsWord(t, k, false)) return true;
    for (const k of titleKeys) if (!nameKeys.has(k) && containsWord(t, k, true)) return true;
    return false;
  };
  return { hiddenId, hiddenText, addNames };
}

/** MEMORY.md lines that list a withheld memory, when the set carries them. */
function indexLinesOf(withheld?: ReadonlySet<string> | null): ReadonlySet<number> {
  return (withheld as Partial<WithheldSet> | null | undefined)?.indexLines ?? new Set<number>();
}

/** A seed that quotes, cites or comes from withheld material. */
function seedHidden(s: IdeaSeed, m: WithheldMatcher, lines: ReadonlySet<number>): boolean {
  if (m.hiddenText(s.source) || m.hiddenText(s.text)) return true;
  if (s.source !== 'MEMORY.md' && m.hiddenId(s.source)) return true;
  // A seed that records its linked files is judged by those files only: its
  // MEMORY.md line number refers to the index as it was at dream time, and lines
  // move. The line-number check is a fallback for older seeds without files.
  if (s.files !== undefined) return s.files.some((f) => m.hiddenId(f));
  return s.kind === 'memory-thread' && s.source === 'MEMORY.md' && lines.has(s.line);
}

/**
 * The strongest scrub, applied by every reader. Drops withheld memories (by
 * flag, id, name or description) and every link, edge and finding reference to
 * them; drops findings whose title, detail, action or evidence is withheld or
 * names a withheld memory; drops ideas whose title, seeds (text, source, linked
 * files, MEMORY.md line) or bridge is withheld, and blanks a withheld note;
 * drops brainstorm sessions of dropped ideas or with withheld text; filters
 * project areas and unwritten targets. Keys absent from the input stay absent.
 */
export function scrubDreamRecord(r: DreamSessionRecord, withheld?: ReadonlySet<string> | null): DreamSessionRecord {
  const m = withheldMatcher(withheld);
  const lines = indexLinesOf(withheld);
  const memHidden = (x: MemoryNote) => x.withheld === true || m.hiddenId(x.id) || isWithheldText(x.name) || isWithheldText(x.description);
  const dropped = r.memories.filter(memHidden);
  const drop = new Set(dropped.map((x) => x.id));
  const dropRef = new Set<string>();
  for (const x of dropped) { dropRef.add(x.id); dropRef.add(x.name); dropRef.add(x.id.replace(/\.md$/, '')); }
  // Names of memories dropped here, so text that quotes one goes too.
  m.addNames(dropped.map((x) => x.name));
  const refHidden = (s: string) => dropRef.has(s) || m.hiddenId(s);
  const keepId = (id: string) => !drop.has(id) && !m.hiddenId(id);
  const phases = r.phases.map((p) => ({
    ...p,
    findings: p.findings
      .filter((f) => !m.hiddenText(f.title) && !m.hiddenText(f.detail) && !m.hiddenText(f.action) && !(f.evidence ?? []).some((e) => typeof e === 'string' ? m.hiddenText(e) : m.hiddenText(JSON.stringify(e))))
      // A relation finding (echo family, cross-domain pair, replay cluster) describes
      // its members together: its title and detail are computed against every
      // member, so one withheld member drops it. Others keep their visible members.
      .filter((f) => f.memoryIds.length === 0 || (RELATION_PHASES.has(p.id) ? f.memoryIds.every(keepId) : f.memoryIds.some(keepId)))
      .map((f) => ({ ...f, memoryIds: f.memoryIds.filter(keepId) })),
  }));
  // Finding references on memories: only to findings that survive.
  const allFindingRefs = new Set<string>();
  const keptFindingRefs = new Set<string>();
  for (const p of r.phases) for (const f of p.findings) { allFindingRefs.add(f.id); allFindingRefs.add(p.id + '/' + f.id); }
  for (const p of phases) for (const f of p.findings) { keptFindingRefs.add(f.id); keptFindingRefs.add(p.id + '/' + f.id); }
  const keepFindingRef = (id: string) => !allFindingRefs.has(id) || keptFindingRefs.has(id);
  const out: DreamSessionRecord = {
    ...r,
    memories: r.memories.filter((x) => !drop.has(x.id)).map((x) => ({
      ...x,
      // A visible memory that quotes a withheld name or title keeps its place in
      // the graph but loses the quoting text (name falls back to its id).
      ...(m.hiddenText(x.name) ? { name: x.id.replace(/\.md$/, '') } : {}),
      ...(m.hiddenText(x.description) ? { description: '' } : {}),
      findingIds: x.findingIds.filter(keepFindingRef),
      links: x.links.filter((l) => !refHidden(l) && !m.hiddenText(l)),
    })),
    phases,
  };
  if (r.ideas !== undefined) {
    out.ideas = r.ideas
      .filter((i) => !m.hiddenText(i.title) && !m.hiddenText(i.id) &&
        !(i.bridge && (m.hiddenText(i.bridge.text) || m.hiddenText(i.bridge.source))) &&
        !i.seeds.some((s) => seedHidden(s, m, lines)))
      .map((i) => (m.hiddenText(i.note) ? withoutNote(i) : i));
  }
  const ideaIds = out.ideas ? new Set(out.ideas.map((i) => i.id)) : null;
  if (r.project) {
    out.project = {
      ...r.project,
      areas: r.project.areas.filter((a) => !m.hiddenText(a.path)),
      unwritten: r.project.unwritten.filter((u) => !m.hiddenText(u.target) && !u.from.some((f) => m.hiddenText(f.file))),
    };
  }
  if (r.edges !== undefined) out.edges = r.edges.filter((e) => !refHidden(e.from) && !refHidden(e.to));
  if (r.brainstorm !== undefined) {
    out.brainstorm = r.brainstorm.filter((s) => (!ideaIds || ideaIds.has(s.ideaId)) &&
      ![s.ideaId, s.ideaTitle, s.rationale, ...s.prompts, ...s.expansions, ...s.nextQuestions].some((x) => m.hiddenText(x)));
  }
  return out;
}

/** Phases whose findings describe a relation between their member memories. */
const RELATION_PHASES: ReadonlySet<string> = new Set(['echo', 'rem', 'replay']);

function withoutNote(i: IdeaEntry): IdeaEntry {
  const { note: _n, ...rest } = i;
  return rest as IdeaEntry;
}

/**
 * Operator decisions with every withheld note removed (pattern, or naming a
 * withheld id, slug or name); the status still applies. `extraNames` adds
 * names of withheld memories known only from records.
 */
export function scrubDecisionsWithheld(d: IdeaDecisions | undefined, withheld?: ReadonlySet<string> | null, extraNames: Iterable<string> = []): IdeaDecisions | undefined {
  if (!d) return d;
  const m = withheldMatcher(withheld, extraNames);
  const out: IdeaDecisions = {};
  for (const [id, v] of Object.entries(d)) {
    if (!v || typeof v !== 'object') continue;
    // A hidden note drops the note only; status and decidedAt (decision latency in eval) carry no memory text.
    const decidedAt = (v as { decidedAt?: unknown }).decidedAt;
    out[id] = m.hiddenText(v.note) ? { ...(v.status !== undefined ? { status: v.status } : {}), ...(typeof decidedAt === 'string' ? { decidedAt } : {}) } as typeof v : v;
  }
  return out;
}

/**
 * Group markdown lines (by index) into the blocks renderMarkdown (wiki.ts)
 * renders as one text: a paragraph of consecutive plain lines, a list item
 * with the plain lines after it, a heading, the body of a fence. Blank lines
 * and fence delimiters belong to no block.
 */
function markdownBlocks(lines: readonly string[]): number[][] {
  const blocks: number[][] = [];
  let cur: number[] | null = null;
  let inFence = false;
  const close = () => { if (cur && cur.length) blocks.push(cur); cur = null; };
  lines.forEach((line, i) => {
    if (/^```/.test(line)) { close(); inFence = !inFence; if (inFence) cur = []; return; }
    if (inFence) { cur!.push(i); return; }
    if (line.trim() === '') { close(); return; }
    if (/^(#{1,4})\s+/.test(line)) { close(); blocks.push([i]); return; }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) { close(); cur = [i]; return; }
    if (!cur) cur = [];
    cur.push(i);
  });
  close();
  return blocks;
}

/** Neighbouring blocks judged together by filterWithheldLines (a name split over more stays a residual). */
const BLOCK_WINDOW = 4;

/** A line's block prefix as renderMarkdown drops it: heading hashes, a list marker, a quote marker. */
const BLOCK_PREFIX = /^\s*(?:#{1,6}\s+|(?:[-*+]|\d+[.)])\s+|>\s?)/;

/**
 * Text as the rendered page shows it: inline markup (bold, code, backslash
 * escapes) dropped, a link as its text and target, percent-encoding decoded,
 * whitespace (no-break space included) collapsed. A check aid only.
 */
function shownText(s: string): string {
  return s.replace(/\[([^\]]*)\]\(([^)]*)\)/g, '$1').replace(/[*\x60\\]/g, '')
    .replace(/(?:%[0-9a-f]{2})+/gi, (x) => { try { return decodeURIComponent(x); } catch { return x; } })
    .replace(/\s+/g, ' ').trim();
}

/** Names of the memories a set of records shows as withheld, for scrubDecisionsWithheld and filterWithheldLines. */
export function withheldNamesIn(records: readonly DreamSessionRecord[], withheld?: ReadonlySet<string> | null): string[] {
  const m = withheldMatcher(withheld);
  const out = new Set<string>();
  for (const r of records) for (const x of r.memories) if (x.withheld === true || m.hiddenId(x.id) || isWithheldText(x.name) || isWithheldText(x.description)) out.add(x.name);
  // The current set's own names: records may already be scrubbed of the memory.
  for (const n of (withheld as Partial<WithheldSet> | null | undefined)?.names ?? []) out.add(n);
  return [...out];
}

/**
 * Filter for hand-written markdown (notes, the assessment, studio writing):
 * every line in a withheld class or naming a withheld id, slug or name is
 * dropped, and so is every rendered block (a soft-wrapped paragraph, a list
 * item with its continuation) whose joined text does; nothing is echoed and a
 * placeholder says how many lines went.
 */
export function filterWithheldLines(markdown: string, withheld?: ReadonlySet<string> | null, extraNames: Iterable<string> = []): { markdown: string; withheld: number } {
  const m = withheldMatcher(withheld, extraNames);
  // Judged as written and as the page shows it (shownText), so markup or
  // spacing inside a name does not hide it from the check.
  const hidden = (s: string) => m.hiddenText(s) || m.hiddenText(shownText(s));
  let n = 0;
  let kept = markdown.split(/\r?\n/).filter((l) => { if (hidden(l)) { n++; return false; } return true; });
  // renderMarkdown joins a soft-wrapped paragraph (and a list item with the
  // lines after it) into one text, so a name split across lines shows whole:
  // judge each rendered block on its joined text and drop the whole block.
  // Repeat, since dropping a heading or a block can merge its neighbours.
  for (;;) {
    const drop = new Set<number>();
    const bs = markdownBlocks(kept);
    const raw = bs.map((b) => b.map((i) => kept[i].trim()).join(' '));
    const shown = bs.map((b) => b.map((i) => kept[i].replace(BLOCK_PREFIX, '').trim()).join(' '));
    bs.forEach((b, k) => { if (hidden(raw[k]) || hidden(shown[k])) for (const i of b) drop.add(i); });
    // A name split across neighbouring blocks (a heading and its paragraph, two
    // list items) reads whole in the page text: judge short runs of blocks too.
    if (drop.size === 0) {
      // Shortest runs first, so only the blocks the name spans go.
      for (let w = 2; w <= BLOCK_WINDOW && drop.size === 0; w++) for (let k = 0; k + w <= bs.length; k++) {
        if (hidden(shown.slice(k, k + w).join(' '))) for (const b of bs.slice(k, k + w)) for (const i of b) drop.add(i);
      }
    }
    if (drop.size === 0) break;
    n += drop.size;
    kept = kept.filter((_l, i) => !drop.has(i));
  }
  if (n === 0) return { markdown, withheld: 0 };
  return { markdown: kept.join('\n').replace(/\s+$/, '') + '\n\n_(' + n + ' line' + (n === 1 ? '' : 's') + ' withheld.)_\n', withheld: n };
}
