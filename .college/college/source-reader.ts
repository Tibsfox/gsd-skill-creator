/**
 * Static reader for College source files (concepts and try-sessions).
 *
 * The College loader reads concept and try-session modules as text and never
 * executes them (only the Complex Plane position is evaluated, inside the
 * allow-listed grammar in college-loader.ts). This module is the text side:
 * a small scanner that understands JavaScript string literals (all three quote
 * styles, escape sequences, '+' concatenation), comments, and bracket nesting,
 * so a field value is read whole even when it contains quotes, braces or
 * brackets. It replaces per-field regexes that stopped at the first apostrophe
 * or brace inside a value.
 *
 * Nothing here evaluates code. A template substitution is filled in only from
 * a top-level string constant of the same module; a value computed at runtime
 * (a function call) is left out and the field is reported as approximate.
 *
 * @module college/source-reader
 */

import type { PanelExpression, PanelId, RosettaConcept } from '../rosetta-core/types.js';

const OPEN_TO_CLOSE: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
const BACKTICK = '\x60';

/** Skip whitespace and comments starting at 'i'; returns the next significant index. */
export function skipTrivia(src: string, i: number): number {
  for (;;) {
    while (i < src.length && /\s/.test(src[i]!)) i++;
    if (src.startsWith('//', i)) {
      const nl = src.indexOf('\n', i);
      i = nl < 0 ? src.length : nl + 1;
      continue;
    }
    if (src.startsWith('/*', i)) {
      const end = src.indexOf('*/', i + 2);
      i = end < 0 ? src.length : end + 2;
      continue;
    }
    return i;
  }
}

const isQuote = (ch: string | undefined): boolean => ch === "'" || ch === '"' || ch === BACKTICK;

/** True when a template substitution opens at 'j' (a dollar sign followed by an open brace). */
const opensSubstitution = (src: string, j: number): boolean => src[j] === '$' && src[j + 1] === '{';

/**
 * Index just past the string or template literal that opens at 'i'.
 * Template substitutions are skipped with bracket matching.
 */
function skipQuoted(src: string, i: number): number {
  const q = src[i];
  let j = i + 1;
  while (j < src.length) {
    const ch = src[j];
    if (ch === '\\') {
      j += 2;
      continue;
    }
    if (ch === q) return j + 1;
    if (q === BACKTICK && opensSubstitution(src, j)) {
      const close = matchClose(src, j + 1);
      if (close < 0) return src.length;
      j = close + 1;
      continue;
    }
    if (q !== BACKTICK && ch === '\n') return j; // unterminated single-line string
    j++;
  }
  return src.length;
}

/**
 * Index of the bracket that closes the one at 'open' (one of '(', '[', '{'),
 * skipping string literals, template literals and comments. -1 when unbalanced.
 */
export function matchClose(src: string, open: number): number {
  const stack: string[] = [];
  let i = open;
  while (i < src.length) {
    const ch = src[i]!;
    if (isQuote(ch)) {
      i = skipQuoted(src, i);
      continue;
    }
    if (ch === '/' && (src[i + 1] === '/' || src[i + 1] === '*')) {
      i = skipTrivia(src, i);
      continue;
    }
    if (ch in OPEN_TO_CLOSE) {
      stack.push(OPEN_TO_CLOSE[ch]!);
    } else if (ch === ')' || ch === ']' || ch === '}') {
      if (stack.pop() !== ch) return -1;
      if (stack.length === 0) return i;
    }
    i++;
  }
  return -1;
}

function decodeEscape(src: string, j: number): { text: string; next: number } {
  const c = src[j + 1];
  switch (c) {
    case 'n': return { text: '\n', next: j + 2 };
    case 't': return { text: '\t', next: j + 2 };
    case 'r': return { text: '\r', next: j + 2 };
    case 'b': return { text: '\b', next: j + 2 };
    case 'f': return { text: '\f', next: j + 2 };
    case 'v': return { text: '\v', next: j + 2 };
    case '0': return { text: '\0', next: j + 2 };
    case '\n': return { text: '', next: j + 2 }; // line continuation
    case '\r': return { text: '', next: src[j + 2] === '\n' ? j + 3 : j + 2 };
    case 'x': {
      const hex = src.slice(j + 2, j + 4);
      return /^[0-9a-fA-F]{2}$/.test(hex)
        ? { text: String.fromCharCode(parseInt(hex, 16)), next: j + 4 }
        : { text: 'x', next: j + 2 };
    }
    case 'u': {
      if (src[j + 2] === '{') {
        const end = src.indexOf('}', j + 3);
        const hex = end > 0 ? src.slice(j + 3, end) : '';
        if (/^[0-9a-fA-F]{1,6}$/.test(hex)) {
          return { text: String.fromCodePoint(parseInt(hex, 16)), next: end + 1 };
        }
        return { text: 'u', next: j + 2 };
      }
      const hex = src.slice(j + 2, j + 6);
      return /^[0-9a-fA-F]{4}$/.test(hex)
        ? { text: String.fromCharCode(parseInt(hex, 16)), next: j + 6 }
        : { text: 'u', next: j + 2 };
    }
    default:
      return { text: c ?? '', next: j + 2 };
  }
}

/** Resolves the expression inside a template substitution to text, or undefined. */
export type SubstitutionResolver = (expr: string) => string | undefined;

/** A string value read from source. 'approximate' marks dropped substitutions. */
export interface StringRead {
  value: string;
  end: number;
  approximate?: boolean;
}

/**
 * Read one string literal starting at 'i' (single-quoted, double-quoted or a
 * template literal). A template substitution is replaced by resolve(expr)
 * when that returns text; otherwise it is dropped and the result is marked
 * approximate. Without a resolver, a template with substitutions reads as
 * undefined. Returns undefined for anything that is not a string literal.
 */
export function readStringLiteral(
  src: string,
  i: number,
  resolve?: SubstitutionResolver,
): StringRead | undefined {
  const q = src[i];
  if (!isQuote(q)) return undefined;
  let j = i + 1;
  let out = '';
  let approximate = false;
  while (j < src.length) {
    const ch = src[j]!;
    if (ch === '\\') {
      const { text, next } = decodeEscape(src, j);
      out += text;
      j = next;
      continue;
    }
    if (ch === q) {
      return approximate ? { value: out, end: j + 1, approximate } : { value: out, end: j + 1 };
    }
    if (q === BACKTICK && opensSubstitution(src, j)) {
      if (!resolve) return undefined;
      const close = matchClose(src, j + 1);
      if (close < 0) return undefined;
      const text = resolve(src.slice(j + 2, close).trim());
      if (text === undefined) approximate = true;
      else out += text;
      j = close + 1;
      continue;
    }
    if (q !== BACKTICK && ch === '\n') return undefined;
    out += ch;
    j++;
  }
  return undefined;
}

/**
 * Read a string expression starting at 'i': one string literal, or several
 * joined with '+'. Returns undefined when any operand is not a string literal.
 */
export function readStringExpr(
  src: string,
  i: number,
  resolve?: SubstitutionResolver,
): StringRead | undefined {
  let pos = skipTrivia(src, i);
  let value = '';
  let approximate = false;
  for (;;) {
    const lit = readStringLiteral(src, pos, resolve);
    if (!lit) return undefined;
    value += lit.value;
    if (lit.approximate) approximate = true;
    const after = skipTrivia(src, lit.end);
    if (src[after] === '+') {
      pos = skipTrivia(src, after + 1);
      continue;
    }
    return approximate ? { value, end: lit.end, approximate } : { value, end: lit.end };
  }
}

/**
 * Substitution resolver over the module's top-level string constants
 * (const name = '...', possibly concatenated). Anything else, such as the
 * result of a function call, does not resolve.
 */
export function stringConstResolver(src: string): SubstitutionResolver {
  const consts = new Map<string, string>();
  const re = /(?:^|\n)[ \t]*(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*(?::\s*string\s*)?=\s*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const read = readStringExpr(src, m.index + m[0].length);
    if (read && !consts.has(m[1]!)) consts.set(m[1]!, read.value);
  }
  return (expr) => consts.get(expr);
}

/** Read a numeric literal (optionally signed) starting at 'i'. */
export function readNumber(src: string, i: number): number | undefined {
  const pos = skipTrivia(src, i);
  const m = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/.exec(src.slice(pos, pos + 40));
  if (!m) return undefined;
  const after = skipTrivia(src, pos + m[0].length);
  if (after < src.length && !/[,}\])]/.test(src[after]!)) return undefined;
  return Number(m[0]);
}

/** Index of the next top-level ',' (or 'end') at or after 'i', skipping nested values. */
function skipValue(src: string, i: number, end: number): number {
  let j = i;
  while (j < end) {
    const ch = src[j]!;
    if (ch === ',') return j;
    if (isQuote(ch)) {
      j = skipQuoted(src, j);
      continue;
    }
    if (ch === '/' && (src[j + 1] === '/' || src[j + 1] === '*')) {
      j = skipTrivia(src, j);
      continue;
    }
    if (ch in OPEN_TO_CLOSE) {
      const close = matchClose(src, j);
      if (close < 0) return end;
      j = close + 1;
      continue;
    }
    j++;
  }
  return end;
}

/**
 * Top-level properties of the object literal whose '{' is at 'open': a map
 * from key to the index where the value starts. A shorthand entry such as
 * '{ steps }' maps to the identifier; spread and computed entries are skipped.
 */
export function objectProps(src: string, open: number): Map<string, number> {
  const props = new Map<string, number>();
  const close = matchClose(src, open);
  if (src[open] !== '{' || close < 0) return props;
  let i = open + 1;
  while (i < close) {
    i = skipTrivia(src, i);
    if (i >= close) break;
    let key: string | undefined;
    let afterKey = i;
    let quotedKey = false;
    const lit = readStringLiteral(src, i);
    if (lit) {
      key = lit.value;
      afterKey = lit.end;
      quotedKey = true;
    } else {
      const m = /^[A-Za-z_$][\w$]*/.exec(src.slice(i, i + 200));
      if (m) {
        key = m[0];
        afterKey = i + m[0].length;
      }
    }
    const next = skipTrivia(src, afterKey);
    if (key !== undefined && src[next] === ':') {
      const valueStart = skipTrivia(src, next + 1);
      if (!props.has(key)) props.set(key, valueStart);
      i = skipValue(src, valueStart, close) + 1;
    } else {
      const shorthand = key !== undefined && !quotedKey && (src[next] === ',' || next >= close);
      if (shorthand && !props.has(key!)) props.set(key!, i);
      i = skipValue(src, i, close) + 1;
    }
  }
  return props;
}

/** Start indices of the top-level elements of the array literal at 'open'. */
export function arrayElements(src: string, open: number): number[] {
  const out: number[] = [];
  const close = matchClose(src, open);
  if (src[open] !== '[' || close < 0) return out;
  let i = open + 1;
  while (i < close) {
    i = skipTrivia(src, i);
    if (i >= close) break;
    out.push(i);
    i = skipValue(src, i, close) + 1;
  }
  return out;
}

function stringProp(
  src: string,
  props: Map<string, number>,
  key: string,
  resolve?: SubstitutionResolver,
  approximate?: string[],
): string | undefined {
  const at = props.get(key);
  if (at === undefined) return undefined;
  const read = readStringExpr(src, at, resolve);
  if (read?.approximate) approximate?.push(key);
  return read?.value;
}

/**
 * Start indices of exported object literals ('export const x = {',
 * 'export const x: T = {' and 'export default {'), in source order.
 */
export function exportedObjects(src: string): Array<{ name: string; open: number; typeName?: string }> {
  const out: Array<{ name: string; open: number; typeName?: string }> = [];
  const re = /export\s+(?:const\s+([A-Za-z_$][\w$]*)\s*(?::\s*([A-Za-z_$][\w$.<>, ]*?))?\s*=|default)\s*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const at = skipTrivia(src, m.index + m[0].length);
    if (src[at] === '{') out.push({ name: m[1] ?? 'default', open: at, typeName: m[2]?.trim() });
  }
  return out;
}

// ─── Concepts ────────────────────────────────────────────────────────────────

function readPanels(src: string, valueStart: number): Map<PanelId, PanelExpression> {
  const panels = new Map<PanelId, PanelExpression>();
  if (!src.startsWith('new', valueStart)) return panels;
  const paren = src.indexOf('(', valueStart);
  if (paren < 0) return panels;
  const arr = skipTrivia(src, paren + 1);
  if (src[arr] !== '[') return panels;
  for (const el of arrayElements(src, arr)) {
    if (src[el] !== '[') continue;
    const [keyAt, valAt] = arrayElements(src, el);
    if (keyAt === undefined) continue;
    const key = readStringLiteral(src, keyAt)?.value;
    if (key === undefined) continue;
    const expr: PanelExpression = { panelId: key as PanelId };
    if (valAt !== undefined && src[valAt] === '{') {
      const props = objectProps(src, valAt);
      const pid = stringProp(src, props, 'panelId');
      if (pid) expr.panelId = pid as PanelId;
      const code = stringProp(src, props, 'code');
      if (code !== undefined) expr.code = code;
      const explanation = stringProp(src, props, 'explanation');
      if (explanation !== undefined) expr.explanation = explanation;
      const notes = stringProp(src, props, 'pedagogicalNotes');
      if (notes !== undefined) expr.pedagogicalNotes = notes;
    }
    panels.set(key as PanelId, expr);
  }
  return panels;
}

type RelationshipType = RosettaConcept['relationships'][number]['type'];

function readRelationships(src: string, valueStart: number): RosettaConcept['relationships'] {
  const out: RosettaConcept['relationships'] = [];
  if (src[valueStart] !== '[') return out;
  for (const el of arrayElements(src, valueStart)) {
    if (src[el] !== '{') continue;
    const props = objectProps(src, el);
    const type = stringProp(src, props, 'type');
    const targetId = stringProp(src, props, 'targetId');
    if (!type || !targetId) continue;
    out.push({
      type: type as RelationshipType,
      targetId,
      description: stringProp(src, props, 'description') ?? '',
    });
  }
  return out;
}

/** Scalar and structural fields of a concept read from its source text. */
export interface ConceptSourceFields {
  id: string;
  name?: string;
  domain?: string;
  description?: string;
  panels: Map<PanelId, PanelExpression>;
  relationships: RosettaConcept['relationships'];
  /**
   * Fields whose text interpolates a value computed at runtime (a function
   * call), which a static read cannot reproduce; the computed parts are
   * missing from them.
   */
  approximateFields: string[];
}

/**
 * Locate the concept object literal in a concept module: the export annotated
 * RosettaConcept when there is one, otherwise the first exported object
 * literal with an 'id' and a 'panels' or 'relationships' property. Returns
 * the index of its '{', or -1.
 */
export function findConceptObject(src: string): number {
  const objs = exportedObjects(src);
  const typed = objs.find((o) => o.typeName === 'RosettaConcept');
  if (typed) return typed.open;
  for (const o of objs) {
    const props = objectProps(src, o.open);
    if (props.has('id') && (props.has('panels') || props.has('relationships'))) return o.open;
  }
  return -1;
}

/** Read a concept's fields from its source text. Returns null without an id. */
export function readConceptSource(src: string): ConceptSourceFields | null {
  const open = findConceptObject(src);
  if (open < 0) return null;
  const props = objectProps(src, open);
  const id = stringProp(src, props, 'id');
  if (!id) return null;
  const resolve = stringConstResolver(src);
  const approximateFields: string[] = [];
  const panelsAt = props.get('panels');
  const relsAt = props.get('relationships');
  return {
    id,
    name: stringProp(src, props, 'name', resolve, approximateFields),
    domain: stringProp(src, props, 'domain'),
    description: stringProp(src, props, 'description', resolve, approximateFields),
    panels: panelsAt === undefined ? new Map() : readPanels(src, panelsAt),
    relationships: relsAt === undefined ? [] : readRelationships(src, relsAt),
    approximateFields,
  };
}

// ─── Try-sessions ────────────────────────────────────────────────────────────

/** Listing fields of a try-session read from its source text. */
export interface TrySessionSourceFields {
  id: string;
  title?: string;
  estimatedMinutes?: number;
  /** Step count when 'steps' is an inline array literal. */
  stepCount?: number;
}

/** Read every exported try-session definition (an object with 'id' and 'steps'). */
export function readTrySessionSource(src: string): TrySessionSourceFields[] {
  const out: TrySessionSourceFields[] = [];
  for (const o of exportedObjects(src)) {
    const props = objectProps(src, o.open);
    const id = stringProp(src, props, 'id');
    const stepsAt = props.get('steps');
    if (!id || stepsAt === undefined) continue;
    const minutesAt = props.get('estimatedMinutes');
    out.push({
      id,
      title: stringProp(src, props, 'title'),
      estimatedMinutes: minutesAt === undefined ? undefined : readNumber(src, minutesAt),
      stepCount: src[stepsAt] === '[' ? arrayElements(src, stepsAt).length : undefined,
    });
  }
  return out;
}
