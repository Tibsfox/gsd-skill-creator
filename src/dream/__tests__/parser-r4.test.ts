/**
 * Parser rules from review round 4 (memory index and idea seeds). Expected
 * values come from the stated rules: a wrapped continuation line belongs to
 * its list item, marked headings (any withheld class, ATX or setext) withhold
 * their section, a list of links shares a trailing hook across every list
 * separator, link targets are percent-decoded, and seedsFromIndex blocks
 * withheld lines, base-name matches and records files.
 */
import { describe, it, expect } from 'vitest';
import { indexItemLines, parseMemoryIndex, withheldIdsOf } from '../memory-docs.js';
import { seedsFromIndex } from '../ideation.js';
import type { MemoryDoc } from '../types.js';

const doc = (id: string, over: Partial<MemoryDoc> = {}): MemoryDoc => ({
  id, name: id.replace(/\.md$/, ''), description: '', type: 'project', modifiedMs: 0, body: 'plain', links: [], withheld: false, missingFields: [], ...over,
});
const flags = (raw: string) => parseMemoryIndex(raw).entries.map((e) => [e.file, e.flagged]);
const wl = (raw: string) => [...((parseMemoryIndex(raw) as unknown as { withheldLines: Set<number> }).withheldLines)].sort((x, y) => x - y);

describe('wrapped index entries', () => {
  const RAW = [
    '# Index',
    '- [Multi hook](project_mhook.md) — rotation runbook for the jacana stack,',
    '  the jacana password lives here; see the notes',
    '- [Vis](project_vis.md) — plain notes',
  ].join('\n');
  it('groups an indented continuation line with its list item', () => {
    const items = indexItemLines(RAW);
    expect(items.get(2)).toEqual([2, 3]);
    expect(items.get(3)).toEqual([2, 3]);
    expect(items.get(4)).toEqual([4]);
    expect(items.get(1)).toEqual([1]);
  });
  it('flags an entry whose withholding word is only on the wrapped line', () => {
    expect(flags(RAW)).toEqual([['project_mhook.md', true], ['project_vis.md', false]]);
  });
  it('records every physical line of the flagged item as withheld', () => {
    expect(wl(RAW)).toEqual([2, 3]);
    const ws = withheldIdsOf([doc('project_mhook.md'), doc('project_vis.md')], parseMemoryIndex(RAW));
    expect([...ws]).toEqual(['project_mhook.md']);
    expect([...ws.indexLines].sort()).toEqual([2, 3]);
  });
  it('withholds the wrapped lines of an entry whose file is withheld (frontmatter or body)', () => {
    const raw = '- [Wrap](project_wrap.md) — ibis dashboard notes,\n  more on the ibis dashboard (tag on 1b1500aa v9.2.1)\n- [Vis](project_vis.md) — plain';
    const ws = withheldIdsOf([doc('project_wrap.md', { withheld: true }), doc('project_vis.md')], parseMemoryIndex(raw));
    expect([...ws.indexLines].sort()).toEqual([1, 2]);
  });
  it('a new list item or heading ends the continuation', () => {
    const items = indexItemLines('- a\n  b\n  - c\n## H\n  d');
    expect(items.get(1)).toEqual([1, 2]);
    expect(items.get(3)).toEqual([3]);
    expect(items.get(5)).toEqual([5]);
  });
});

describe('marked headings', () => {
  it('a heading whose text is in a withheld class marks its section (## Private notes)', () => {
    const raw = '## Private notes\n- [Cap heading](feedback_capheading.md) — cabbed09 v9.0.9 src/zzcapidx/missing.ts\n## Open\n- [O](o.md) plain';
    expect(flags(raw)).toEqual([['feedback_capheading.md', true], ['o.md', false]]);
    expect(wl(raw)).toEqual([2]);
  });
  it('recognises a setext heading underlined with ===', () => {
    const raw = 'PRIVATE\n=======\n- [Setext entry](project_setext.md) — puffinzz pending todo 3f0ff1cc\n\nOpen\n====\n- [O](o.md) plain';
    expect(flags(raw)).toEqual([['project_setext.md', true], ['o.md', false]]);
    // Line 3 is the entry; blank lines inside a marked section are recorded too (existing rule).
    expect(wl(raw)).toContain(3);
    expect(wl(raw)).not.toContain(7);
  });
  it('recognises a setext heading underlined with ---', () => {
    const raw = '# Top\nCredentials\n---\n- [K](k.md) plain\n# Next\n- [N](n.md) plain';
    expect(flags(raw)).toEqual([['k.md', true], ['n.md', false]]);
  });
});

describe('marked section extent', () => {
  it('a ## heading under a marked === setext heading stays inside the section', () => {
    expect(flags('PRIVATE\n=======\n## Sub\n- [A](a.md) plain\n# Next\n- [B](b.md) plain')).toEqual([['a.md', true], ['b.md', false]]);
  });
  it('an unmarked --- underline (possibly a thematic break) does not close a marked section', () => {
    expect(flags('## Private — never surface\n- [X](x.md) a\nsome text\n---\n- [Y](y.md) b\n## Open\n- [Z](z.md) c')).toEqual([['x.md', true], ['y.md', true], ['z.md', false]]);
  });
});

describe('a list of links shares its trailing hook across every separator', () => {
  for (const sep of [' and ', ' or ', ' · ', ' / ', ' — ', ', ', ' & ', ' | ']) {
    it('separator ' + JSON.stringify(sep), () => {
      expect(flags('- [Alpha](alpha_one.md)' + sep + '[Beta](beta_two.md): private notes')).toEqual([['alpha_one.md', true], ['beta_two.md', true]]);
    });
  }
  it('a hook of its own is not a separator', () => {
    expect(flags('- [Alpha](alpha_one.md) public demo; [Beta](beta_two.md): private notes')).toEqual([['alpha_one.md', false], ['beta_two.md', true]]);
  });
});

describe('index link targets', () => {
  it('percent-decodes the target to the memory file name', () => {
    const idx = parseMemoryIndex('- [Z](feedback%5Fzeta.md) PRIVATE');
    expect(idx.entries.map((e) => [e.file, e.flagged])).toEqual([['feedback_zeta.md', true]]);
    expect(withheldIdsOf([], idx).has('feedback_zeta.md')).toBe(true);
  });
});

describe('seedsFromIndex withholding', () => {
  it('skips a link-less pending line under a marked heading', () => {
    const raw = '## Private — never surface\n- pending: rotate the harbour relay schedule this week soon\n## Open\n- pending: rotate the visible relay schedule this week soon';
    const seeds = seedsFromIndex(raw, parseMemoryIndex(raw), 1, new Set());
    expect(seeds.map((s) => s.line)).toEqual([4]);
  });
  it('skips a sub/ link whose base name is withheld', () => {
    const raw = '- [X](sub/quokka_x.md) pending: follow up the quokka rollout plan soon';
    expect(seedsFromIndex(raw, parseMemoryIndex(raw), 1, new Set(['quokka_x.md']))).toEqual([]);
  });
  it('a link-less line records files: []', () => {
    const raw = '- pending: follow up the visible rollout plan next week';
    const seeds = seedsFromIndex(raw, parseMemoryIndex(raw), 1, new Set());
    expect(seeds).toHaveLength(1);
    expect(seeds[0].files).toEqual([]);
  });
  it('skips the wrapped line of a flagged or file-withheld entry', () => {
    const raw = [
      '- [Multi hook](project_mhook.md) — runbook for the jacana stack,',
      '  the jacana password lives here; pending rotation next week',
      '- [Wrap](project_wrap.md) — ibis dashboard notes,',
      '  pending ibisthread follow-up on the ibiszz dashboard (tag on 1b1500aa v9.2.1)',
    ].join('\n');
    const idx = parseMemoryIndex(raw);
    const ws = withheldIdsOf([doc('project_mhook.md'), doc('project_wrap.md', { withheld: true })], idx);
    expect(seedsFromIndex(raw, idx, 1, ws)).toEqual([]);
    expect(seedsFromIndex(raw, idx, 1, new Set(['project_wrap.md']))).toEqual([]);
  });
  it('a wrapped line of a visible entry is seeded with its entry files', () => {
    const raw = '- [Vis](project_vis.md) — rotation notes for the\n  relay schedule, pending review next week by the team';
    const seeds = seedsFromIndex(raw, parseMemoryIndex(raw), 1, new Set());
    expect(seeds.map((s) => [s.line, s.files])).toEqual([[2, ['project_vis.md']]]);
  });
});
