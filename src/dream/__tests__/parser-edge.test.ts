/**
 * MEMORY.md parser edge cases (review round 5). Expected values come from the
 * stated design rules, not from the parser's output:
 * 1. a list item nested under a withheld item inherits the withholding, down to
 *    every deeper item until indentation returns to the parent's level;
 * 2. an unindented non-blank line directly after a list item (not a list item,
 *    heading or fence) is a lazy continuation of that item;
 * 3. fences follow CommonMark (close only on the same character with at least
 *    the opening length); seeds and visible lines skip fenced lines;
 * 4. headings and links in HTML comments do not shape sections, and comment
 *    lines are never seeds;
 * 5. reference links ([t][ref], [ref]) resolve through [ref]: file.md
 *    definitions, and a definition line for a withheld file is withheld;
 * 6. a table whose header row carries an explicit marker withholds every row;
 * 7. Unicode dashes read as - before markers and withheld patterns are matched;
 * 8. a heading in the withheld class only withholds its section without making
 *    entries explicit, and an H1 marks only with an explicit marker.
 */
import { describe, it, expect } from 'vitest';
import { indexItemLines, indexItemTree, isWithheldText, parseMemoryIndex, withheldIdsOf } from '../memory-docs.js';
import { visibleIndexLines } from '../index-drift.js';
import { seedsFromIndex } from '../ideation.js';
import type { MemoryDoc } from '../types.js';

const doc = (id: string, over: Partial<MemoryDoc> = {}): MemoryDoc => ({
  id, name: id.replace(/\.md$/, ''), description: '', type: 'project', modifiedMs: 0, body: 'plain', links: [], withheld: false, missingFields: [], ...over,
});
const md = (...l: string[]) => l.join('\n');
const filesIn = (raw: string) => [...new Set([...raw.matchAll(/([a-z0-9-]+\.md)/g)].map((m) => m[1]))];

/** Every view the dream engine takes of one index: withheld ids, visible lines, seeds. */
function views(raw: string, docs?: MemoryDoc[]) {
  const idx = parseMemoryIndex(raw);
  const ds = docs ?? filesIn(raw).map((f) => doc(f));
  const w = withheldIdsOf(ds, idx);
  const vis = visibleIndexLines(idx, raw, ds, w);
  const seeds = seedsFromIndex(raw, idx, 0, w);
  return {
    idx,
    ids: [...w].sort(),
    explicitNames: [...w.explicitNames].sort(),
    visible: vis.lines.map((l) => l.line),
    seeds: seeds.map((s) => s.line),
    flags: idx.entries.map((e) => [e.file, e.flagged, (e as { explicit?: boolean }).explicit === true]),
  };
}

describe('rule 1: nested items inherit a withheld parent', () => {
  const RAW = md(
    '# Memory index',
    '',
    '- [Bluebird codename](bluebird.md) — PRIVATE',
    '  - [Rollout plan](rollout-plan.md) — pending top-up for the vendor contract',
    '    - follow-up still pending on the rollout vendor contract',
    '- [Public tool](public-tool.md) — pending docs refresh for the public tool',
  );
  it('withholds the nested entry and a link-less deeper item, explicitly', () => {
    const v = views(RAW);
    expect(v.ids).toEqual(['bluebird.md', 'rollout-plan.md']);
    expect(v.flags).toEqual([['bluebird.md', true, true], ['rollout-plan.md', true, true], ['public-tool.md', false, false]]);
    expect(v.explicitNames).toEqual(['bluebird', 'rollout-plan']);
  });
  it('hides nested lines from visible lines and seeds; the next top-level item stays', () => {
    const v = views(RAW);
    expect(v.visible).toEqual([1, 6]);
    expect(v.seeds).toEqual([6]);
  });
  it('keeps nested items as their own groups and adds them to the parent in the tree', () => {
    expect(indexItemLines(RAW).get(3)).toEqual([3]);
    expect(indexItemTree(RAW).get(3)).toEqual([3, 4, 5]);
    expect(indexItemTree(RAW).get(4)).toEqual([4, 5]);
    expect(indexItemTree(RAW).get(6)).toEqual([6]);
  });
  it('a visible parent seed records its own files, not a withheld child file', () => {
    const raw = md('- [Parent](parent.md) — pending top-up plain notes', '  - [Child](child.md) — PRIVATE');
    const idx = parseMemoryIndex(raw);
    const seeds = seedsFromIndex(raw, idx, 0, withheldIdsOf([doc('parent.md'), doc('child.md')], idx));
    expect(seeds.map((s) => [s.line, s.files])).toEqual([[1, ['parent.md']]]);
  });
  it('a marker on a nested child does not withhold its parent', () => {
    const v = views(md('- [Parent](parent.md) — pending top-up plain notes', '  - [Child](child.md) — PRIVATE'));
    expect(v.flags).toEqual([['parent.md', false, false], ['child.md', true, true]]);
    expect(v.visible).toEqual([1]);
  });
  it('a parent withheld by its memory file (not the index line) withholds its nested items', () => {
    const raw = md('- [Parent](parent.md) — plain notes', '  - [Child](child.md) — pending top-up for the contract', '- [Other](other.md) — pending top-up other work item');
    const v = views(raw, [doc('parent.md', { withheld: true }), doc('child.md'), doc('other.md')]);
    expect(v.ids).toEqual(['child.md', 'parent.md']);
    expect(v.visible).toEqual([3]);
    expect(v.seeds).toEqual([3]);
  });
});

describe('rule 2: lazy continuation lines', () => {
  const RAW = md(
    '# Memory index',
    '',
    '- [Tern](tern.md) — PRIVATE codename, continues on next line',
    'pending top-up for the tern partner arrangement (lazy continuation)',
    '- [Public](public.md) — pending public refresh work item',
  );
  it('joins an unindented line directly after an item to that item', () => {
    expect(indexItemLines(RAW).get(3)).toEqual([3, 4]);
    const v = views(RAW);
    expect([...((v.idx as unknown as { withheldLines: Set<number> }).withheldLines)].sort()).toEqual([3, 4]);
    expect(v.visible).toEqual([1, 5]);
    expect(v.seeds).toEqual([5]);
  });
  it('a definition-shaped line directly after a withheld item is a lazy continuation', () => {
    const v = views(md('- [Tern](tern.md) — PRIVATE codename', '[tern]: pending top-up for the tern partner arrangement', '- [Public](public.md) — pending public refresh work item'));
    expect(v.visible).toEqual([3]);
    expect(v.seeds).toEqual([3]);
  });
  it('a line after a blank line or a thematic break is not a lazy continuation', () => {
    const items = indexItemLines(md('- a', '', 'b', '- c', '---'));
    expect(items.get(3)).toEqual([3]);
    expect(items.get(5)).toEqual([5]);
  });
});

describe('rule 3: CommonMark fences', () => {
  it('a longer backtick fence is not closed by a shorter one', () => {
    const raw = md('# Memory index', '', '\x60\x60\x60\x60', 'example:', '\x60\x60\x60', 'not a close', '\x60\x60\x60\x60', '',
      '## PRIVATE notes', '- [Falcon](falcon.md) — pending top-up for the falcon partner deal', '', '## Public', '- [Public](public.md) — pending public refresh work item');
    const v = views(raw);
    expect(v.ids).toEqual(['falcon.md']);
    expect(v.visible).toEqual([1, 12, 13]);
    expect(v.seeds).toEqual([13]);
  });
  it('a tilde line does not close a backtick fence', () => {
    const raw = md('# Memory index', '', '\x60\x60\x60', '~~~', '\x60\x60\x60', '', '## PRIVATE notes', '- [Falcon](falcon.md) — pending top-up for the falcon partner deal');
    const v = views(raw);
    expect(v.ids).toEqual(['falcon.md']);
    expect(v.visible).toEqual([1]);
    expect(v.seeds).toEqual([]);
  });
  it('fenced lines are never seeds or visible lines', () => {
    const raw = md('\x60\x60\x60', '- [Code](code.md) — pending top-up for the code sample', '\x60\x60\x60', '- [Open](open.md) — pending top-up for the open work');
    const v = views(raw);
    expect(v.visible).toEqual([4]);
    expect(v.seeds).toEqual([4]);
  });
  it('a heading in a fence that never closes can open a marked section but not close one', () => {
    const opens = views(md('\x60\x60\x60', '## PRIVATE notes', '- [Hidden](hidden.md) — pending top-up hidden'));
    expect(opens.ids).toEqual(['hidden.md']);
    const closes = views(md('## PRIVATE notes', '\x60\x60\x60', '## Public', '- [Hidden](hidden.md) — pending top-up hidden'));
    expect(closes.ids).toEqual(['hidden.md']);
  });
});

describe('rule 4: HTML comments', () => {
  const RAW = md(
    '# Memory index',
    '',
    '## PRIVATE notes',
    '- [Plover](plover.md) — first entry',
    '<!--',
    '## scratch',
    '-->',
    '- [Vendor terms](vendor-terms.md) — pending top-up for the vendor contract',
    '',
    '## Public',
    '- [Public](public.md) — pending public refresh work item',
  );
  it('a heading inside a comment does not close a marked section', () => {
    const v = views(RAW);
    expect(v.ids).toEqual(['plover.md', 'vendor-terms.md']);
    expect(v.visible).toEqual([1, 10, 11]);
    expect(v.seeds).toEqual([11]);
  });
  it('a comment line is never a seed or a visible line, and its unmarked link is not an entry', () => {
    const v = views(md('<!-- [Draft](draft.md) pending top-up for the draft notes -->', '- [Open](open.md) — pending top-up for the open work'));
    expect(v.flags).toEqual([['open.md', false, false]]);
    expect(v.ids).toEqual([]);
    expect(v.seeds).toEqual([2]);
    expect(v.visible).toEqual([2]);
  });
  it('a link in a comment whose own segment is in a withheld class withholds its file', () => {
    const v = views(md('<!-- [Rotation](rotation.md) the api key lives here -->', '- [Open](open.md) — pending top-up for the open work'));
    expect(v.ids).toEqual(['rotation.md']);
    expect(v.explicitNames).toEqual([]);
  });
  it('a comment that never closes does not swallow a later marked section', () => {
    const raw = md('Notes <!-- stray opener', '', '## PRIVATE notes', '- [Kite](kite.md) — pending top-up for the kite deal', '- [Hawk](hawk.md) — pending top-up for the hawk deal');
    const v = views(raw);
    expect(v.ids).toEqual(['hawk.md', 'kite.md']);
    // From the unclosed opener on, nothing is read as a visible line or a seed.
    expect(v.visible).toEqual([]);
    expect(v.seeds).toEqual([]);
  });
});

describe('rule 5: reference links', () => {
  const RAW = md(
    '# Memory index',
    '',
    '- PRIVATE [Wren codename][wren] — pending top-up for wren',
    '- [Wren notes][wn] pending followup on the wren partner, never surface',
    '- [Open] — pending top-up on the open work item',
    '',
    '[wren]: wren.md',
    '[wn]: wren-notes.md',
    '[open]: open.md',
  );
  it('resolves full and shortcut reference links into entries', () => {
    expect(views(RAW).flags).toEqual([['wren.md', true, true], ['wren-notes.md', true, true], ['open.md', false, false]]);
  });
  it('withholds the referenced files and their definition lines', () => {
    const v = views(RAW);
    expect(v.ids).toEqual(['wren-notes.md', 'wren.md']);
    expect(v.visible).toEqual([1, 5, 9]);
    expect(v.seeds).toEqual([5]);
  });
});

describe('rule 6: tables with a marked header', () => {
  const RAW = md(
    '| Memory | Visibility | Note |',
    '|---|---|---|',
    '| [Swift](swift.md) | PRIVATE | pending top-up on swift deal |',
    '| [Public](public.md) | public | pending public refresh work item |',
    '',
    '| PRIVATE memories | Note |',
    '|---|---|',
    '| [Martin](martin.md) | pending top-up on the martin partner deal |',
  );
  it('withholds every row under the marked header, explicitly', () => {
    const v = views(RAW);
    expect(v.flags).toEqual([['swift.md', true, true], ['public.md', false, false], ['martin.md', true, true]]);
    expect(v.visible).toEqual([1, 2, 4]);
    expect(v.seeds).toEqual([4]);
  });
});

describe('rule 7: Unicode dashes in markers', () => {
  it('reads an en dash, a non-breaking hyphen and a minus as a hyphen', () => {
    const raw = md('- [Gull](gull.md) — never–surface, pending top-up gull', '- [Tit](tit.md) — never‑publish, pending top-up tit', '- [Auk](auk.md) — never−surface pending top-up auk');
    const v = views(raw);
    expect(v.flags).toEqual([['gull.md', true, true], ['tit.md', true, true], ['auk.md', true, true]]);
    expect(v.visible).toEqual([]);
    expect(v.seeds).toEqual([]);
  });
  it('isWithheldText matches a class spelled with a Unicode dash', () => {
    expect(isWithheldText('api–key rotation')).toBe(true);
    expect(isWithheldText('plain — notes')).toBe(false);
  });
});

describe('rule 8: class-only headings and H1', () => {
  const RAW = md(
    '# My private memory index',
    '',
    '## Release pipeline',
    '- [Ship gotchas](ship.md) — pending top-up for the release checklist',
    '',
    'Notes about secret-free config handling',
    '---',
    '- [Config](config.md) — pending followup on config loader',
    '',
    '## Tools',
    '- [Toolset](tools.md) — pending followup on tools suite',
  );
  it('an H1 in the withheld class does not withhold the file', () => {
    const v = views(RAW);
    expect(v.flags.filter((f) => f[0] !== 'config.md')).toEqual([['ship.md', false, false], ['tools.md', false, false]]);
    expect(v.seeds).toEqual([4, 11]);
  });
  it('a class-only setext heading withholds its section without making entries explicit', () => {
    const v = views(RAW);
    expect(v.flags.find((f) => f[0] === 'config.md')).toEqual(['config.md', true, false]);
    expect(v.ids).toEqual(['config.md']);
    expect(v.explicitNames).toEqual([]);
  });
  it('an H1 with an explicit marker still withholds the file', () => {
    const v = views(md('# PRIVATE index', '- [A](a.md) — plain', '## Sub', '- [B](b.md) — plain'));
    expect(v.flags).toEqual([['a.md', true, true], ['b.md', true, true]]);
  });
});
