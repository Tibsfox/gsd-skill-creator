/**
 * Render fixes, round 5: a withheld name soft-wrapped across lines, link
 * targets that hide a script scheme behind control characters, the folded
 * assessment's links on report.html, and the "Where to go next" punctuation.
 * Expected values come from the stated rules, not from current output.
 */
import { describe, it, expect } from 'vitest';
import { posix } from 'node:path';
import { renderDreamWiki, renderMarkdown, whereNext, safeHref, rebaseNoteHref, endSentence } from '../wiki.js';
import { filterWithheldLines } from '../privacy.js';
import type { DreamSessionRecord, MemoryNote } from '../types.js';
import type { IdeaEntry } from '../ideation.js';

const T = Date.parse('2026-12-09T10:00:00Z');
const NAME = 'Bluebird Rollout Plan';
const WITHHELD = new Set(['project_bluebird.md']);

function mem(id: string): MemoryNote {
  return { id, name: id.replace(/\.md$/, ''), description: 'about ' + id, type: 'feedback', modifiedMs: T - 86_400_000, withheld: false, indexed: true, findingIds: [], links: [] };
}
function idea(id: string, title: string, over: Partial<IdeaEntry> = {}): IdeaEntry {
  return { id, title, kinds: ['open-question'], seeds: [], support: 1, freshness: 1, ageDays: 1, momentum: 0, builtOverlap: 0, status: 'open', firstSeen: 'dream-1', timesSeen: 1, ...over };
}
function record(ideas: IdeaEntry[] = []): DreamSessionRecord {
  return {
    schema: 1, dreamId: 'dream-1', now: T, lastDreamTs: 0, full: true, sourceLabel: 'memory', gate: { fire: false, reason: '' },
    counts: { docs: 1, withheld: 0, signals: 0, sessionsSinceLast: 0 }, phases: [], memories: [mem('feedback_a.md')], deviations: [], ideas,
  } as DreamSessionRecord;
}
/** Page text with tags removed and whitespace collapsed, as a reader or a search index sees it. */
const flat = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

describe('withheld name soft-wrapped across lines', () => {
  it('drops the whole paragraph when the joined text names a withheld memory', () => {
    const md = '# Assessment\n\nThe Bluebird Rollout\nPlan is split here.\n\nAn unrelated paragraph\nthat stays.\n';
    const f = filterWithheldLines(md, WITHHELD, [NAME]);
    expect(flat(f.markdown)).not.toContain('Bluebird');
    expect(f.markdown).toContain('An unrelated paragraph\nthat stays.');
    expect(f.withheld).toBe(2);
    expect(f.markdown).toContain('2 lines withheld');
  });
  it('judges a list item together with its continuation lines', () => {
    const f = filterWithheldLines('- first point about Bluebird\n  Rollout Plan timing\n- second point\n', WITHHELD, [NAME]);
    expect(f.markdown).not.toContain('Bluebird');
    expect(f.markdown).not.toContain('Rollout');
    expect(f.markdown).toContain('- second point');
  });
  it('re-checks a paragraph whose lines meet once a withheld line between them is dropped', () => {
    const f = filterWithheldLines('The Bluebird Rollout\nsee project_bluebird.md\nPlan here.\n', WITHHELD, [NAME]);
    expect(flat(f.markdown)).not.toMatch(/Bluebird Rollout Plan/i);
  });
  it('no rendered page shows the wrapped name (report, notes, studio, search)', () => {
    const md = '# Assessment\n\nThe Bluebird Rollout\nPlan is split here.\n';
    const ws = Object.assign(new Set(WITHHELD), { names: [NAME] });
    const files = renderDreamWiki([record()], { withheldIds: ws, notes: [{ slug: 'assessment', markdown: md }], creative: [{ slug: 'w', markdown: md }] });
    for (const [p, t] of files) expect(flat(t), p).not.toMatch(/Bluebird Rollout Plan/i);
  });
});

describe('link targets', () => {
  it('renders a target with a leading C0 control character as plain text', () => {
    const html = renderMarkdown('[x](\u0001javascript:document.title=1) and [d](\u001fdata:text/html,hi)');
    expect(html).not.toContain('href');
    expect(html).toContain('x');
  });
  it('refuses script schemes in any case and allows only relative, #fragment, http(s) and mailto', () => {
    for (const u of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'vbscript:x', 'data:text/html,hi', '\tjavascript:x', 'java\u0000script:x', 'file:///etc/x', 'ftp://h/x', '//evil.example/x'])
      expect(safeHref(u), JSON.stringify(u)).toBe(false);
    for (const u of ['notes/a.html', '../index.html', '#top', 'http://example.com', 'https://example.com/a?b=1', 'mailto:a@example.com', 'a.html#x'])
      expect(safeHref(u), u).toBe(true);
    expect(renderMarkdown('[v](VBScript:x)')).not.toContain('href');
    expect(renderMarkdown('[ok](https://example.com)')).toContain('href="https://example.com"');
  });
});

describe('folded assessment links on report.html', () => {
  it('re-expresses note-relative hrefs relative to the wiki root', () => {
    const slugs = new Set(['assessment', 'experiment-x']);
    expect(rebaseNoteHref('experiment-x.md', slugs)).toBe('notes/experiment-x.html');
    expect(rebaseNoteHref('experiment-x.md#why', slugs)).toBe('notes/experiment-x.html#why');
    expect(rebaseNoteHref('../index.html', slugs)).toBe('index.html');
    expect(rebaseNoteHref('../../../src/dream/wiki.ts', slugs)).toBe('../../src/dream/wiki.ts');
    expect(rebaseNoteHref('#local', slugs)).toBe('#local');
    expect(rebaseNoteHref('https://example.com', slugs)).toBe('https://example.com');
  });
  it('every assessment link on report.html resolves, and repo links land in the repo (fake root)', () => {
    const assessment = '# A\n\nSee [x](experiment-x.md), [home](../index.html) and [code](../../../src/dream/wiki.ts).\n';
    const files = renderDreamWiki([record()], { notes: [{ slug: 'assessment', markdown: assessment }, { slug: 'experiment-x', markdown: '# X\n\nBody.\n' }] });
    const root = '/repo', wiki = '/repo/.planning/dream-wiki';
    const repoFiles = new Set(['/repo/src/dream/wiki.ts']);
    const check = (page: string, html: string) => {
      const dead: string[] = [];
      for (const m of html.matchAll(/href="([^"#]+)(?:#[^"]*)?"/g)) {
        if (/^(https?:|mailto:)/.test(m[1])) continue;
        const abs = posix.resolve(posix.dirname(posix.join(wiki, page)), m[1]);
        const ok = abs.startsWith(wiki + '/') ? files.has(abs.slice(wiki.length + 1)) : abs.startsWith(root + '/') && repoFiles.has(abs);
        if (!ok) dead.push(page + ' -> ' + m[1]);
      }
      return dead;
    };
    const report = files.get('report.html')!;
    const folded = report.slice(report.indexOf('id="assessment"'), report.indexOf('id="top-ideas"'));
    expect(folded).toContain('href="notes/experiment-x.html"');
    expect(folded).toContain('href="../../src/dream/wiki.ts"');
    expect(check('report.html', folded)).toEqual([]);
    expect(check('notes/assessment.html', files.get('notes/assessment.html')!)).toEqual([]);
  });
});

describe('Where to go next punctuation', () => {
  it('ends each move with exactly one full stop', () => {
    const ideas = [idea('i1', 'Write the College concept; 2 concepts already refer to it.', { kinds: ['followup'], builtOverlap: 0.7 }),
      idea('i2', 'Close the loop.', { kinds: ['followup'], builtOverlap: 0.7 })];
    const moves = whereNext([record(ideas)]);
    expect(moves.length).toBeGreaterThan(0);
    for (const m of moves) {
      const text = flat(m).trim();
      expect(text, text).not.toMatch(/\.\s*\./);
      expect(text, text).not.toMatch(/\.;/);
      expect(text, text).toMatch(/[.!?]$/);
    }
  });
  it('endSentence adds a stop only when the text lacks one', () => {
    expect(endSentence('<a>done.</a>')).toBe('<a>done.</a>');
    expect(endSentence('<a>why?</a>')).toBe('<a>why?</a>');
    expect(endSentence('<a>go</a>')).toBe('<a>go</a>.');
  });
});
