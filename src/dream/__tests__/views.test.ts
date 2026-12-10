import { describe, it, expect } from 'vitest';
import { renderExtraViews, buildDreamGraph, journalEntries, isoWeekLabel, isoWeekStart } from '../views.js';
import type { DreamFinding, DreamPhase, DreamSessionRecord, MemoryNote } from '../types.js';
import type { IdeaEntry } from '../ideation.js';

const DAY = 86_400_000;
const T1 = Date.parse('2026-11-25T10:00:00Z'); // Wednesday, ISO 2026-W48
const T2 = Date.parse('2026-12-09T10:00:00Z'); // Wednesday, ISO 2026-W50

function mem(id: string, over: Partial<MemoryNote> = {}): MemoryNote {
  return { id, name: id.replace(/\.md$/, ''), description: 'about ' + id, type: 'feedback', modifiedMs: T1 - DAY, withheld: false, indexed: true, findingIds: [], links: [], ...over };
}

function finding(id: string, title: string, memoryIds: string[]): DreamFinding {
  return { id, title, detail: 'detail', memoryIds, evidence: [], action: 'look', severity: 'review' };
}

function phase(id: string, findings: DreamFinding[]): DreamPhase {
  return { id, title: id, stage: 'stage-' + id, summary: '', papers: [], findings, stats: {} };
}

function idea(id: string, title: string, status: IdeaEntry['status'], firstSeen: string): IdeaEntry {
  return { id, title, kinds: ['open-question'], seeds: [], support: 1, freshness: 1, ageDays: 1, momentum: 0, builtOverlap: 0, status, firstSeen, timesSeen: 1 };
}

function record(dreamId: string, now: number, memories: MemoryNote[], phases: DreamPhase[], ideas: IdeaEntry[]): DreamSessionRecord {
  return {
    schema: 1, dreamId, now, lastDreamTs: 0, full: false, sourceLabel: 'memory', gate: { fire: false, reason: '' },
    counts: { docs: memories.length, withheld: 0, signals: 0, sessionsSinceLast: 0 }, phases, memories, deviations: [], ideas,
  };
}

// A withheld memory flagged by the engine, and one whose name matches the withheld pattern.
const SECRET = mem('user_secret-thing.md', { name: 'SecretThingQx', withheld: true, links: ['feedback_a'] });
const CRED = mem('reference_db-credentials.md', { name: 'db credentials CredQx', type: 'reference' });

function fixture(): DreamSessionRecord[] {
  const a = mem('feedback_a.md', { links: ['feedback_b', 'user_secret-thing', 'nowhere'] });
  const b = mem('feedback_b.md', { modifiedMs: T2 - DAY });
  const c = mem('project_c.md', { type: 'project', modifiedMs: T1 - 8 * DAY });
  const d = mem('project_d.md', { type: 'project' });
  const r1 = record('dream-1', T1, [a, mem('feedback_b.md'), c, d, SECRET, CRED], [
    phase('echo', [finding('echo/echo-0', 'Echo family of 2: x', ['feedback_a.md', 'feedback_b.md'])]),
    phase('perishability', [finding('perishability/perish-0', 'Stale thing in project c', ['project_c.md'])]),
    phase('rem', [finding('rem/rem-0', 'Bridge that fades', ['project_d.md'])]),
  ], [idea('i-old', 'Old idea that fades', 'open', 'dream-1'), idea('i-keep', 'Idea kept open', 'open', 'dream-1'), idea('i-done', 'Idea later done', 'open', 'dream-1')]);
  const r2 = record('dream-2', T2, [a, b, mem('project_c.md', { type: 'project', modifiedMs: T2 - DAY }), d, SECRET, CRED], [
    phase('echo', [finding('echo/echo-0', 'Echo family of 2: x', ['feedback_a.md', 'feedback_b.md'])]),
    // A relation with a withheld member is dropped whole (privacy.ts).
    phase('rem', [finding('rem/rem-9', 'Bridge to a withheld note', ['feedback_a.md', 'user_secret-thing.md'])]),
    phase('replay', [
      finding('replay/replay-0', 'Failure cluster of 2 feedback memories: y', ['project_c.md', 'project_d.md']),
      finding('replay/replay-1', 'Something else in replay', ['feedback_a.md', 'project_d.md']),
    ]),
  ], [idea('i-keep', 'Idea kept open', 'open', 'dream-1'), idea('i-done', 'Idea later done', 'done', 'dream-1'), idea('i-new', 'Brand new idea', 'open', 'dream-2')]);
  return [r1, r2];
}

describe('renderExtraViews', () => {
  it('renders exactly the four view files', () => {
    expect([...renderExtraViews(fixture()).keys()].sort()).toEqual(['api/graph.js', 'graph.html', 'journal.html', 'timeline.html']);
  });

  it('never renders withheld memories in any file', () => {
    for (const [path, text] of renderExtraViews(fixture(), { decisions: { 'i-keep': { status: 'dismissed', note: 'n' } } })) {
      expect(text, path).not.toContain('SecretThingQx');
      expect(text, path).not.toContain('user_secret-thing');
      expect(text, path).not.toContain('CredQx');
      expect(text, path).not.toContain('db-credentials');
    }
  });

  it('is file:// safe: data via a relative script, no network, no absolute links', () => {
    const files = renderExtraViews(fixture());
    const graph = files.get('graph.html') as string;
    expect(graph).toContain('<script src="api/graph.js"></script>');
    expect(files.get('api/graph.js')).toMatch(/^\/\*.*\*\/\nwindow\.DREAM_GRAPH = \{/);
    const netCall = new RegExp('\\b' + 'fet' + 'ch\\(|XMLHttpRequest|import\\(');
    for (const [path, text] of files) {
      expect(text, path).not.toMatch(netCall);
      expect(text, path).not.toMatch(/(?:src|href)="(?:https?:|\/\/|\/)/);
      expect(text, path).not.toMatch(/\/home\/|\/Users\//);
    }
    // only external text is the SVG namespace
    for (const [path, text] of files) expect(text.replace('http://www.w3.org/2000/svg', ''), path).not.toMatch(/https?:\/\//);
  });

  it('is deterministic for the same input, whatever the record order', () => {
    const a = renderExtraViews(fixture());
    const b = renderExtraViews(fixture().reverse());
    expect([...b.entries()]).toEqual([...a.entries()]);
  });

  it('copies the wiki page shell and links the new views', () => {
    const html = renderExtraViews(fixture()).get('timeline.html') as string;
    expect(html).toContain('<link rel="stylesheet" href="style.css">');
    expect(html).toContain('<span class="brand">Dream Wiki</span>');
    for (const href of ['index.html', 'memories/index.html', 'graph.html', 'timeline.html', 'journal.html']) expect(html).toContain('href="' + href + '"');
  });

  it('handles no records', () => {
    const files = renderExtraViews([]);
    expect(files.get('timeline.html')).toContain('No dream sessions yet');
    expect(files.get('journal.html')).toContain('No dream sessions yet');
    expect(files.get('api/graph.js')).toContain('"nodes":[]');
  });
});

describe('buildDreamGraph', () => {
  const g = buildDreamGraph(fixture());
  const name = (i: number) => g.nodes[i].name;
  const has = (x: string, y: string, kind: string) => g.edges.some((e) => e.kind === kind && [name(e.a), name(e.b)].sort().join('|') === [x, y].sort().join('|'));

  it('uses the newest dream and excludes withheld memories as nodes', () => {
    expect(g.dreamId).toBe('dream-2');
    expect(g.nodes.map((n) => n.name).sort()).toEqual(['feedback_a', 'feedback_b', 'project_c', 'project_d']);
  });

  it('draws link edges for resolved [[links]] only', () => {
    expect(has('feedback_a', 'feedback_b', 'link')).toBe(true);
    expect(g.edges.filter((e) => e.kind === 'link')).toHaveLength(1);
  });

  it('joins echo family members and failure-cluster (rule) members, not other findings', () => {
    expect(has('feedback_a', 'feedback_b', 'echo')).toBe(true);
    expect(has('project_c', 'project_d', 'rule')).toBe(true);
    expect(has('feedback_a', 'project_d', 'rule')).toBe(false);
    expect(g.edges).toHaveLength(3);
  });

  it('links nodes to memory pages by slug', () => {
    const js = renderExtraViews(fixture()).get('api/graph.js') as string;
    expect(js).toContain('"slug":"feedback_a"');
    expect(renderExtraViews(fixture()).get('graph.html')).toContain("'memories/'+encodeURIComponent(nd.slug)+'.html'");
  });

  it('escapes script-breaking text in the data file', () => {
    const recs = fixture();
    recs[1].memories[0] = { ...recs[1].memories[0], name: '</script><b>x' };
    const js = renderExtraViews(recs).get('api/graph.js') as string;
    expect(js).not.toContain('</script>');
    expect(js).toContain('\\u003c/script\\u003e');
  });
});

describe('timeline', () => {
  it('labels ISO weeks', () => {
    expect(isoWeekLabel(T1)).toBe('2026-W48');
    expect(isoWeekLabel(T2)).toBe('2026-W50');
    expect(isoWeekLabel(Date.parse('2021-01-03T12:00:00Z'))).toBe('2020-W53');
    expect(new Date(isoWeekStart(T2)).toISOString()).toBe('2026-12-07T00:00:00.000Z');
  });

  it('draws an inline SVG with weeks, types, dreams and idea first-seen marks', () => {
    const html = renderExtraViews(fixture()).get('timeline.html') as string;
    expect(html).toContain('<svg');
    // dream-2 memories: a and d modified in W48, b and c in W50; withheld ones are not counted
    expect(html).toContain('2026-W48 · feedback: 1');
    expect(html).toContain('2026-W48 · project: 1');
    expect(html).toContain('2026-W50 · feedback: 1');
    expect(html).toContain('2026-W50 · project: 1');
    expect(html).toContain('feedback (2)');
    expect(html).toContain('<title>dream-1</title>');
    expect(html).toContain('<title>dream-2</title>');
    expect(html).toContain('2026-W48: 2 ideas first seen');
    expect(html).toContain('2026-W50: 1 ideas first seen');
    expect(html).not.toContain('<script');
  });
});

describe('journal', () => {
  it('diffs consecutive dreams newest first', () => {
    const [e] = journalEntries(fixture());
    expect(e.from).toBe('dream-1');
    expect(e.to).toBe('dream-2');
    expect(e.ideasAdded.map((i) => i.id)).toEqual(['i-new']);
    expect(e.ideasResolved.map((i) => i.id)).toEqual(['i-done']);
    expect(e.ideasFaded.map((i) => i.id)).toEqual(['i-old']);
    expect(e.findingsAdded.map((r) => r.f.title)).toEqual(['Failure cluster of 2 feedback memories: y', 'Something else in replay']);
    // the echo family changed size only: same finding, not added or gone
    expect(e.findingsResolved.map((r) => r.f.title)).toEqual(['Stale thing in project c']);
    expect(e.findingsFaded.map((r) => r.f.title)).toEqual(['Bridge that fades']);
  });

  it('shows pending operator decisions and the dream pair in the page', () => {
    const html = renderExtraViews(fixture(), { decisions: { 'i-keep': { status: 'dismissed', note: 'not now' } } }).get('journal.html') as string;
    expect(html).toContain('Since dream-2');
    expect(html).toContain('not now');
    expect(html.indexOf('Since dream-2')).toBeLessThan(html.indexOf('After <a'));
    expect(html).toContain('Brand new idea');
  });

  it('never renders an operator decision note in a withheld class', () => {
    const files = renderExtraViews(fixture(), { decisions: { 'i-keep': { status: 'dismissed', note: 'see the credential file' } } });
    for (const [path, text] of files) expect(text, path).not.toContain('credential');
    const html = files.get('journal.html') as string;
    // The decision itself still shows; only its note is withheld.
    expect(html).toContain('Since dream-2');
    expect(html).toContain('Idea kept open');
  });

  it('drops a memory flagged withheld even when its id and name look harmless', () => {
    const zebra = mem('feedback_zebra.md', { name: 'ZebraQx', withheld: true });
    const recs = fixture();
    const r2 = recs[1];
    r2.memories = [...r2.memories.map((m) => (m.id === 'feedback_a.md' ? { ...m, links: [...m.links, 'feedback_zebra'] } : m)), zebra];
    r2.phases[0].findings[0].memoryIds.push('feedback_zebra.md');
    const files = renderExtraViews(recs);
    for (const [path, text] of files) {
      expect(text, path).not.toContain('ZebraQx');
      expect(text, path).not.toContain('feedback_zebra');
    }
    const g = buildDreamGraph(recs);
    expect(g.nodes.some((n) => n.id === 'feedback_zebra.md' || n.name === 'ZebraQx')).toBe(false);
    expect(g.edges.every((e) => e.a < g.nodes.length && e.b < g.nodes.length)).toBe(true);
  });

  it('says so when there is only one dream', () => {
    expect(renderExtraViews([fixture()[0]]).get('journal.html')).toContain('Only one dream so far');
  });
});
