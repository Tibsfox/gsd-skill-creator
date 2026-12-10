/**
 * UX polish of the rendered dream wiki: navigation that never dead-ends,
 * labelled numbers, a report whose proposals can be told apart, and pages
 * that lead with what to do. Built from synthetic records only.
 */
import { describe, it, expect } from 'vitest';
import { renderDreamWiki, renderMarkdown, whereNext, ABOUT_STAGES, REPORT_PROPOSALS_PER_PHASE } from '../wiki.js';
import type { DreamFinding, DreamPhase, DreamSessionRecord, MemoryNote } from '../types.js';
import type { IdeaEntry } from '../ideation.js';

const DAY = 86_400_000;
const T1 = Date.parse('2026-11-25T10:00:00Z');
const T2 = Date.parse('2026-12-09T10:00:00Z');

function mem(id: string, over: Partial<MemoryNote> = {}): MemoryNote {
  return { id, name: id.replace(/\.md$/, ''), description: 'about ' + id, type: 'feedback', modifiedMs: T1 - DAY, withheld: false, indexed: true, findingIds: [], links: [], ...over };
}

function finding(id: string, title: string, over: Partial<DreamFinding> = {}): DreamFinding {
  return { id, title, detail: 'detail of ' + id + '.', memoryIds: [], evidence: [], action: 'look', severity: 'review', ...over };
}

function phase(id: string, title: string, stage: string, findings: DreamFinding[]): DreamPhase {
  return { id, title, stage, summary: 'summary', papers: [], findings, stats: { checked: 3 } };
}

function idea(id: string, title: string, over: Partial<IdeaEntry> = {}): IdeaEntry {
  return { id, title, kinds: ['open-question'], seeds: [], support: 1, freshness: 1, ageDays: 1, momentum: 0, builtOverlap: 0, status: 'open', firstSeen: 'dream-1', timesSeen: 1, ...over };
}

function record(dreamId: string, now: number, phases: DreamPhase[], ideas: IdeaEntry[], memories: MemoryNote[]): DreamSessionRecord {
  return {
    schema: 1, dreamId, now, lastDreamTs: 0, full: true, sourceLabel: 'memory', gate: { fire: false, reason: '' },
    counts: { docs: memories.length, withheld: 0, signals: 0, sessionsSinceLast: 2 }, phases, memories, deviations: [], ideas,
  };
}

const MEMS = [mem('feedback_a.md'), mem('feedback_b.md'), mem('project_c.md', { type: 'project' })];

function drift(n: number): DreamFinding {
  return finding('index-drift/drift-' + n, 'Index line 83 names a path that does not exist', { detail: 'MEMORY.md line 83 names path/number-' + n + ', which is not in the working tree.', action: 'Update the path.' });
}

function fixture(): DreamSessionRecord[] {
  const r1 = record('dream-1', T1, [
    phase('echo', 'Echo scan', 'NREM', [finding('echo/echo-0', 'Echo family of 2: x', { memoryIds: ['feedback_a.md', 'feedback_b.md'] })]),
  ], [idea('idea-gone', 'Idea that left the board'), idea('idea-keep', 'Idea kept open')], MEMS);
  const r2 = record('dream-2', T2, [
    // Eight findings with one title: the report must tell them apart and say how many it left out.
    phase('index-drift', 'Index locator drift', 'Hypnagogia', [0, 1, 2, 3, 4, 5, 6, 7].map(drift)),
    phase('authority', 'Origin and authority audit', 'Hypnagogia', [
      finding('authority/authority-0', 'Recorded approval without kind', { memoryIds: ['feedback_a.md'], action: 'Add a label line.' }),
      finding('authority/authority-1', 'Recorded approval without kind', { memoryIds: ['feedback_b.md'], action: 'Add a label line.' }),
    ]),
    phase('echo', 'Echo scan', 'NREM', [finding('echo/echo-0', 'Echo family of 2: x', { memoryIds: ['feedback_a.md', 'feedback_b.md'] })]),
    phase('thresholds', 'Threshold sensitivity', 'NREM', [finding('thresholds/sensitivity-0', 'echoThreshold 0.35 on this store', { severity: 'info' })]),
  ], [idea('idea-keep', 'Idea kept open'), idea('idea-new', 'Brand new idea')], MEMS);
  return [r1, r2];
}

const NOTES = [{ slug: 'assessment', markdown: '# Where to go next: an older reading\n\n## What the dream saw\n\nA long hand-written note.\n' },
  { slug: 'experiment-index-drift', markdown: '# Index drift experiment\n\nBody.\n' }];
const CREATIVE = [{ slug: '05-letter', markdown: '# Letter\n\nA letter.\n' }, { slug: '09-reply', markdown: '# Reply\n\nAnswering [05](05-letter.md).\n' }];

function render(): Map<string, string> {
  return renderDreamWiki(fixture(), { notes: NOTES, creative: CREATIVE });
}

/** Resolve a relative href against the page path; null when it leaves the wiki. */
function resolve(page: string, href: string): string | null {
  const parts = (page.includes('/') ? page.slice(0, page.lastIndexOf('/') + 1) : '').concat(href).split('/');
  const out: string[] = [];
  for (const p of parts) {
    if (p === '..') { if (out.length === 0) return null; out.pop(); } else if (p !== '.' && p !== '') out.push(p);
  }
  return out.join('/');
}

describe('dream wiki navigation', () => {
  it('every relative link resolves to a rendered file, and every fragment to an id on it', () => {
    const files = render();
    const dead: string[] = [];
    for (const [page, html] of files) {
      if (!page.endsWith('.html')) continue;
      for (const m of html.matchAll(/href="([^"]+)"/g)) {
        const href = m[1].replace(/&amp;/g, '&');
        if (/^(https?:|mailto:)/.test(href)) continue;
        const [path, frag] = href.split('#');
        const target = path === '' ? page : resolve(page, path);
        if (target === null) continue; // outside the wiki (repo files)
        if (!files.has(target)) { dead.push(page + ' -> ' + href); continue; }
        if (frag && target.endsWith('.html') && !files.get(target)!.includes('id="' + frag + '"')) dead.push(page + ' -> ' + href + ' (no anchor)');
      }
    }
    expect(dead).toEqual([]);
  });

  it('links studio writing that names a sibling piece to its rendered page', () => {
    const html = render().get('studio/w-09-reply.html')!;
    expect(html).toContain('href="w-05-letter.html"');
    expect(html).not.toContain('05-letter.md');
  });

  it('does not turn a template placeholder in a note into a link', () => {
    expect(renderMarkdown('See [x](${tag}/00-summary.md) here.')).not.toContain('href=');
    expect(renderMarkdown('See [the report](../report.html).')).toContain('href="../report.html"');
  });

  it('journal names an idea that left the board without linking it', () => {
    const html = render().get('journal.html')!;
    expect(html).toContain('Idea that left the board');
    expect(html).not.toContain('ideas.html#idea-gone');
    expect(html).toContain('href="ideas.html#idea-new"');
  });

  it('about links phase evidence to the rendered note and counts conditional phases', () => {
    const html = render().get('about.html')!;
    expect(html).toContain('href="notes/experiment-index-drift.html"');
    const n = ABOUT_STAGES.filter((s) => s.when).length;
    expect(n).toBeGreaterThan(3);
    expect(html).not.toContain('Three of them run only');
  });
});

describe('report', () => {
  const report = () => render().get('report.html')!;

  it('opens with a jump list to its sections, each with an id', () => {
    const html = report();
    for (const id of ['next', 'assessment', 'top-ideas', 'proposals']) {
      expect(html).toContain('href="#' + id + '"');
      expect(html).toContain('id="' + id + '"');
    }
  });

  it('labels every stat tile with what it counts', () => {
    const html = report();
    for (const label of ['open ideas', 'findings needing attention', 'findings to review', 'ideas with a paper bridge']) expect(html).toContain('<span>' + label + '</span>');
    expect(html).not.toContain('<span>attention</span>');
    expect(html).not.toContain('<span>review</span>');
  });

  it('tells proposals with the same title apart and states a shared next step once', () => {
    const html = report();
    const section = html.slice(html.indexOf('id="prop-index-drift"'), html.indexOf('id="prop-authority"'));
    for (let n = 0; n < REPORT_PROPOSALS_PER_PHASE; n++) expect(section).toContain('path/number-' + n);
    expect(section.split('Update the path.').length - 1).toBe(1);
    // Rows that name memories show them.
    const auth = html.slice(html.indexOf('id="prop-authority"'));
    expect(auth).toContain('memories/feedback_a.html');
    expect(auth).toContain('memories/feedback_b.html');
  });

  it('says how many proposals a phase has beyond the cap and links to the rest', () => {
    const html = report();
    expect(html).toContain((8 - REPORT_PROPOSALS_PER_PHASE) + ' more in this phase');
    expect(html).toContain('href="sessions/dream-2.html#index-drift"');
  });

  it('names the phase, not only the stage, for each group of proposals', () => {
    const html = report();
    expect(html).toContain('Index locator drift');
    expect(html).toContain('Origin and authority audit');
  });

  it('folds the hand-written assessment and keeps its headings below the report outline', () => {
    const html = report();
    const at = html.indexOf('id="assessment"');
    const note = html.slice(at, html.indexOf('id="top-ideas"'));
    expect(note).toContain('<details>');
    expect(note).not.toMatch(/<h2>/);
    expect(note).toContain('<h3>Where to go next: an older reading</h3>');
  });

  it('gives an empty proposals section a plain sentence, not an empty table', () => {
    const r = record('dream-3', T2, [phase('echo', 'Echo scan', 'NREM', [])], [], MEMS);
    const html = renderDreamWiki([r]).get('report.html')!;
    expect(html).toContain('raised no finding that needs review');
  });
});

describe('home', () => {
  it('leads with the first suggested moves and links to the rest', () => {
    const files = render();
    const html = files.get('index.html')!;
    const moves = whereNext(fixture().slice().reverse());
    expect(moves.length).toBeGreaterThan(0);
    expect(html).toContain('id="today"');
    expect(html.indexOf('Start here')).toBeLessThan(html.indexOf('Latest dream'));
    expect(html).toContain('href="report.html#next"');
  });

  it('shows a repeated highlight once with its count, and info-only phases as info', () => {
    const html = render().get('index.html')!;
    expect(html.split('Index line 83 names a path that does not exist').length - 1).toBe(1);
    expect(html).toContain('×8');
    expect(html).toContain('info only');
  });

  it('labels its tiles', () => {
    const html = render().get('index.html')!;
    for (const label of ['memories read', 'withheld, not shown', 'needing attention', 'to review', 'work sessions since last dream']) expect(html).toContain('<span>' + label + '</span>');
  });
});

describe('journal', () => {
  it('omits empty change lists, gives each entry an id and a jump list', () => {
    const recs = fixture();
    recs.push(record('dream-3', T2 + DAY, recs[1].phases, recs[1].ideas!, MEMS));
    const html = renderDreamWiki(recs).get('journal.html')!;
    expect(html).not.toContain('(0)</h3>');
    expect(html).toContain('id="j-dream-3"');
    expect(html).toContain('href="#j-dream-2"');
    expect(html).toContain('No idea or finding changed between these two dreams');
  });
});

describe('project and ideas pages', () => {
  it('ideas page says how many are open and links to the closed list', () => {
    const recs = fixture();
    const files = renderDreamWiki(recs, { decisions: { 'idea-keep': { status: 'done' } } });
    const html = files.get('ideas.html')!;
    expect(html).toContain('href="#closed"');
    expect(html).toContain('id="closed"');
  });
});
