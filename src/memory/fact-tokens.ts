/**
 * Fact tokens: the parts of a memory text that a consolidation must keep.
 *
 * A token-overlap check (coverage, name-term probes) cannot see that a merge
 * changed a number, dropped a path, or lost a "not". On this project's own
 * store the probe gate caught 0% of number swaps and truncations
 * (.planning/dream-wiki/notes, probe-gate-damage prototype, 2026-12-10), and
 * the scorer's tokenizer drops "not" and "no" as stop words and every
 * one-character token, so a token-union of "never push 3 times" keeps only
 * "never push times".
 *
 * This module extracts, from the raw text, the surface forms that carry a
 * fact (numbers with their nearest words, versions, dates, paths, shas,
 * identifiers with digits, and negations with the words they negate) and
 * checks that a candidate text still holds every one of them. It judges
 * presence, never meaning: a paraphrase that moves a number away from all of
 * its neighbouring words is reported missing, which is the safe side.
 *
 * Why these kinds: gist-style compression keeps events and loses exact
 * values and constraints (The Sleeping Agent, arXiv 2608.11775); a rewrite
 * pass stores a plausible wrong detail as fact (arXiv 2611.21648); a trained
 * consolidator over-compresses concrete details (Auto-Dreamer, arXiv
 * 2605.20616).
 *
 * Pure and deterministic: no IO, no clock, no randomness.
 *
 * @module memory/fact-tokens
 */

/** What kind of surface form a fact is. */
export type FactKind = 'number' | 'version' | 'date' | 'path' | 'sha' | 'identifier' | 'negation';

/** One fact-bearing surface form found in a text. */
export interface Fact {
  kind: FactKind;
  /** Normalised form used for comparison (lower case, digit-group commas removed). */
  surface: string;
  /** The form as written, with surrounding punctuation removed. */
  raw: string;
  /** Up to two content words before the fact (numbers and negations only). */
  before: string[];
  /** Up to two content words after the fact (for a negation: the words it negates). */
  after: string[];
}

/** Result of a presence check. Counts only: no surface form is returned. */
export interface FactCheck {
  /** Distinct facts across the members. */
  total: number;
  /** Member facts absent from the candidate. */
  missing: number;
  missingByKind: Partial<Record<FactKind, number>>;
  /** Missing facts per member, in member order. */
  missingByMember: number[];
  /**
   * Facts in the candidate that no member holds: a number, version, date,
   * path, sha or identifier with a surface form found in no member, or a
   * negation of words no member negates. A consolidation may drop wording,
   * but it must not introduce a value or reverse a polarity.
   */
  unsupported: number;
  unsupportedByKind: Partial<Record<FactKind, number>>;
}

const STOP = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'is', 'it', 'this', 'that', 'with', 'as', 'by', 'from', 'are',
  'was', 'be', 'has', 'had', 'have', 'do', 'does', 'did', 'than', 'then',
  'so', 'if', 'its', 'were', 'will', 'would', 'can', 'could', 'should', 'must',
]);

const NEGATORS = new Set([
  'not', 'no', 'never', 'none', 'cannot', 'without', 'neither', 'nor',
  "don't", "doesn't", "didn't", "won't", "can't", "shouldn't", "mustn't", "isn't",
  "aren't", "wasn't", "weren't", "wouldn't", "couldn't", "needn't", "hasn't", "haven't",
]);

const PATH_ROOTS = new Set([
  'src', 'docs', 'tools', 'scripts', 'tests', 'test', 'lib', 'bin', 'dist', 'desktop',
  '.planning', '.claude', '.college', 'project-claude', 'node_modules', 'www', 'src-tauri',
]);

const FILE_EXT = /\.(?:ts|tsx|js|mjs|cjs|json|jsonl|md|sh|py|rs|toml|ya?ml|txt|html|css|glsl|lock|env|sql|csv)$/i;
const NUMBER = /^[-+~≈<>≤≥$€£]*\d[\d,]*(?:\.\d+)?(?:[-–/:x×]\d[\d,]*(?:\.\d+)?)*(?:%|pp|x|k|m|b|ms|s|min|h|d|mb|gb|kb|tb|px|st|nd|rd|th)?$/i;

/** Strip surrounding punctuation and markdown marks; interior characters are kept. */
function clean(raw: string): string {
  // No Unicode folding: a memory system that rewrote an ASCII hyphen as a look-alike stored
  // byte-wrong values (DreamBench-SWE, arXiv 2608.20664), so a fact token is compared as
  // written. Only the typographic apostrophe is folded, for the n't negators.
  return raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/^[\s([{<"'`*_~|>#]+/, '')
    .replace(/[\s)\]}>"'`*_~|.,;:!?]+$/, '');
}

function classify(w: string): FactKind | null {
  const lower = w.toLowerCase();
  if (!/\d/.test(w)) {
    if (w.includes('/') && isPath(w)) return 'path';
    if (FILE_EXT.test(w) && /^[\w@.+-]+$/.test(w)) return 'path';
    return null;
  }
  if (/^\d{4}-\d{2}-\d{2}(?:t[\d:.]+z?)?$/.test(lower)) return 'date';
  if (w.includes('/') && isPath(w)) return 'path';
  if (FILE_EXT.test(w) && /^[\w@.+-]+$/.test(w)) return 'path';
  if (/^v\d+(?:\.\d+)+(?:[-+][\w.]+)?$/.test(lower) || /^\d+\.\d+\.\d+(?:\.\d+)?(?:[-+][\w.]+)?$/.test(lower)) return 'version';
  if (/^[0-9a-f]{7,40}$/.test(lower) && /[a-f]/.test(lower)) return 'sha';
  if (NUMBER.test(w)) return 'number';
  return 'identifier';
}

function isPath(w: string): boolean {
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(w)) return true;
  const segs = w.replace(/\/$/, '').split('/');
  if (segs.length < 2) return false;
  const lead = segs[0] === '' || segs[0] === '.' || segs[0] === '..' || segs[0] === '~';
  for (let i = lead ? 1 : 0; i < segs.length; i++) if (!/^[\w@.+-]+$/.test(segs[i])) return false;
  if (!/[a-z]/i.test(w)) return false;
  return lead || segs.length >= 3 || w.includes('.') || PATH_ROOTS.has(segs[0]);
}

function normalise(kind: FactKind, w: string): string {
  let s = w.toLowerCase();
  if (kind === 'number') s = s.replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1').replace(/–/g, '-').replace(/×/g, 'x');
  if (kind === 'path') s = s.replace(/\/$/, '');
  return s;
}

/** A content word usable as context: has a letter, longer than one character, not a stop word, no digit. */
function contextWord(w: string): string | null {
  if (w.length < 2 || /\d/.test(w) || !/[a-z]/i.test(w)) return null;
  const lower = w.toLowerCase();
  if (STOP.has(lower) || NEGATORS.has(lower)) return null;
  return lower;
}

/**
 * Extract the fact-bearing surface forms of a text, in order of appearance.
 * Context never crosses a word that is only punctuation (such as ";" or "|").
 */
export function extractFacts(text: string): Fact[] {
  const words = text.split(/\s+/).map(clean);
  const out: Fact[] = [];
  const near = (i: number, dir: -1 | 1, want: number): string[] => {
    const got: string[] = [];
    for (let j = i + dir, steps = 0; j >= 0 && j < words.length && steps < 4 && got.length < want; j += dir, steps++) {
      if (words[j] === '') break;
      const c = contextWord(words[j]);
      if (c !== null) got.push(c);
    }
    return dir === -1 ? got.reverse() : got;
  };
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w === '') continue;
    const lower = w.toLowerCase();
    if (NEGATORS.has(lower)) {
      const after = near(i, 1, 2);
      if (after.length > 0) out.push({ kind: 'negation', surface: 'not', raw: 'not', before: [], after });
      continue;
    }
    const kind = classify(w);
    if (kind === null) continue;
    const fact: Fact = { kind, surface: normalise(kind, w), raw: w, before: [], after: [] };
    if (kind === 'number') { fact.before = near(i, -1, 2); fact.after = near(i, 1, 2); }
    out.push(fact);
  }
  return out;
}

interface FactIndex {
  /** kind + surface, for kinds compared by surface alone. */
  plain: Set<string>;
  /** number surface -> context words seen beside any occurrence. */
  numbers: Map<string, Set<string>>;
  /** number surfaces that occur at least once with no context at all. */
  bareNumbers: Set<string>;
  /** First word after some negator, and "first second" when a second follows. */
  negated: Set<string>;
}

function indexFacts(facts: readonly Fact[]): FactIndex {
  const ix: FactIndex = { plain: new Set(), numbers: new Map(), bareNumbers: new Set(), negated: new Set() };
  for (const f of facts) {
    if (f.kind === 'negation') { ix.negated.add(f.after[0]); if (f.after.length > 1) ix.negated.add(f.after.join(' ')); continue; }
    if (f.kind === 'number') {
      let ctx = ix.numbers.get(f.surface);
      if (ctx === undefined) { ctx = new Set(); ix.numbers.set(f.surface, ctx); }
      for (const w of f.before) ctx.add(w);
      for (const w of f.after) ctx.add(w);
      if (f.before.length + f.after.length === 0) ix.bareNumbers.add(f.surface);
      continue;
    }
    ix.plain.add(f.kind + '\u0000' + f.surface);
  }
  return ix;
}

function present(f: Fact, ix: FactIndex): boolean {
  if (f.kind === 'negation') return ix.negated.has(f.after.join(' '));
  if (f.kind === 'number') {
    const ctx = ix.numbers.get(f.surface);
    if (ctx === undefined) return false;
    if (f.before.length + f.after.length === 0) return true;
    for (const w of f.before) if (ctx.has(w)) return true;
    for (const w of f.after) if (ctx.has(w)) return true;
    return false;
  }
  return ix.plain.has(f.kind + '\u0000' + f.surface);
}

function factKey(f: Fact): string {
  return f.kind + '\u0000' + f.surface + '\u0000' + f.before.join(' ') + '\u0000' + f.after.join(' ');
}

/**
 * Check that a candidate text still holds every fact of every member.
 *
 * - A number is present when the candidate has the same number beside at
 *   least one of the member's context words (a number with no context word
 *   needs only the number). Keying a number by its neighbours is what lets a
 *   swap be seen when the old value still occurs elsewhere in the merge.
 * - A negation is present when the candidate negates the same words (the
 *   next two content words, so that "never restart the gateway" is not
 *   satisfied by another member's "never restart the build").
 * - Every other kind is present when its normalised surface form occurs.
 */
export function checkFactPresence(members: readonly string[], candidate: string): FactCheck {
  const candFacts = extractFacts(candidate);
  const ix = indexFacts(candFacts);
  const out: FactCheck = { total: 0, missing: 0, missingByKind: {}, missingByMember: [], unsupported: 0, unsupportedByKind: {} };
  const seenAll = new Set<string>();
  const memberFacts: Fact[] = [];
  for (const m of members) {
    let miss = 0;
    const seen = new Set<string>();
    const facts = extractFacts(m);
    for (const f of facts) memberFacts.push(f);
    for (const f of facts) {
      const k = factKey(f);
      if (seen.has(k)) continue;
      seen.add(k);
      if (!seenAll.has(k)) { seenAll.add(k); out.total++; }
      if (present(f, ix)) continue;
      miss++;
      out.missingByKind[f.kind] = (out.missingByKind[f.kind] ?? 0) + 1;
    }
    out.missingByMember.push(miss);
    out.missing += miss;
  }
  // The other direction: what the candidate states that no member does.
  const mix = indexFacts(memberFacts);
  const seenCand = new Set<string>();
  for (const f of candFacts) {
    const k = f.kind === 'negation' ? 'negation\u0000' + f.after.join(' ') : f.kind + '\u0000' + f.surface;
    if (seenCand.has(k)) continue;
    seenCand.add(k);
    const supported = f.kind === 'negation'
      ? mix.negated.has(f.after.join(' ')) || mix.negated.has(f.after[0])
      : f.kind === 'number' ? mix.numbers.has(f.surface) : mix.plain.has(k);
    if (supported) continue;
    out.unsupported++;
    out.unsupportedByKind[f.kind] = (out.unsupportedByKind[f.kind] ?? 0) + 1;
  }
  return out;
}

/**
 * True for a lower-case word token that a fact-preserving token union must
 * not carry on its own: a token with a digit (a fragment such as "38" of
 * "37.38%") or a negator (whose neighbours change once tokens are
 * de-duplicated). factTail restores both in their written form.
 */
export function isFactFragment(token: string): boolean {
  return /\d/.test(token) || NEGATORS.has(token);
}

/**
 * The text to append to a base candidate so that it holds every member fact:
 * one snippet per missing fact (its context words, the form as written, its
 * context words), joined by " ; ". Empty when nothing is missing. A token
 * union built from the scorer's tokenizer needs this, because that tokenizer
 * splits "37.38%" and drops "not".
 */
export function factTail(members: readonly string[], base: string): string {
  const ix = indexFacts(extractFacts(base));
  const snippets: string[] = [];
  const seen = new Set<string>();
  for (const m of members) {
    for (const f of extractFacts(m)) {
      if (present(f, ix)) continue;
      const s = f.kind === 'negation'
        ? 'not ' + f.after.join(' ')
        : [...f.before, f.raw, ...f.after].join(' ');
      if (seen.has(s)) continue;
      seen.add(s);
      snippets.push(s);
    }
  }
  return snippets.join(' ; ');
}
