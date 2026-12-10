/**
 * Fixture tests for the review findings on the MEMORY.md withholding parser
 * (blockquotes, multi-line setext headings, indented code, HTML comment state,
 * inline link forms, reference definitions, the structural marked pass and
 * its fallback). Expected values come from the stated rules in the findings:
 * a memory under a PRIVATE / never-surface heading, item or quote is withheld,
 * whatever CommonMark shape carries it.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseMemoryIndex, withheldIdsOf, indexStructure } from '../memory-docs.js';
import { seedsFromIndex } from '../ideation.js';

const md = (...lines: string[]) => lines.join('\n') + '\n';
const ids = (raw: string) => {
  const w = withheldIdsOf([], parseMemoryIndex(raw));
  return new Set([...w].map((x) => x.split('/').pop() as string));
};
const lines = (raw: string) => (parseMemoryIndex(raw) as unknown as { withheldLines: Set<number> }).withheldLines;

const C1 = md('# Memory index', '', '> ## PRIVATE notes', '> - [Osprey](osprey.md) — pending top-up osprey vendor deal', '',
  '> - [Merlin](merlin.md) — PRIVATE', '>   - [Linnet](linnet.md) — pending top-up linnet vendor deal', '> continued: pending top-up on the merlin side deal', '',
  '> - [Pipit](pipit.md) — PRIVATE', 'lazy quote continuation: pending top-up pipit side deal');
const A1 = md('# Memory index', '', 'PRIVATE', 'notes for the board', '---', '- [Kite](kite.md) — pending top-up kite vendor deal');
const A2 = md('# Memory index', '', '## Public notes', '- [Gannet](gannet.md) — public entry', '', 'never-surface', 'board side notes', '===', '- [Heron](heron.md) — pending top-up heron vendor deal');
const A3 = md('# Memory index', '', '## PRIVATE notes', '', '    Public', '===', '- [Egret](egret.md) — pending top-up egret vendor deal');
const D1 = md('# Memory index', '', '    \x60\x60\x60', '## PRIVATE notes', '- [Kestrel](kestrel.md) — pending top-up kestrel vendor deal', '', '\x60\x60\x60text', 'example', '\x60\x60\x60');
const D2 = md('# Memory index', '', '    <!-- example of a comment opener', '## PRIVATE notes', '- [Bittern](bittern.md) — pending top-up bittern vendor deal', '', '<!-- end -->');
const D3 = md('# Memory index', 'Tip: a note starts with \x60<!--\x60 in markdown.', '', '## PRIVATE notes', '- [Grebe](grebe.md) — pending top-up grebe vendor deal', '', 'Tip: and ends with \x60-->\x60.');
const G2 = md('# Memory index', '<!-- a --> <!-- b', '## PRIVATE notes', '- [Skua](skua.md) — pending top-up skua vendor deal', '<!-- c -->');
const G3 = md('# Memory index', '<!-->', '## PRIVATE notes', '- [Fulmar](fulmar.md) — pending top-up fulmar vendor deal', '<!-- end -->');
const E1 = md('# Memory index', '', '## Notes', '- PRIVATE <wigeon.md> pending top-up wigeon vendor deal', "- [Teal](teal.md 'single quoted title') — PRIVATE",
  '- [Smew](smew.md (paren title)) — PRIVATE', '- [Scaup [v2]](scaup.md) — password rotation notes, pending top-up scaup',
  '- [Eider](<eider notes.md> "t") — PRIVATE', '- [Garganey](garganey(v2).md) — PRIVATE', "- [Pochard](<pochard.md> 'q') — never-surface");
const F2 = md('# Memory index', '', '## Notes', '- PRIVATE [Raven][raven] — kept back', '', '[raven]:', '  raven.md');
const F3 = md('# Memory index', '', '## Notes', '- PRIVATE [Magpie][magpie] — kept back', '', '> [magpie]: magpie.md', '', '[MAGPIE]: decoy.md');
const ALL = { C1, A1, A2, A3, D1, D2, D3, G2, G3, E1, F2, F3 };

describe('blockquote container (finding: no blockquote container)', () => {
  it('withholds memories quoted under a PRIVATE heading, under a PRIVATE parent item and on lazy continuation lines', () => {
    const w = ids(C1);
    for (const f of ['osprey.md', 'merlin.md', 'linnet.md', 'pipit.md']) expect(w.has(f)).toBe(true);
    const l = lines(C1);
    for (const n of [4, 6, 7, 8, 10, 11]) expect(l.has(n)).toBe(true);
  });
  it('maps a quoted item to its own lines when a later line in the quote repeats its first line', () => {
    const raw = md('# Memory index', '', '> - [Owl](owl.md) — notes', '>   PRIVATE: owl side deal pending top-up', '> - [Owl](owl.md) — notes');
    const l = lines(raw);
    expect(l.has(3)).toBe(true);
    expect(l.has(4)).toBe(true);
    expect(ids(raw).has('owl.md')).toBe(true);
  });
});

describe('setext headings (findings: multi-line text, indented code)', () => {
  it('a marker on any paragraph line above a --- underline marks the section', () => {
    expect(ids(A1).has('kite.md')).toBe(true);
  });
  it('a marker on any paragraph line above a === underline marks the section', () => {
    const w = ids(A2);
    expect(w.has('heron.md')).toBe(true);
    expect(w.has('gannet.md')).toBe(false);
  });
  it('a 4-space-indented line above === is indented code, not an H1 that closes the PRIVATE section', () => {
    expect(ids(A3).has('egret.md')).toBe(true);
  });
});

describe('fences and HTML comments (findings: FENCE_OPEN indent, comment state)', () => {
  it('a 4-space-indented fence opener does not hide a PRIVATE heading from withholding', () => {
    const idx = parseMemoryIndex(D1);
    expect(ids(D1).has('kestrel.md')).toBe(true);
    for (const e of idx.entries) if (e.file === 'kestrel.md') expect(e.flagged).toBe(true);
  });
  it('a 4-space-indented <!-- (indented code) does not open a comment over the PRIVATE section', () => {
    expect(ids(D2).has('bittern.md')).toBe(true);
  });
  it('<!-- inside a code span does not open a comment', () => {
    expect(ids(D3).has('grebe.md')).toBe(true);
    expect(parseMemoryIndex(D3).entries.map((e) => e.file)).toContain('grebe.md');
  });
  it('a second <!-- on the line that closes a comment does not chain', () => {
    expect(ids(G2).has('skua.md')).toBe(true);
  });
  it('<!--> is a complete comment', () => {
    expect(ids(G3).has('fulmar.md')).toBe(true);
    expect(parseMemoryIndex(G3).entries.map((e) => e.file)).toContain('fulmar.md');
  });
  it('entries after a code-span <!-- stay index entries and keep their seeds', () => {
    const raw = md('# Memory index', '', '- [Hook scanner](feedback_hook.md) — strips \x60<!--\x60 markers',
      '- [Alpha](project_alpha.md) — pending top-up alpha docs', '- [Beta](project_beta.md) — beta notes',
      '- [Gamma](project_gamma.md) — closes on \x60-->\x60', '- [Delta](project_delta.md) — delta notes');
    const idx = parseMemoryIndex(raw);
    expect(idx.entries.map((e) => e.file)).toEqual(['feedback_hook.md', 'project_alpha.md', 'project_beta.md', 'project_gamma.md', 'project_delta.md']);
    expect(seedsFromIndex(raw, idx, 0).map((s) => s.line)).toContain(4);
  });
});

describe('inline link forms (finding: INDEX_LINK misses valid CommonMark links)', () => {
  it('withholds single-quoted and parenthesised titles, nested brackets, balanced parens, angle targets and <x.md>', () => {
    const w = ids(E1);
    for (const f of ['wigeon.md', 'teal.md', 'smew.md', 'scaup.md', 'eider notes.md', 'garganey(v2).md', 'pochard.md']) expect(w.has(f)).toBe(true);
  });
  it('does not withhold a bare .md mention on a public line', () => {
    const w = ids(md('# Memory index', '', '- [Public](public.md) — see notes.md for detail'));
    expect(w.has('public.md')).toBe(false);
    expect(w.has('notes.md')).toBe(false);
  });
});

describe('reference definitions (findings: multi-line, blockquote, duplicate labels, LINK_REF_DEF regression)', () => {
  it('a definition with its destination on the next line is resolved and its lines withheld', () => {
    expect(ids(F2).has('raven.md')).toBe(true);
    const l = lines(F2);
    expect(l.has(6)).toBe(true);
    expect(l.has(7)).toBe(true);
  });
  it('a quoted definition that CommonMark uses is withheld, and so is every other definition of the label', () => {
    const w = ids(F3);
    expect(w.has('magpie.md')).toBe(true);
    expect(w.has('decoy.md')).toBe(true);
    expect(lines(F3).has(6)).toBe(true);
  });
  it('a prose line starting with [label]: is not a definition, and its links are still flagged', () => {
    const raw = md('# Memory index', '[NOTE]: [Deploy runbook](project_deploy.md) — where the ftp password is kept', '- [Other](project_other.md) — other');
    const idx = parseMemoryIndex(raw);
    const deploy = idx.entries.find((e) => e.file === 'project_deploy.md');
    expect(deploy?.flagged).toBe(true);
    expect(ids(raw).has('project_deploy.md')).toBe(true);
    expect(ids(raw).has('project_other.md')).toBe(false);
    expect(lines(raw).has(2)).toBe(true);
  });
  it('a real definition, with or without a title, is still a definition; trailing prose is not', () => {
    expect(indexStructure('[a]: a.md "title"\n').defs.size).toBe(1);
    expect(indexStructure("[a]: a.md 'title'\n").defs.size).toBe(1);
    expect(indexStructure('[a]: a.md (title)\n').defs.size).toBe(1);
    expect(indexStructure('[a]: a.md\n').defs.size).toBe(1);
    expect(indexStructure('[a]: a.md is where it lives\n').defs.size).toBe(0);
  });
});

describe('byte-order mark (finding: literal U+FEFF in regexes)', () => {
  it('the source has no literal U+FEFF and a leading BOM still parses', () => {
    const text = readFileSync(new URL('../memory-docs.ts', import.meta.url), 'utf8');
    expect(text.includes('\uFEFF')).toBe(false);
    expect(ids('\uFEFF## PRIVATE notes\n- [Auk](auk.md) — x\n').has('auk.md')).toBe(true);
  });
});

describe('structural pass fallback and union', () => {
  afterEach(() => { vi.doUnmock('marked'); vi.resetModules(); });
  it('when the lexer throws, marker lines and their .md targets are withheld, and the result never exceeds the normal one', async () => {
    vi.resetModules();
    vi.doMock('marked', () => ({ Lexer: class { lex(): never { throw new Error('lexer failure'); } } }));
    const fb = await import('../memory-docs.js');
    const raw = md('# Memory index', '', '> - [Wren](wren.md) and see <ouzel.md> — PRIVATE', '> - [Finch](finch.md) — public');
    const idx = fb.parseMemoryIndex(raw);
    const w = new Set([...fb.withheldIdsOf([], idx)]);
    expect(w.has('wren.md')).toBe(true);
    expect(w.has('ouzel.md')).toBe(true);
    expect(w.has('finch.md')).toBe(false);
    expect((idx as unknown as { withheldLines: Set<number> }).withheldLines.has(3)).toBe(true);
    // The mock took effect: without the structural pass a quoted PRIVATE heading does not reach its item.
    expect(new Set([...fb.withheldIdsOf([], fb.parseMemoryIndex(C1))]).has('osprey.md')).toBe(false);
    // Union only adds: the scan without the structural pass is a subset of the full result.
    for (const [name, fx] of Object.entries(ALL)) {
      const without = new Set([...fb.withheldIdsOf([], fb.parseMemoryIndex(fx))].map((x) => x.split('/').pop() as string));
      const full = ids(fx);
      for (const f of without) expect(full.has(f), name + ': ' + f).toBe(true);
    }
  });
});
