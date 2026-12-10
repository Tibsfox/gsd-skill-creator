/**
 * Pure parsers for the dream session's inputs: memory markdown files, the
 * MEMORY.md index and session observation streams (JSONL). No IO.
 *
 * @module dream/memory-docs
 */

import type {
  DeclaredMemoryKeys,
  MemoryDoc,
  MemoryIndex,
  MemoryIndexEntry,
  SessionSignal,
  SignalKind,
} from './types.js';
import { Lexer } from 'marked';
import type { Token, Tokens } from 'marked';

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/**
 * Names, descriptions or file names matching this are never surfaced:
 * never-surface or private memories and anything about credentials. The
 * wiki shows such a doc as withheld and no phase reports its content. Fox
 * Companies material and Center Camp (consent-governed) are included, as
 * the memory-use-warrant skill classes them never-surface.
 */
export const WITHHELD_PATTERN =
  /(?<![a-z])private(?![a-z])|never[-_ ]?surface|never[-_ ]?publish|credential|password|passwd|(?<![a-z])pw(?![a-z])|secret|api[-_ ]?key|\.env\b|ftp[-_ ]?pass|fox[-_ ]?(?:infrastructure[-_ ]?)?compan|center[-_ ]?camp/i;

/**
 * Explicit markers and protected classes looked for in a memory body: a body
 * that carries a never-surface or never-publish marker (at line start, after a
 * label colon, a dash or an opening bracket), or Fox Companies or Center Camp
 * material, withholds the whole memory. Prose such as "the bug never surfaced",
 * "never published yet" or "keeps never-surface memories out" does not. Narrower than
 * WITHHELD_PATTERN on purpose: words like "secret" or "private" are common
 * in ordinary prose and would withhold most of a store.
 */
export const BODY_WITHHELD_PATTERN =
  /(?:^[ \t]*(?:[-*+>][ \t]+|#{1,6}[ \t]+)?(?:\*\*|__)?|:[ \t]*(?:\*\*|__)?[ \t]*|[[(][ \t]*|[—–][ \t]*)never[-_ ]?(?:surface|publish)(?![a-z])|(?<![a-z])fox[-_ ]?(?:infrastructure[-_ ]?)?compan|(?<![a-z])center[-_ ]?camp/im;

/** Frontmatter keys that withhold a memory explicitly (surface: never, private: true, ...). */
const FRONTMATTER_WITHHELD = /^\s*(?:surface\s*:\s*["']?never|(?:private|withheld|never[-_]?surface)\s*:\s*["']?(?:true|yes)|visibility\s*:\s*["']?(?:private|never|withheld))\b/im;

/** Unicode dashes (hyphen, non-breaking hyphen, figure, en and em dash, bar, minus) and the no-break space. */
const UNICODE_DASHES = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g;

/**
 * The text with every Unicode dash written as an ASCII hyphen and a no-break
 * space as a space, so `never–surface` (en dash) reads as `never-surface`.
 * Matchers test the text as written and this form, never this form alone: a
 * pattern may key on the dash itself.
 */
export function normalizeDashes(s: string): string {
  return s.replace(UNICODE_DASHES, '-').replace(/\u00A0/g, ' ');
}

/** True when the text carries an explicit marker (EXPLICIT_LINE_MARKER), as written or dash-normalised. */
export function hasExplicitMarker(s: string): boolean {
  return EXPLICIT_LINE_MARKER.test(s) || EXPLICIT_LINE_MARKER.test(normalizeDashes(s));
}

/** Spelling variants of a text: as written, CamelCase and [_-] split to spaces, and joined; each also dash-normalised. */
function spellings(s: string): string[] {
  const one = (t: string) => {
    const spaced = t.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ');
    const joined = t.toLowerCase().replace(/[\s_-]+/g, '');
    return [t, spaced, joined];
  };
  const n = normalizeDashes(s);
  return n === s ? one(s) : [...one(s), ...one(n)];
}

/**
 * True when a text falls in a withheld class under any common spelling
 * (separated, joined, underscored, CamelCase). Prefer this to
 * WITHHELD_PATTERN.test, which sees only the text as written.
 */
export function isWithheldText(s: string | undefined | null): boolean {
  if (s === undefined || s === null || s.length === 0) return false;
  if (ENV_PASS_PATTERN.test(s)) return true;
  return spellings(s).some((v) => WITHHELD_PATTERN.test(v));
}

/**
 * Credential environment variables (FTP_PASS, DB_PASSWORD). Case-sensitive and
 * tested on the text as written only, so a snake_case identifier such as a
 * feature flag ending in `_pass` is not taken for a credential.
 */
const ENV_PASS_PATTERN = /\b[A-Z][A-Z0-9_]*_PASS(?:WORD|WD)?\b/;

/**
 * Ids the current memory store withholds: docs flagged withheld (pattern,
 * body or frontmatter markers) plus memories flagged on their MEMORY.md index
 * line. Older records may hold such a memory under a name that no longer
 * matches the pattern, so a pattern pass alone cannot find them. Pure.
 */
export function withheldIdsOf(docs: readonly MemoryDoc[], index?: MemoryIndex | null): WithheldSet {
  const out = new Set<string>();
  const names = new Set<string>();
  const explicitNames = new Set<string>();
  const titles = new Set<string>();
  const indexLines = new Set<number>();
  const explicitIds = new Set<string>();
  const entries = (index?.entries ?? []) as readonly IndexEntryInfo[];
  for (const d of docs) if (d.withheld) { out.add(d.id); if (explicitlyWithheldDoc(d)) explicitIds.add(d.id); }
  for (const e of entries) if (e.flagged) { out.add(e.file); if (e.explicit === true) explicitIds.add(e.file); }
  // Lines and files an explicit marker withholds although no link on them parsed (fail closed).
  const info = index as Partial<IndexInfo> | null | undefined;
  for (const f of info?.withheldFiles ?? []) { out.add(f); if (info?.explicitFiles === undefined || info.explicitFiles.has(f)) explicitIds.add(f); }
  for (const l of info?.withheldLines ?? []) indexLines.add(l);
  // A list item nested under a withheld entry's item is withheld with it, whatever
  // withheld the parent (a doc flag included); explicit when the parent's id is.
  const own = info?.itemOwnLines;
  const tree = info?.itemLines;
  if (own !== undefined && tree !== undefined) {
    const byLine = new Map<number, IndexEntryInfo[]>();
    for (const e of entries) byLine.set(e.line, [...(byLine.get(e.line) ?? []), e]);
    for (const e of [...entries].sort((x, y) => x.line - y.line)) {
      if (!out.has(e.file)) continue;
      const mine = new Set(own.get(e.line) ?? [e.line]);
      for (const l of tree.get(e.line) ?? []) {
        if (mine.has(l)) continue;
        indexLines.add(l);
        for (const c of byLine.get(l) ?? []) { out.add(c.file); if (explicitIds.has(e.file)) explicitIds.add(c.file); }
      }
    }
  }
  for (const e of entries) if (out.has(e.file)) { titles.add(e.title); indexLines.add(e.line); }
  // A reference definition line for a withheld file.
  const outBaseDefs = new Set([...out].map((id) => (id.split('/').pop() ?? id).toLowerCase()));
  for (const [l, f] of info?.refDefs ?? []) if (outBaseDefs.has((f.split('/').pop() ?? f).toLowerCase())) indexLines.add(l);
  // Every line of a withheld entry's list item (its wrapped continuation lines too).
  for (const l of expandToIndexItems([...indexLines], info?.itemLines)) indexLines.add(l);
  // Every withheld doc contributes its name, however it came to be withheld
  // (an index flag included), so text quoting the name is caught even after the
  // records that carried it have been scrubbed.
  // Compared by base name, as the matcher and seedsFromIndex do (a link may say sub/x.md).
  const base = (id: string) => id.split('/').pop() ?? id;
  const outBase = new Set([...out].map(base));
  const explicitBase = new Set([...explicitIds].map(base));
  for (const d of docs) {
    if (!outBase.has(base(d.id))) continue;
    names.add(d.name);
    if (explicitBase.has(base(d.id))) explicitNames.add(d.name);
  }
  // A link title that occurs inside the id of a visible memory is not a key:
  // it would withhold that memory's references (a title "x-ii" inside "x-ii-launch.md").
  const visibleIds = docs.filter((d) => !outBase.has(base(d.id))).map((d) => d.id.toLowerCase());
  for (const t of [...titles]) { const k = t.trim().toLowerCase(); if (k.length > 0 && visibleIds.some((id) => id.includes(k))) titles.delete(t); }
  // Attached, not enumerable: the value still compares and spreads as a Set of ids.
  for (const [k, v] of [['names', names], ['explicitNames', explicitNames], ['titles', titles], ['indexLines', indexLines]] as const) Object.defineProperty(out, k, { value: v, enumerable: false });
  return out as WithheldSet;
}

/** Index entry with the parse-time detail parseMemoryIndex attaches (not in the shared type). */
interface IndexEntryInfo extends MemoryIndexEntry {
  /** Flagged by an explicit marker (PRIVATE, never surface or publish) on its line or heading. */
  explicit?: boolean;
}

/** Index detail parseMemoryIndex attaches, not enumerable. */
interface IndexInfo {
  /** Lines withheld by an explicit marker whether or not a link on them parsed. */
  withheldLines: ReadonlySet<number>;
  /** `.md` names withheld by the index: names on withheld lines that did not parse as links, `<x.md>` and bare names in a withheld item, and the files the structural pass withholds (fail closed). */
  withheldFiles: ReadonlySet<string>;
  /** `.md` names withheld by an explicit marker (a subset of withheldFiles). */
  explicitFiles: ReadonlySet<string>;
  /** Each line to the lines of its list item and of the items nested below it (indexItemTree). */
  itemLines: ReadonlyMap<number, readonly number[]>;
  /** Each line to the lines of its own list item (indexItemLines). */
  itemOwnLines: ReadonlyMap<number, readonly number[]>;
  /** Reference definition lines to the memory file they define. */
  refDefs: ReadonlyMap<number, string>;
  /** The block structure (indexStructure). */
  structure: IndexStructure;
}

/** A doc withheld by an explicit route: a frontmatter flag or a never-surface or never-publish marker. */
function explicitlyWithheldDoc(d: MemoryDoc): boolean {
  if ((d as MemoryDoc & { explicitWithheld?: boolean }).explicitWithheld === true) return true;
  if (spellings(d.body).some((v) => BODY_WITHHELD_PATTERN.test(v))) return true;
  return [d.name, d.description, d.id].some((s) => [s, normalizeDashes(s)].some((t) => /never[-_ ]?(?:surface|publish)(?![a-z])/i.test(t.replace(/([a-z0-9])([A-Z])/g, '$1 $2'))));
}

/**
 * The current withheld set: memory ids, with the withheld memories' names,
 * their MEMORY.md link titles and the index lines that list them attached.
 * privacy.ts turns it into text checks.
 */
export interface WithheldSet extends Set<string> {
  readonly names: ReadonlySet<string>;
  /**
   * Names of memories withheld by an explicit route (frontmatter surface or
   * private flag, a never-surface marker, an explicit index line or heading).
   * privacy.ts matches these as whole words from 6 characters, one-word
   * codenames included; names withheld only by a pattern hit keep the narrower
   * rule, so a common word does not withhold every text that uses it.
   */
  readonly explicitNames: ReadonlySet<string>;
  readonly titles: ReadonlySet<string>;
  readonly indexLines: ReadonlySet<number>;
}

/** True when a memory body or frontmatter marks the memory as withheld. */
export function bodyWithheld(frontmatter: string, body: string): boolean {
  if (FRONTMATTER_WITHHELD.test(frontmatter)) return true;
  return spellings(body).some((v) => BODY_WITHHELD_PATTERN.test(v));
}

function unquote(v: string): string {
  const t = v.trim();
  if (t.length >= 2 && ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'")))) {
    return t.slice(1, -1).replace(/\\"/g, '"');
  }
  return t;
}

/** First value of a YAML key at any indent (flat scan, enough for memory frontmatter). */
function yamlValue(fm: string, key: string): string | undefined {
  const re = new RegExp('^\\s*' + key + ':\\s*(.*)$', 'm');
  const m = re.exec(fm);
  if (!m) return undefined;
  const v = unquote(m[1]);
  return v.length > 0 ? v : undefined;
}

/** Frontmatter keys read into MemoryDoc.declared (lower-cased key, then the field). */
const DECLARED_KEY: Readonly<Record<string, keyof DeclaredMemoryKeys>> = {
  source: 'source',
  scope: 'scope',
  verifiedby: 'verifiedBy',
  verified_by: 'verifiedBy',
  'verified-by': 'verifiedBy',
  supersedes: 'supersedes',
  perishability: 'perishability',
  outcome: 'outcome',
};

/** CHOSEN: a declared free-text value is cut to this length. */
const DECLARED_MAX = 300;

/** Values of one key: inline scalar, inline [a, b] list, or a block list on the lines after it. */
function declaredValues(lines: readonly string[], i: number, inline: string, keyIndent: number): string[] {
  const v = inline.replace(/\s+#.*$/, '').trim();
  if (v.length > 0) {
    if (v.startsWith('[') && v.endsWith(']')) return v.slice(1, -1).split(',').map(unquote).filter((s) => s.length > 0);
    const u = unquote(v);
    return u.length > 0 ? [u] : [];
  }
  const out: string[] = [];
  for (let j = i + 1; j < lines.length; j++) {
    if (lines[j].trim() === '') continue;
    const item = /^(\s*)-\s+(.*)$/.exec(lines[j]);
    if (!item || indentWidth(item[1]) < keyIndent) break;
    const u = unquote(item[2].replace(/\s+#.*$/, ''));
    if (u) out.push(u);
  }
  return out;
}

/**
 * The optional structured keys source, scope, verifiedBy (also verified_by,
 * verified-by), supersedes, perishability and outcome, read from frontmatter
 * text. A key counts at the top level or directly under a top-level
 * `metadata:` map (the two frontmatter shapes the store uses); the top level
 * wins when both carry it. Keys nested anywhere else are not read, since
 * words like source and scope are common. Values: source lower-cased with
 * spaces and underscores as '-'; perishability and outcome lower-cased;
 * supersedes a list (a scalar is one item; [[slug]] brackets removed);
 * verifiedBy a list joined with ', '. undefined when no key is present.
 * Parsing only: whether a memory is withheld is decided elsewhere, and this
 * never changes it.
 */
export function parseDeclaredKeys(fm: string): DeclaredMemoryKeys | undefined {
  const lines = fm.split(/\r?\n/);
  const top = new Map<keyof DeclaredMemoryKeys, string[]>();
  const meta = new Map<keyof DeclaredMemoryKeys, string[]>();
  let inMeta = false;
  let metaIndent = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '' || /^\s*#/.test(line)) continue;
    const ind = indentWidth(line);
    let target: Map<keyof DeclaredMemoryKeys, string[]>;
    if (ind === 0) {
      inMeta = /^metadata\s*:\s*(?:#.*)?$/i.test(line);
      metaIndent = -1;
      target = top;
    } else if (inMeta) {
      if (metaIndent < 0) metaIndent = ind;
      if (ind !== metaIndent) continue;
      target = meta;
    } else continue;
    const m = /^\s*([A-Za-z_-]+)\s*:(?:\s+(.*))?$/.exec(line);
    if (!m) continue;
    const key = DECLARED_KEY[m[1].toLowerCase()];
    if (!key || target.has(key)) continue;
    const vals = declaredValues(lines, i, m[2] ?? '', ind).map((s) => s.slice(0, DECLARED_MAX));
    if (vals.length > 0) target.set(key, vals);
  }
  const pick = (k: keyof DeclaredMemoryKeys) => top.get(k) ?? meta.get(k);
  const out: DeclaredMemoryKeys = {};
  const one = (k: keyof DeclaredMemoryKeys) => pick(k)?.join(', ').trim();
  const source = one('source');
  if (source) out.source = source.toLowerCase().replace(/[\s_]+/g, '-');
  const scope = one('scope');
  if (scope) out.scope = scope;
  const verifiedBy = one('verifiedBy');
  if (verifiedBy) out.verifiedBy = verifiedBy;
  const sup = pick('supersedes')?.map((s) => s.replace(/^\[\[|\]\]$/g, '').trim()).filter((s) => s.length > 0);
  if (sup && sup.length > 0) out.supersedes = [...new Set(sup)];
  const per = one('perishability');
  if (per) out.perishability = per.toLowerCase();
  const outcome = one('outcome');
  if (outcome) out.outcome = outcome.toLowerCase();
  return Object.keys(out).length > 0 ? out : undefined;
}

/** `[[slug]]` targets in order of first appearance. */
export function extractLinks(body: string): string[] {
  const out: string[] = [];
  const re = /\[\[([^\]\n|]+)(?:\|[^\]\n]*)?\]\]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null) {
    const slug = m[1].trim();
    if (slug.length > 0 && !out.includes(slug)) out.push(slug);
  }
  return out;
}

/**
 * Parse one memory file. `mtimeMs` is the fallback when the frontmatter has
 * no parseable `modified` timestamp.
 */
export function parseMemoryDoc(fileName: string, rawIn: string, mtimeMs: number): MemoryDoc {
  // A UTF-8 byte-order mark or blank lines before the opening fence must not hide the frontmatter.
  const raw = rawIn.replace(/^\uFEFF/, '').replace(/^(?:[ \t]*\r?\n)+(?=---\r?\n)/, '');
  const m = FRONTMATTER.exec(raw);
  const fm = m ? m[1] : '';
  const body = m ? raw.slice(m[0].length) : raw;
  // Fail closed: when no frontmatter parsed, a withholding key in the first lines still counts.
  const fmExplicit = FRONTMATTER_WITHHELD.test(m ? fm : raw.split(/\r?\n/).slice(0, 20).join('\n'));
  const name = yamlValue(fm, 'name');
  const description = yamlValue(fm, 'description');
  const type = yamlValue(fm, 'type');
  const modifiedRaw = yamlValue(fm, 'modified');
  const parsed = modifiedRaw !== undefined ? Date.parse(modifiedRaw) : NaN;
  const missingFields: string[] = [];
  if (name === undefined) missingFields.push('name');
  if (description === undefined) missingFields.push('description');
  if (type === undefined) missingFields.push('type');
  const finalName = name ?? fileName.replace(/\.md$/, '');
  const finalDesc = description ?? '';
  const doc: MemoryDoc = {
    id: fileName,
    name: finalName,
    description: finalDesc,
    type: (type ?? 'unknown').toLowerCase(),
    modifiedMs: Number.isFinite(parsed) ? parsed : mtimeMs,
    body,
    links: extractLinks(body),
    withheld: fmExplicit || isWithheldText(fileName) || isWithheldText(finalName) || isWithheldText(finalDesc) || bodyWithheld(fm, body),
    missingFields,
  };
  const declared = m ? parseDeclaredKeys(fm) : undefined;
  if (declared) doc.declared = declared;
  // Whether an explicit route withholds it (frontmatter flag or body marker), for
  // withheldIdsOf; not enumerable, so records and JSON are unchanged.
  Object.defineProperty(doc, 'explicitWithheld', { value: fmExplicit || bodyWithheld('', body), enumerable: false });
  return doc;
}

/**
 * Explicit privacy markers that withhold a whole MEMORY.md line (fail closed):
 * PRIVATE in upper case (the lower-case prose word "private" is an ordinary
 * pattern hit and stays per link), and never surface or never publish in any case.
 */
export const EXPLICIT_LINE_MARKER = /\bPRIVATE\b|[Nn][Ee][Vv][Ee][Rr][-_ ]?(?:[Ss][Uu][Rr][Ff][Aa][Cc][Ee]|[Pp][Uu][Bb][Ll][Ii][Ss][Hh])(?![a-zA-Z])/;

/** A markdown link: `[title](target)` or `[title](<target with spaces>)`. */
const INDEX_LINK = /\[([^\]]+)\]\((?:<([^>\n]+)>|([^)\s]+))(?:\s+"[^"]*")?\)/g;

/** The local memory file a link target names (fragment and query dropped), or undefined. */
function memoryTarget(target: string): string | undefined {
  if (/^[a-z][a-z0-9+.-]*:/i.test(target)) return undefined;
  let p = target.replace(/[#?].*$/, '');
  try { p = decodeURIComponent(p); } catch { /* keep as written */ }
  p = p.replace(/^\.\//, '');
  return /\.md$/i.test(p) ? p : undefined;
}

/** Text between links that is only a list separator (comma, and, slash, ...), not a hook. */
function onlySeparator(s: string): boolean {
  return s.replace(/\b(?:and|or)\b|[\s,;:&+/|·•—–-]/gi, '').length === 0;
}

const LIST_ITEM = /^\s*(?:[-*+]|\d{1,9}[.)])(?:\s|$)/;
const ATX_HEADING = /^\s{0,3}(#{1,6})(?:\s|$)/;
const SETEXT_UNDERLINE = /^\s{0,3}(?:=+|-+)\s*$/;
/** A fence opener: three or more backticks (no backtick in the info string) or tildes. */
const FENCE_OPEN = /^(\s*)(\x60{3,}|~{3,})(.*)$/;
/** A thematic break (---, ***, ___): it is never a lazy continuation line. */
const THEMATIC_BREAK = /^\s{0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
/** A link reference definition: [label]: target, an optional quoted or parenthesised title, then the end of the line. */
const LINK_REF_DEF = /^\s{0,3}\[([^\[\]\n]+)\]:[ \t]*(?:<([^>\n]+)>|(\S+))(?:[ \t]+(?:"[^"]*"|'[^']*'|\([^)]*\)))?[ \t]*$/;
/** A reference link: full [text][label], collapsed [text][] or shortcut [text]. Not a [[slug]], inline link or definition. */
const REF_LINK = /(?<![\[\]\\])\[([^\[\]\n]+)\](?:\[([^\[\]\n]*)\])?(?![\](:\[])/g;
/** A table delimiter row (|---|:--:|), with at least one pipe. */
const TABLE_DELIM = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)+\|?\s*$|^\s*\|\s*:?-+:?\s*\|?\s*$/;

/** A reference label as CommonMark matches it: case-folded, inner whitespace collapsed. */
function refLabel(s: string): string {
  return s.trim().replace(/\s+/g, ' ').toLowerCase();
}

/** Leading whitespace width, a tab advancing to the next multiple of 4. */
function indentWidth(s: string): number {
  let w = 0;
  for (const c of s) { if (c === ' ') w++; else if (c === '\t') w += 4 - (w % 4); else break; }
  return w;
}

/** Whether the text is inside an HTML comment after this line, given the state before it. */
function commentStateAfter(lineIn: string, inside: boolean): boolean {
  // Code spans (backtick runs matched by length) are blanked first: `<!--` in one is text.
  const line = lineIn.replace(/(\x60+)(?:(?!\1)[\s\S])+?\1(?!\x60)/g, (m) => ' '.repeat(m.length));
  // A comment ends at the first `-->`, in a code span or not.
  const closeIn = lineIn;
  let at = 0;
  let state = inside;
  for (;;) {
    if (state) { const c = closeIn.indexOf('-->', at); if (c < 0) return true; at = c + 3; state = false; }
    else {
      const o = line.indexOf('<!--', at);
      if (o < 0) return false;
      // `<!-->` and `<!--->` are complete comments (CommonMark 0.31).
      if (line.startsWith('<!-->', o)) { at = o + 5; continue; }
      if (line.startsWith('<!--->', o)) { at = o + 6; continue; }
      at = o + 4; state = true;
    }
  }
}

/**
 * The block structure of MEMORY.md that the withholding rules read (one pass, pure):
 * - items: each line to the lines of its own list item (indexItemLines);
 * - tree: each line of a list item to that item's lines plus every nested item
 *   below it (a withheld item withholds its nested items);
 * - parent: a nested list item's first line to its parent item's first line;
 * - fenced: fence lines and fenced content (CommonMark: a fence closes only on
 *   the same character with at least the opening length); unclosedFence: the
 *   lines of a fence that never closes (fenced to the end of the text);
 * - comment: lines that open an HTML comment or start inside one (a closed comment);
 * - unclosedComment: the lines from a `<!--` that never closes to the end of the
 *   text; they are scanned as ordinary markdown (headings and links count, fail
 *   closed) but never read as visible lines or seeds;
 * - opaque: lines no reader may surface (fenced, comment, unclosedComment);
 * - defs: link reference definition lines (line to label and target);
 * - markedTable: the lines of a table whose header row carries an explicit marker.
 */
export interface IndexStructure {
  items: Map<number, readonly number[]>;
  tree: Map<number, readonly number[]>;
  parent: Map<number, number>;
  fenced: Set<number>;
  unclosedFence: Set<number>;
  comment: Set<number>;
  unclosedComment: Set<number>;
  opaque: Set<number>;
  defs: Map<number, { label: string; target: string }>;
  markedTable: Set<number>;
}

export function indexStructure(rawIn: string): IndexStructure {
  const first = scanStructure(rawIn, Infinity);
  if (first.openComment === null) return first.st;
  // A comment that never closes: rescan with comments off from its opening line.
  const again = scanStructure(rawIn, first.openComment).st;
  for (let n = first.openComment; n <= first.lineTotal; n++) { again.unclosedComment.add(n); again.opaque.add(n); }
  return again;
}

function scanStructure(rawIn: string, noCommentFrom: number): { st: IndexStructure; openComment: number | null; lineTotal: number } {
  const lines = rawIn.replace(/^\uFEFF/, '').split(/\r?\n/);
  const items = new Map<number, readonly number[]>();
  const parent = new Map<number, number>();
  const fenced = new Set<number>();
  const unclosedFence = new Set<number>();
  const comment = new Set<number>();
  const defs = new Map<number, { label: string; target: string }>();
  let cur: number[] | null = null;
  let prevBlank = false;
  let stack: Array<{ indent: number; start: number }> = [];
  let fence: { ch: string; len: number; start: number; group: number[] | null } | null = null;
  let inComment = false;
  let commentOpen = 0;
  const endList = () => { cur = null; stack = []; };
  const commentAfter = (line: string, n: number, inside: boolean) => {
    if (n >= noCommentFrom) return false;
    const s = commentStateAfter(line, inside);
    if (s && !inside) commentOpen = n;
    return s;
  };
  lines.forEach((line, i) => {
    const n = i + 1;
    if (fence !== null) {
      fenced.add(n);
      if (fence.group !== null) { fence.group.push(n); items.set(n, fence.group); } else items.set(n, [n]);
      const c = /^\s*(\x60+|~+)\s*$/.exec(line);
      if (c && c[1][0] === fence.ch && c[1].length >= fence.len) fence = null;
      prevBlank = false;
      return;
    }
    if (inComment) {
      // Transparent to list structure: never a heading, an item or a seed.
      comment.add(n);
      items.set(n, [n]);
      inComment = commentAfter(line, n, true);
      return;
    }
    const f = FENCE_OPEN.exec(line);
    if (f && !(f[2][0] === '\x60' && f[3].includes('\x60'))) {
      fenced.add(n);
      let group: number[] | null = null;
      if (cur !== null && f[1].length > 0) { group = cur; cur.push(n); items.set(n, cur); }
      else { endList(); items.set(n, [n]); }
      fence = { ch: f[2][0], len: f[2].length, start: n, group };
      prevBlank = false;
      return;
    }
    if (line.trim() === '') { items.set(n, [n]); prevBlank = true; return; }
    if (n < noCommentFrom && /^\s*<!--/.test(line)) {
      comment.add(n);
      items.set(n, [n]);
      inComment = commentAfter(line, n, false);
      return;
    }
    inComment = commentAfter(line, n, false);
    if (ATX_HEADING.test(line)) { endList(); items.set(n, [n]); prevBlank = false; return; }
    const d = LINK_REF_DEF.exec(line);
    if (d) {
      defs.set(n, { label: refLabel(d[1]), target: (d[2] ?? d[3]).trim() });
      if (cur !== null && (/^\s/.test(line) || !prevBlank)) { cur.push(n); items.set(n, cur); }
      else { if (!/^\s/.test(line)) endList(); items.set(n, [n]); }
      prevBlank = false;
      return;
    }
    if (LIST_ITEM.test(line)) {
      const w = indentWidth(line);
      while (stack.length > 0 && stack[stack.length - 1].indent >= w) stack.pop();
      if (stack.length > 0) parent.set(n, stack[stack.length - 1].start);
      stack.push({ indent: w, start: n });
      cur = [n];
      items.set(n, cur);
      prevBlank = false;
      return;
    }
    // An indented line continues the item; an unindented one directly after it is a lazy continuation.
    if (cur !== null && (/^\s/.test(line) || (!prevBlank && !THEMATIC_BREAK.test(line)))) {
      cur.push(n);
      items.set(n, cur);
      prevBlank = false;
      return;
    }
    endList();
    items.set(n, [n]);
    prevBlank = false;
  });
  if (fence !== null) for (let n = (fence as { start: number }).start; n <= lines.length; n++) unclosedFence.add(n);
  // Tables (outside fences and comments) whose header row carries an explicit marker.
  const markedTable = new Set<number>();
  const plain = (n: number) => !fenced.has(n) && !comment.has(n);
  for (let n = 1; n < lines.length; n++) {
    const h = lines[n - 1];
    if (!plain(n) || !plain(n + 1) || !h.includes('|') || !TABLE_DELIM.test(lines[n])) continue;
    let end = n + 1;
    while (end + 1 <= lines.length && plain(end + 1) && lines[end].trim() !== '' && lines[end].includes('|')) end++;
    if (hasExplicitMarker(h)) for (let k = n; k <= end; k++) markedTable.add(k);
    n = end;
  }
  // tree: an item's lines plus the lines of every item nested below it.
  const below = new Map<number, number[]>();
  for (const [child, par] of parent) {
    const own = items.get(child) ?? [child];
    for (let p: number | undefined = par; p !== undefined; p = parent.get(p)) {
      const l = below.get(p) ?? [];
      l.push(...own);
      below.set(p, l);
    }
  }
  const tree = new Map<number, readonly number[]>();
  for (const [n, grp] of items) {
    const sub = below.get(grp[0]);
    tree.set(n, sub ? [...grp, ...sub].sort((x, y) => x - y) : grp);
  }
  const opaque = new Set<number>([...fenced, ...comment]);
  return { st: { items, tree, parent, fenced, unclosedFence, comment, unclosedComment: new Set<number>(), opaque, defs, markedTable }, openComment: inComment ? commentOpen : null, lineTotal: lines.length };
}

/**
 * MEMORY.md list items as groups of physical lines (1-based): a list item line,
 * the indented lines that continue it, and an unindented line directly after it
 * (a lazy continuation, as markdown renders it). A new list item, heading or
 * fence ends it; blank lines between indented lines do not. Every line maps to
 * the group it belongs to; a line outside a list item maps to itself alone. A
 * nested list item is its own group (indexItemTree adds it to its parent's). Pure.
 */
export function indexItemLines(rawIn: string): Map<number, readonly number[]> {
  return indexStructure(rawIn).items;
}

/** Each line of a list item to its item's lines plus those of every item nested below it. Pure. */
export function indexItemTree(rawIn: string): Map<number, readonly number[]> {
  return indexStructure(rawIn).tree;
}

/** The given lines with every other line of their list items added (indexItemLines groups or indexItemTree). */
export function expandToIndexItems(lines: Iterable<number>, items: ReadonlyMap<number, readonly number[]> | undefined | null): Set<number> {
  const out = new Set<number>();
  for (const l of lines) { out.add(l); for (const x of items?.get(l) ?? []) out.add(x); }
  return out;
}

/**
 * How a heading marks its section: 'explicit' for an explicit marker, 'class'
 * for text in a withheld class (fail closed: the section is withheld, but its
 * entries are not explicit), null when unmarked. An H1 marks only explicitly,
 * so a title such as "My private memory index" does not withhold the file.
 */
function headingMark(text: string, level: number): 'explicit' | 'class' | null {
  if (hasExplicitMarker(text)) return 'explicit';
  if (level === 1) return null;
  return isWithheldText(text.replace(/^\s{0,3}#{1,6}\s*/, '').replace(/\s#+\s*$/, '')) ? 'class' : null;
}

interface IndexLink { index: number; length: number; title: string; file: string | undefined }

/** Withholding found by the spec-faithful pass (structuralWithholding). */
interface StructuralWithholding {
  /** File to whether an explicit marker withholds it. */
  files: Map<string, boolean>;
  lines: Set<number>;
}

/** \`.md\` names in a text: link-like targets, \`<x.md>\` and bare names (fail closed). */
function mdNamesIn(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/<([^<>\n]+?\.md)>/gi)) out.push(m[1].trim());
  for (const m of text.matchAll(/(?<![\w./:%-])((?:[\w%][\w.()%-]*\/)*[\w%][\w.()%-]*\.md)(?![\w-])/gi)) out.push(m[1]);
  return out;
}

/** A blockquote prefix (\`>\` plus one optional space, repeated, after up to 3 spaces each). */
const QUOTE_PREFIX = /^(?:[ ]{0,3}>[ ]?)+/;

/**
 * Every link reference definition in the text, label to every destination
 * (CommonMark keeps only the first; withholding takes all of them, fail
 * closed), with the lines each spans. Reads definitions inside blockquotes and
 * with the destination on the next line.
 */
function allRefDefs(lines: readonly string[]): Map<string, Array<{ target: string; lines: number[] }>> {
  const out = new Map<string, Array<{ target: string; lines: number[] }>>();
  lines.forEach((l, i) => {
    const s = l.replace(QUOTE_PREFIX, '');
    const m = /^\s{0,3}\[([^\[\]\n]+)\]:[ \t]*(?:<([^>\n]+)>|(\S+))?/.exec(s);
    if (!m) return;
    let target = m[2] ?? m[3];
    const at = [i + 1];
    if (target === undefined && i + 1 < lines.length) {
      const nx = /^\s*(?:<([^>\n]+)>|(\S+))/.exec(lines[i + 1].replace(QUOTE_PREFIX, ''));
      if (nx) { target = nx[1] ?? nx[2]; at.push(i + 2); }
    }
    if (target === undefined) return;
    const k = refLabel(m[1]);
    out.set(k, [...(out.get(k) ?? []), { target, lines: at }]);
  });
  return out;
}

/**
 * The withholding rules applied to the CommonMark block tree the marked lexer
 * builds (setext headings with multi-line text, blockquotes, lazy continuation
 * lines, indented code, HTML blocks, nested lists, tables and resolved
 * reference links), so a shape the line scanner misreads still withholds.
 * parseMemoryIndex unions the result into its own: it can only add.
 * Returns null when the lexer fails.
 */
function structuralWithholding(raw: string): StructuralWithholding | null {
  const lines = raw.split(/\r?\n/);
  const files = new Map<string, boolean>();
  const outLines = new Set<number>();
  let toks: Token[];
  try { toks = new Lexer({ gfm: true }).lex(raw); } catch { return null; }
  const defs = allRefDefs(lines);
  const norm = (s: string) => s.replace(QUOTE_PREFIX, '').replace(/\s+/g, ' ').trim();
  const normLines = lines.map(norm);
  const addFile = (f: string, explicit: boolean) => {
    const t = memoryTarget(f.trim().replace(/^<|>$/g, '').replace(/\s+(?:"[^"]*"|'[^']*'|\([^)]*\))$/, '').trim());
    if (t === undefined) return;
    for (const k of [t, t.split('/').pop() ?? t]) files.set(k, (files.get(k) ?? false) || explicit);
  };
  /** Withhold a block: its lines, its link targets, its .md names, and every definition of any label it uses. */
  const withholdBlock = (span: [number, number], text: string, hrefs: string[], explicit: boolean) => {
    for (let n = span[0]; n <= span[1]; n++) outLines.add(n);
    for (const h of hrefs) addFile(h, explicit);
    for (const f of mdNamesIn(text)) addFile(f, explicit);
    for (const m of text.matchAll(/\[([^\[\]\n]+)\]/g)) for (const d of defs.get(refLabel(m[1])) ?? []) addFile(d.target, explicit);
  };
  /** The source lines a token spans, found from its first line inside [lo, hi]. */
  const spanOf = (t: Token, lo: number, hi: number, from: number): [number, number] => {
    const rawLines = t.raw.replace(/\n+$/, '').split('\n');
    const firstAt = rawLines.findIndex((l) => l.trim() !== '');
    if (firstAt < 0) return [lo, hi];
    const needle = norm(rawLines[firstAt]).slice(0, 60);
    let start = -1;
    for (const begin of [from, lo]) {
      for (let n = Math.max(begin, lo); n <= hi; n++) if (normLines[n - 1].includes(needle)) { start = n; break; }
      if (start > 0) break;
    }
    if (start < 0) return [lo, hi]; // not found: the whole enclosing range (fail closed)
    return [start, Math.min(hi, start + rawLines.length - 1 - firstAt)];
  };
  /** An inline sequence as one text, with the links in it (nested in emphasis too). */
  const inlineOf = (ts: readonly Token[] | undefined): { text: string; links: IndexLink[] } => {
    let text = '';
    const links: IndexLink[] = [];
    const walk = (list: readonly Token[], base: number, within: string) => {
      let cur = 0;
      for (const t of list) {
        const at = within.indexOf(t.raw, cur);
        const off = at >= 0 ? at : cur;
        if (t.type === 'link') links.push({ index: base + off, length: t.raw.length, title: (t as Tokens.Link).text, file: memoryTarget((t as Tokens.Link).href) });
        else if ('tokens' in t && Array.isArray(t.tokens)) walk(t.tokens, base + off, t.raw);
        cur = off + t.raw.length;
      }
    };
    for (const t of ts ?? []) { const start = text.length; text += t.raw; if (t.type === 'link') links.push({ index: start, length: t.raw.length, title: (t as Tokens.Link).text, file: memoryTarget((t as Tokens.Link).href) }); else if ('tokens' in t && Array.isArray(t.tokens)) walk(t.tokens, start, t.raw); }
    return { text, links: links.sort((x, y) => x.index - y.index) };
  };
  /** Per-link flags, as parseMemoryIndex sets them: prefix, own segment, shared trailing hook. */
  const linkFlags = (text: string, links: IndexLink[], all: boolean): boolean[] => {
    if (links.length === 0) return [];
    const prefix = all || isWithheldText(text.slice(0, links[0].index));
    const segEnd = (k: number) => (k + 1 < links.length ? links[k + 1].index : text.length);
    const own = links.map((l, k) => isWithheldText(text.slice(l.index, segEnd(k))));
    const hook = (k: number) => text.slice(links[k].index + links[k].length, segEnd(k));
    const hit = links.map((_, k) => isWithheldText(hook(k)));
    for (let k = links.length - 2; k >= 0; k--) if (onlySeparator(hook(k)) && hit[k + 1]) { hit[k] = true; own[k] = true; }
    return links.map((_, k) => prefix || own[k]);
  };
  const marked: Array<{ level: number; explicit: boolean }> = [];
  /** Judge one block of inline text (a paragraph, an item's own text, a table row). */
  const judge = (span: [number, number], text: string, links: IndexLink[], inh: { on: boolean; explicit: boolean }, isItem: boolean): { on: boolean; explicit: boolean } => {
    const sectionOn = marked.length > 0;
    const explicit = inh.explicit || marked.some((m) => m.explicit) || hasExplicitMarker(text);
    const all = explicit || sectionOn || inh.on;
    if (all) { withholdBlock(span, text, links.map((l) => l.file ?? ''), explicit); return { on: true, explicit }; }
    const flags = linkFlags(text, links, false);
    const any = flags.some((f) => f);
    links.forEach((l, k) => { if (flags[k] && l.file !== undefined) addFile(l.file, false); });
    if (any) for (let n = span[0]; n <= span[1]; n++) outLines.add(n);
    if (isItem && (any || isWithheldText(text))) { for (let n = span[0]; n <= span[1]; n++) outLines.add(n); return { on: true, explicit: false }; }
    return { on: false, explicit: false };
  };
  const blocks = (list: readonly Token[], lo: number, hi: number, inh: { on: boolean; explicit: boolean }) => {
    let from = lo;
    for (const t of list) {
      if (t.type === 'space') continue;
      const span = spanOf(t, lo, hi, from);
      from = span[1] + 1;
      switch (t.type) {
        case 'heading': {
          const h = t as Tokens.Heading;
          const mark = headingMark(h.text, h.depth);
          while (marked.length > 0 && marked[marked.length - 1].level >= h.depth) marked.pop();
          if (mark) marked.push({ level: h.depth, explicit: mark === 'explicit' });
          break;
        }
        case 'blockquote': blocks((t as Tokens.Blockquote).tokens, span[0], span[1], inh); break;
        case 'list': {
          let itemFrom = span[0];
          for (const it of (t as Tokens.List).items) {
            const ispan = spanOf(it, span[0], span[1], itemFrom);
            itemFrom = ispan[1] + 1;
            const ownToks = it.tokens.filter((x) => x.type !== 'list');
            const parts = ownToks.map((x) => (x.type === 'text' || x.type === 'paragraph') ? inlineOf((x as Tokens.Text).tokens ?? []) : { text: x.raw, links: [] as IndexLink[] });
            let text = ''; const links: IndexLink[] = [];
            for (const p of parts) { for (const l of p.links) links.push({ ...l, index: l.index + text.length }); text += p.text + ' '; }
            const nested = it.tokens.filter((x) => x.type === 'list');
            const ownEnd = nested.length > 0 ? Math.max(ispan[0], spanOf(nested[0], ispan[0], ispan[1], ispan[0] + 1)[0] - 1) : ispan[1];
            const r = judge([ispan[0], ownEnd], text, links, inh, true);
            // Other block children (code, html, quotes) of a withheld item go with it.
            if (r.on) for (const x of ownToks) if (x.type !== 'text' && x.type !== 'paragraph') withholdBlock(spanOf(x, ispan[0], ispan[1], ispan[0]), x.raw, [], r.explicit);
            if (nested.length > 0) blocks(nested, ispan[0], ispan[1], r.on ? r : inh);
          }
          break;
        }
        case 'paragraph': case 'text': { const p = inlineOf((t as Tokens.Paragraph).tokens); judge(span, p.text, p.links, inh, false); break; }
        case 'table': {
          const tb = t as Tokens.Table;
          const head = tb.header.map((c) => c.text).join(' | ');
          const headExplicit = hasExplicitMarker(head);
          const tinh = headExplicit ? { on: true, explicit: true } : inh;
          tb.rows.forEach((row, k) => {
            const cells = row.map((c) => inlineOf(c.tokens));
            let text = ''; const links: IndexLink[] = [];
            for (const c of cells) { for (const l of c.links) links.push({ ...l, index: l.index + text.length }); text += c.text + ' | '; }
            const n = Math.min(span[1], span[0] + 2 + k);
            judge([n, n], text, links, tinh, false);
          });
          if (headExplicit) withholdBlock(span, t.raw, [], true);
          break;
        }
        case 'def': break; // handled through allRefDefs
        default: {
          // code, html and anything else: opaque text, withheld whole in a withheld context or with a marker.
          const explicit = inh.explicit || marked.some((m) => m.explicit) || hasExplicitMarker(t.raw);
          if (explicit || marked.length > 0 || inh.on) withholdBlock(span, t.raw, [], explicit);
        }
      }
    }
  };
  try { blocks(toks, 1, lines.length, { on: false, explicit: false }); } catch { return null; }
  // A definition whose destination is withheld is itself withheld.
  for (const ds of defs.values()) for (const d of ds) {
    const f = memoryTarget(d.target);
    if (f !== undefined && (files.has(f) || files.has(f.split('/').pop() ?? f))) for (const n of d.lines) outLines.add(n);
  }
  return { files, lines: outLines };
}

/** When the lexer fails: every line with an explicit marker and every .md name on it (fail closed). */
function markerLinesFallback(raw: string): StructuralWithholding {
  const files = new Map<string, boolean>();
  const out = new Set<number>();
  raw.split(/\r?\n/).forEach((l, i) => {
    if (!hasExplicitMarker(l)) return;
    out.add(i + 1);
    for (const m of l.matchAll(/\]\(\s*<?([^)>\s]+)/g)) { const f = memoryTarget(m[1]); if (f) files.set(f, true); }
    for (const n of mdNamesIn(l)) { const f = memoryTarget(n); if (f) { files.set(f, true); files.set(f.split('/').pop() ?? f, true); } }
  });
  return { files, lines: out };
}

/**
 * Parse MEMORY.md: every markdown link to a local `.md` file is an index entry,
 * inline ([title](file.md)) or by reference ([title][ref], [ref], with a
 * `[ref]: file.md` definition anywhere in the text).
 *
 * Flagging, fail closed:
 * - A list item is judged as one text: its line joined with its continuation
 *   lines (indented or lazy, indexItemLines), so a withholding word on a wrapped
 *   line flags the entry. Every line of an item with a flagged entry is
 *   recorded in withheldLines.
 * - A list item nested under a withheld item inherits the withholding (every
 *   deeper item until indentation returns to the parent's level), explicit when
 *   the parent's was.
 * - A link is flagged by its own segment (title, target and hook up to the next
 *   link), so one sibling's wording does not withhold the others; text before
 *   the first link labels the whole item.
 * - Links in a list with no hook of their own (`[A](a.md), [B](b.md) — hook`)
 *   share the hook that follows the list: a hit there flags them all.
 * - An explicit marker (EXPLICIT_LINE_MARKER, Unicode dashes read as -) anywhere
 *   in an item withholds every link in it, because index lines group related
 *   memories and the marker on one sibling speaks for the group.
 * - A heading (ATX `##` or setext, a line underlined with === or ---) that
 *   carries an explicit marker or whose text is in a withheld class
 *   (`## Private notes`) withholds every entry under it until the next
 *   heading of the same or a higher level; only an explicit marker makes the
 *   entries explicit, and an H1 marks only with an explicit marker. A ---
 *   underline may be a thematic break, so an unmarked setext heading of that
 *   form never closes a section. Headings in fences or HTML comments do not
 *   count; in a fence that never closes they can open a section, never close one.
 * - A table whose header row carries an explicit marker withholds all its rows.
 * - In a withheld item, `.md` names that do not parse as links are withheld
 *   too, and the item's lines are recorded as withheld. A link in an HTML
 *   comment is not an entry, but when flagged (its segment or context) its file
 *   is withheld. A comment that never closes is parsed as ordinary text.
 * - A reference definition line whose file is withheld is itself withheld.
 * - A second, spec-faithful pass over the marked lexer's block tree applies the
 *   same rules (structuralWithholding) and its withheld files and lines are
 *   added to this scan's; an entry whose file it withholds is flagged. It can
 *   only add withholding. If the lexer fails, every line with an explicit
 *   marker and every `.md` name on it are withheld instead.
 */
export function parseMemoryIndex(rawIn: string): MemoryIndex {
  const raw = rawIn.replace(/^\uFEFF/, '');
  const lines = raw.split(/\r?\n/);
  const st = indexStructure(raw);
  const items = st.items;
  const refs = new Map<string, string>();
  for (const d of st.defs.values()) if (!refs.has(d.label)) refs.set(d.label, d.target);
  const entries: IndexEntryInfo[] = [];
  const withheldLines = new Set<number>();
  const withheldFiles = new Set<string>();
  const explicitFiles = new Set<string>();
  // The enclosing headings that are marked, with whether the mark is explicit.
  const marked: Array<{ level: number; explicit: boolean }> = [];
  // First lines of withheld list items, to whether the withholding is explicit.
  const withheldItems = new Map<number, boolean>();
  let underline = -1;
  const structural = (n: number) => !st.comment.has(n) && (!st.fenced.has(n) || st.unclosedFence.has(n));
  // In a fence or comment that never closes, headings open sections but never close one.
  const openOnly = (n: number) => st.unclosedFence.has(n) || st.unclosedComment.has(n);
  const linksIn = (text: string): IndexLink[] => {
    const inline = [...text.matchAll(INDEX_LINK)].map((m) => ({ index: m.index ?? 0, length: m[0].length, title: m[1], file: memoryTarget(m[2] ?? m[3]) }));
    const inInline = (at: number) => inline.some((l) => l.index <= at && at < l.index + l.length);
    const byRef: IndexLink[] = [];
    for (const m of text.matchAll(REF_LINK)) {
      const at = m.index ?? 0;
      if (inInline(at)) continue;
      const target = refs.get(refLabel(m[2] !== undefined && m[2].trim() !== '' ? m[2] : m[1]));
      if (target === undefined) continue;
      byRef.push({ index: at, length: m[0].length, title: m[1], file: memoryTarget(target) });
    }
    return [...inline, ...byRef].sort((x, y) => x.index - y.index);
  };
  const withholdFile = (f: string, explicit: boolean) => {
    for (const n of [f, f.split('/').pop() ?? f]) if (/\.md$/i.test(n)) { const k = n.replace(/^\.\//, ''); withheldFiles.add(k); if (explicit) explicitFiles.add(k); }
  };
  lines.forEach((first, i) => {
    const n0 = i + 1;
    const grp = items.get(n0) ?? [n0];
    // Fail closed: a line with an explicit marker directly over a setext underline
    // opens an explicit section even where CommonMark reads both lines as a lazy
    // continuation of a list item or quote (so no heading renders). Opens only.
    if (i + 1 < lines.length && hasExplicitMarker(first) && structural(n0) && structural(n0 + 1)) {
      const u = lines[i + 1].replace(QUOTE_PREFIX, '');
      if (SETEXT_UNDERLINE.test(u)) marked.push({ level: /=/.test(u) ? 1 : 2, explicit: true });
    }
    if (grp[0] !== n0) return; // a continuation line, judged with its item
    if (i === underline) return; // a setext underline
    const isStructural = structural(n0);
    let level = 0;
    let dashed = false;
    if (isStructural) {
      const h = ATX_HEADING.exec(first);
      if (h) level = h[1].length;
      else if (grp.length === 1 && first.trim() !== '' && !LIST_ITEM.test(first) && !SETEXT_UNDERLINE.test(first) && !st.defs.has(n0)
        && i + 1 < lines.length && SETEXT_UNDERLINE.test(lines[i + 1]) && structural(i + 2)) {
        level = /=/.test(lines[i + 1]) ? 1 : 2;
        dashed = level === 2;
        underline = i + 1;
      }
    }
    if (level > 0) {
      const mark = headingMark(first, level);
      // A --- underline may be a thematic break under a paragraph: it can open a
      // marked section but never closes one (fail closed). === and # close as usual.
      // A heading in a fence that never closes opens a section but never closes one.
      if ((!dashed || mark) && !openOnly(n0)) while (marked.length > 0 && marked[marked.length - 1].level >= level) marked.pop();
      if (mark) marked.push({ level, explicit: mark === 'explicit' });
    }
    // The item as one text: continuation lines trimmed and joined by a space.
    const offs: number[] = [];
    let line = '';
    grp.forEach((n, k) => { if (k > 0) line += ' '; offs.push(line.length); line += k === 0 ? lines[n - 1] : lines[n - 1].trim(); });
    const lineAt = (at: number) => { let k = 0; for (let j = 0; j < offs.length; j++) if (offs[j] <= at) k = j; return grp[k]; };
    const withholdItem = () => { for (const n of grp) withheldLines.add(n); };
    const sectionMarked = marked.length > 0;
    const sectionExplicit = marked.some((m) => m.explicit);
    const par = st.parent.get(n0);
    const inherited = par !== undefined && withheldItems.has(par);
    const inheritedExplicit = par !== undefined && withheldItems.get(par) === true;
    const tableRow = st.markedTable.has(n0);
    const explicit = sectionExplicit || hasExplicitMarker(line) || tableRow || inheritedExplicit;
    const withholdAll = explicit || sectionMarked || inherited;
    if (level === 0 && (sectionMarked || tableRow || inherited)) withholdItem();
    const links = linksIn(line);
    if (withholdAll) {
      // Link-like text (`](...`) whose target did not parse: withhold the item and any
      // `.md` name in that target. Prose mentions of a file stay untouched.
      for (const t of line.matchAll(/\]\(([^)\n]*)\)?/g)) {
        if (links.some((l) => l.index <= (t.index ?? 0) && (t.index ?? 0) < l.index + l.length && l.file !== undefined)) continue;
        if (/^\s*<?[a-z][a-z0-9+.-]*:/i.test(t[1])) continue;
        if (!/\.md/i.test(t[1])) continue;
        withholdItem();
        // The whole target as written (brackets, fragment and title dropped), and its base name.
        withholdFile(t[1].trim().replace(/^</, '').replace(/>.*$/, '').replace(/\s+"[^"]*"$/, '').replace(/[#?].*$/, '').trim(), explicit);
      }
    }
    // `.md` names in a withheld item that do not parse as links (`<x.md>`, a bare name) are withheld too.
    if (withholdAll) for (const nm of mdNamesIn(line)) { const f = memoryTarget(nm); if (f !== undefined) { withholdItem(); withholdFile(f, explicit); } }
    // A definition in a withheld context (or carrying a marker) withholds its file.
    if (withholdAll) for (const n of grp) {
      const f = st.defs.has(n) ? memoryTarget(st.defs.get(n)?.target ?? '') : undefined;
      if (f !== undefined) { withholdItem(); withholdFile(f, explicit); }
    }
    const isItem = LIST_ITEM.test(first) && isStructural;
    const local = links.filter((l) => l.file !== undefined);
    if (local.length === 0) {
      if (isItem && (withholdAll || isWithheldText(line))) { withholdItem(); withheldItems.set(n0, explicit); }
      return;
    }
    const prefixFlag = withholdAll || isWithheldText(line.slice(0, links[0].index));
    const segEnd = (k: number) => (k + 1 < links.length ? links[k + 1].index : line.length);
    // Per-link flags over every link (external ones included, they delimit hooks).
    const own = links.map((l, k) => isWithheldText(line.slice(l.index, segEnd(k))));
    const hookOf = (k: number) => line.slice(links[k].index + links[k].length, segEnd(k));
    // A trailing hook shared by a list: a link whose hook is only a separator
    // takes the hook that follows the list (a hit in a later title does not spread).
    const hookHit = links.map((_, k) => isWithheldText(hookOf(k)));
    for (let k = links.length - 2; k >= 0; k--) if (onlySeparator(hookOf(k)) && hookHit[k + 1]) { hookHit[k] = true; own[k] = true; }
    let anyFlagged = false;
    links.forEach((l, k) => {
      if (l.file === undefined) return;
      const flagged = prefixFlag || own[k];
      anyFlagged ||= flagged;
      // A link in an HTML comment is never an entry; when flagged, its file is withheld.
      if (st.comment.has(n0)) { if (flagged) withholdFile(l.file, explicit); return; }
      entries.push({ title: l.title, file: l.file, line: lineAt(l.index), flagged });
      if (explicit) Object.defineProperty(entries[entries.length - 1], 'explicit', { value: true, enumerable: false });
    });
    if (anyFlagged) withholdItem();
    if (isItem && (anyFlagged || withholdAll || isWithheldText(line))) { withholdItem(); withheldItems.set(n0, explicit); }
  });
  // The spec-faithful structural pass, unioned in (it can only add withholding).
  // If the lexer fails, every line with an explicit marker and the files on it.
  const sw = structuralWithholding(raw) ?? markerLinesFallback(raw);
  for (const [f, ex] of sw.files) { withheldFiles.add(f); if (ex) explicitFiles.add(f); }
  for (const n of sw.lines) withheldLines.add(n);
  const swFile = (f: string) => sw.files.has(f) || sw.files.has(f.split('/').pop() ?? f);
  const swExplicit = (f: string) => sw.files.get(f) === true || sw.files.get(f.split('/').pop() ?? f) === true;
  for (const e of entries) {
    if (!swFile(e.file)) continue;
    e.flagged = true;
    withheldLines.add(e.line);
    if (swExplicit(e.file) && !Object.prototype.hasOwnProperty.call(e, 'explicit')) Object.defineProperty(e, 'explicit', { value: true, enumerable: false });
  }
  // A definition line whose file is withheld (by an entry or a marker) is itself withheld.
  const base = (f: string) => (f.split('/').pop() ?? f).toLowerCase();
  const flaggedBase = new Set([...entries.filter((e) => e.flagged).map((e) => base(e.file)), ...[...withheldFiles].map(base)]);
  for (const [n, d] of st.defs) {
    const f = memoryTarget(d.target);
    if (f !== undefined && flaggedBase.has(base(f))) withheldLines.add(n);
  }
  const refDefs = new Map<number, string>();
  for (const [n, d] of st.defs) { const f = memoryTarget(d.target); if (f !== undefined) refDefs.set(n, f); }
  const lineCount = raw.length === 0 ? 0 : raw.endsWith('\n') ? lines.length - 1 : lines.length;
  const out: MemoryIndex = { entries, lineCount, bytes: new TextEncoder().encode(rawIn).length };
  Object.defineProperty(out, 'withheldLines', { value: withheldLines, enumerable: false });
  Object.defineProperty(out, 'withheldFiles', { value: withheldFiles, enumerable: false });
  Object.defineProperty(out, 'explicitFiles', { value: explicitFiles, enumerable: false });
  Object.defineProperty(out, 'itemLines', { value: st.tree, enumerable: false });
  Object.defineProperty(out, 'itemOwnLines', { value: items, enumerable: false });
  Object.defineProperty(out, 'refDefs', { value: refDefs, enumerable: false });
  Object.defineProperty(out, 'structure', { value: st, enumerable: false });
  return out;
}

const SIGNAL_KINDS: ReadonlySet<string> = new Set(['friction', 'correction', 'gap', 'decision', 'win']);

/**
 * Make a file locator safe to show: repo-relative when under `repoRoot`,
 * otherwise the base name only. Absolute paths never survive.
 */
export function safeLocator(path: string, repoRoot?: string): string {
  const p = path.replace(/\\/g, '/');
  if (repoRoot) {
    const root = repoRoot.replace(/\\/g, '/').replace(/\/+$/, '') + '/';
    if (p.startsWith(root)) return p.slice(root.length);
  }
  if (!p.startsWith('/') && !/^[A-Za-z]:\//.test(p)) return p;
  const parts = p.split('/');
  return parts[parts.length - 1] || p;
}

/** Parse one session stream (JSONL). Malformed lines and other kinds are skipped. */
export function parseSessionStream(sessionId: string, raw: string, repoRoot?: string): SessionSignal[] {
  const out: SessionSignal[] = [];
  for (const line of raw.split(/\r?\n/)) {
    if (line.trim().length === 0) continue;
    let ev: unknown;
    try { ev = JSON.parse(line); } catch { continue; }
    if (typeof ev !== 'object' || ev === null) continue;
    const e = ev as Record<string, unknown>;
    const kind = e.kind;
    if (typeof kind !== 'string' || !SIGNAL_KINDS.has(kind)) continue;
    const label = typeof e.label === 'string' ? e.label : '';
    const t = typeof e.t === 'string' ? Date.parse(e.t) : typeof e.t === 'number' ? e.t : NaN;
    if (!Number.isFinite(t) || label.length === 0) continue;
    const sig: SessionSignal = { sessionId, t, kind: kind as SignalKind, label: label.slice(0, 400) };
    const payload = e.payload;
    if (typeof payload === 'object' && payload !== null) {
      const f = (payload as Record<string, unknown>).file;
      if (typeof f === 'string' && f.length > 0) sig.file = safeLocator(f, repoRoot);
    }
    out.push(sig);
  }
  return out;
}

/**
 * Session outcome for the failure-spike trigger (heuristic): failure when
 * corrections plus gaps outnumber wins, success when wins exist and outnumber
 * them, else neutral. Friction is excluded: it is mechanical and dense.
 */
export function sessionOutcome(signals: readonly SessionSignal[]): 'success' | 'failure' | 'neutral' {
  let bad = 0;
  let good = 0;
  for (const s of signals) {
    if (s.kind === 'correction' || s.kind === 'gap') bad++;
    else if (s.kind === 'win') good++;
  }
  if (bad > good) return 'failure';
  if (good > 0) return 'success';
  return 'neutral';
}
