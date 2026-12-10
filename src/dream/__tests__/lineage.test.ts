import { describe, it, expect } from 'vitest';
import { ideaLineage, renderLineagePage, formatHistoryMarkdown, sparklineSvg, LINEAGE_MAX_ROWS, SPARK_WINDOW } from '../lineage.js';
import type { DreamPhase, DreamSessionRecord, MemoryNote } from '../types.js';
import type { IdeaEntry } from '../ideation.js';

const DAY = 86_400_000;
const T1 = Date.parse('2026-11-25T10:00:00Z');
const T2 = Date.parse('2026-12-02T10:00:00Z');
const T3 = Date.parse('2026-12-09T10:00:00Z');

function idea(id: string, title: string, status: IdeaEntry['status'], freshness = 1, over: Partial<IdeaEntry> = {}): IdeaEntry {
  return { id, title, kinds: ['open-question'], seeds: [], support: 1, freshness, ageDays: 1, momentum: 0, builtOverlap: 0, status, firstSeen: 'x', timesSeen: 1, ...over };
}

function phase(id: string, n: number): DreamPhase {
  return { id, title: id, stage: 's', summary: '', papers: [], stats: {},
    findings: Array.from({ length: n }, (_, k) => ({ id: id + '-' + k, title: id + ' finding ' + k, detail: 'd', memoryIds: [], evidence: [], action: 'a', severity: 'info' as const })) };
}

function record(dreamId: string, now: number, ideas: IdeaEntry[] | undefined, phases: DreamPhase[] = [phase('echo', 1)], memories: MemoryNote[] = []): DreamSessionRecord {
  const r: DreamSessionRecord = {
    schema: 1, dreamId, now, lastDreamTs: 0, full: false, sourceLabel: 'memory', gate: { fire: false, reason: '' },
    counts: { docs: 10, withheld: 2, signals: 5, sessionsSinceLast: 3 }, phases, memories, deviations: [],
  };
  if (ideas) r.ideas = ideas;
  return r;
}

// Three dreams (passed out of order): a stays open, b goes open -> accepted -> done,
// c fades after dream-1, d is new in dream-3, w is withheld everywhere.
function fixture(): DreamSessionRecord[] {
  const r1 = record('dream-1', T1, [idea('i-a', 'Idea A', 'open', 0.9), idea('i-b', 'Idea B', 'open', 0.8), idea('i-c', 'Idea C fades', 'open', 0.5), idea('i-w', 'Secret plan', 'open')], [phase('echo', 2)]);
  const r2 = record('dream-2', T2, [idea('i-b', 'Idea B', 'accepted', 0.7), idea('i-a', 'Idea A', 'open', 0.6), idea('i-w', 'Secret plan', 'open')], [phase('echo', 3), phase('replay', 1)]);
  const r3 = record('dream-3', T3, [idea('i-a', 'Idea A', 'open', 0.4), idea('i-b', 'Idea B', 'done', 0.3), idea('i-d', 'Idea D new', 'open', 1)], [phase('echo', 1)]);
  return [r3, r1, r2];
}

describe('ideaLineage', () => {
  it('tracks sightings, freshness and rank per dream, oldest first', () => {
    const l = ideaLineage(fixture());
    const a = l.get('i-a')!;
    expect(a.points.map((p) => [p.dreamId, p.freshness, p.rank])).toEqual([['dream-1', 0.9, 1], ['dream-2', 0.6, 2], ['dream-3', 0.4, 1]]);
    expect(a.firstSeen.dreamId).toBe('dream-1');
    expect(a.lastSeen.dreamId).toBe('dream-3');
    expect(a.present).toBe(true);
    expect(a.closedIn).toBeNull();
    expect(a.fadedIn).toBeNull();
    expect(a.statusChanges).toEqual([{ dreamId: 'dream-1', now: T1, from: null, to: 'open' }]);
    expect(a.lastChange).toBe(T1);
  });

  it('records status changes and the dream that closed an idea', () => {
    const b = ideaLineage(fixture()).get('i-b')!;
    expect(b.statusChanges.map((c) => [c.dreamId, c.from, c.to])).toEqual([['dream-1', null, 'open'], ['dream-2', 'open', 'accepted'], ['dream-3', 'accepted', 'done']]);
    expect(b.status).toBe('done');
    expect(b.closedIn).toBe('dream-3');
    expect(b.lastChange).toBe(T3);
  });

  it('marks an idea that stopped being listed as faded in the next dream', () => {
    const c = ideaLineage(fixture()).get('i-c')!;
    expect(c.present).toBe(false);
    expect(c.fadedIn).toBe('dream-2');
    expect(c.lastSeen.dreamId).toBe('dream-1');
    expect(c.lastChange).toBe(T2);
  });

  it('drops withheld ideas', () => {
    expect(ideaLineage(fixture()).has('i-w')).toBe(false);
  });

  it('ignores records written before ideas existed', () => {
    const recs = [record('dream-0', T1 - 7 * DAY, undefined), ...fixture()];
    const a = ideaLineage(recs).get('i-a')!;
    expect(a.firstSeen.dreamId).toBe('dream-1');
    expect(a.points).toHaveLength(3);
  });

  it('overlays decisions on the newest dream only', () => {
    const a = ideaLineage(fixture(), { 'i-a': { status: 'dismissed' } }).get('i-a')!;
    expect(a.statusChanges.map((c) => c.dreamId)).toEqual(['dream-1', 'dream-3']);
    expect(a.closedIn).toBe('dream-3');
    expect(a.points.map((p) => p.status)).toEqual(['open', 'open', 'dismissed']);
  });

  it('reopening clears closed-in', () => {
    const recs = [
      record('d1', T1, [idea('x', 'Idea X', 'done')]),
      record('d2', T2, [idea('x', 'Idea X', 'open')]),
    ];
    const x = ideaLineage(recs).get('x')!;
    expect(x.closedIn).toBeNull();
    expect(x.status).toBe('open');
  });
});

describe('sparklineSvg', () => {
  it('draws a polyline for a run and a gap tick for a missed dream', () => {
    const svg = sparklineSvg([
      { dreamId: 'd1', now: 1, freshness: 1, rank: 1, status: 'open' },
      { dreamId: 'd2', now: 2, freshness: 0, rank: 1, status: 'open' },
    ], ['d1', 'd2', 'd3'], 100, 20);
    expect(svg.startsWith('<svg')).toBe(true);
    expect((svg.match(/<polyline /g) ?? []).length).toBe(1);
    expect((svg.match(/class="gap"/g) ?? []).length).toBe(1);
    // freshness 1 at the top pad, 0 at the bottom pad
    expect(svg).toContain('points="3,3 50,17"');
  });

  it('draws a dot for a single sighting', () => {
    const svg = sparklineSvg([{ dreamId: 'd2', now: 2, freshness: 0.5, rank: 1, status: 'open' }], ['d1', 'd2'], 100, 20);
    expect(svg).toContain('<circle ');
    expect(svg).not.toContain('<polyline');
  });
});

describe('renderLineagePage', () => {
  it('renders one table with a filter box, sparklines and the wiki shell', () => {
    const html = renderLineagePage(fixture(), {});
    expect((html.match(/<table>/g) ?? []).length).toBe(1);
    expect(html).toContain('<input type="search" id="q"');
    expect(html).toContain('<link rel="stylesheet" href="style.css">');
    expect(html).toContain('<span class="brand">Dream Wiki</span>');
    expect(html).toContain('class="spark"');
    expect(html).toContain('closed in <a href="sessions/');
    expect(html).toContain('faded in <a href="sessions/');
    // one row per non-withheld idea: a, b, c, d
    expect((html.match(/<tr data-k=/g) ?? []).length).toBe(4);
  });

  it('orders rows by most recent change', () => {
    const html = renderLineagePage(fixture());
    const order = ['Idea B', 'Idea D new', 'Idea C fades', 'Idea A'].map((t) => html.indexOf('>' + t + '</'));
    expect(order.every((p) => p > 0)).toBe(true);
    // b changed at T3 (rank 2 in dream-3), d first seen at T3 (rank 3); c faded at T2; a unchanged since T1
    expect(order).toEqual([...order].sort((x, y) => x - y));
  });

  it('draws sparklines over the newest SPARK_WINDOW dreams only', () => {
    const recs = Array.from({ length: SPARK_WINDOW + 10 }, (_, k) => record('d' + String(k).padStart(3, '0'), T1 + k * DAY, [idea('i-a', 'Idea A', 'open', 0.5)]));
    const html = renderLineagePage(recs);
    const pts = /<polyline points="([^"]*)"/.exec(html)![1].trim().split(' ');
    expect(pts).toHaveLength(SPARK_WINDOW);
    expect(html).toContain('listed in ' + SPARK_WINDOW + ' of the last ' + SPARK_WINDOW + ' dreams');
    // the dots column still counts every sighting
    expect(html).toContain('<td>' + (SPARK_WINDOW + 10) + ' / ' + (SPARK_WINDOW + 10) + '</td>');
  });

  it('links to the ideas page only for ideas still listed', () => {
    const html = renderLineagePage(fixture());
    expect(html).toContain('<a href="ideas.html#i-a">');
    expect(html).not.toContain('ideas.html#i-c');
    expect(html).toContain('<b>Idea C fades</b>');
  });

  it('caps the table at the row limit', () => {
    const many = Array.from({ length: LINEAGE_MAX_ROWS + 25 }, (_, k) => idea('i-' + k, 'Idea number ' + k, 'open'));
    const html = renderLineagePage([record('d1', T1, many)]);
    expect((html.match(/<tr data-k=/g) ?? []).length).toBe(LINEAGE_MAX_ROWS);
  });

  it('never renders withheld material or home paths, and is file:// safe', () => {
    const recs = fixture();
    recs[0].ideas!.push(idea('i-h', 'Look at /home/someone/project/notes', 'open'));
    recs[0].ideas!.push(idea('i-fc', 'Fox Companies roadmap', 'open'));
    const html = renderLineagePage(recs, { 'i-a': { status: 'accepted', note: 'center camp note' } });
    expect(html).not.toContain('Secret plan');
    expect(html).not.toContain('i-w');
    expect(html).not.toMatch(/fox companies/i);
    expect(html).not.toMatch(/center camp/i);
    expect(html).not.toMatch(/\/home\/|\/Users\//);
    expect(html).toContain('~/project/notes');
    expect(html).not.toMatch(new RegExp('\\b' + 'fet' + 'ch\\(|XMLHttpRequest|import\\('));
    expect(html).not.toMatch(/(?:src|href)="(?:https?:|\/\/|\/)/);
  });

  it('is deterministic and handles no ideas', () => {
    expect(renderLineagePage(fixture())).toBe(renderLineagePage([...fixture()].reverse()));
    expect(renderLineagePage([record('d0', T1, undefined)])).toContain('No dream with ideas yet');
  });
});

describe('formatHistoryMarkdown', () => {
  it('prints one line per dream, newest first, with counts and deltas', () => {
    const md = formatHistoryMarkdown(fixture());
    const lines = md.split('\n').filter((l) => l.startsWith('- '));
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain('**dream-3** 2026-12-09 10:00Z');
    expect(lines[2]).toContain('**dream-1**');
    expect(lines[0]).toContain('docs 10, withheld 2, signals 5, sessions 3');
    // dream-3: 1 echo finding; dream-2 had 4 findings over 2 phases
    expect(lines[0]).toContain('phases 1, findings 1');
    expect(lines[1]).toContain('phases 2, findings 4');
    // dream-3 ideas: a open, b done, d open (withheld excluded)
    expect(lines[0]).toContain('ideas 2 open, 1 closed');
    // dream-2 -> dream-3: d new, nothing faded (b and a carried), b closed; findings 4 -> 1
    expect(lines[0]).toContain('Δ ideas +1 new, -0 faded, 1 closed; findings -3');
    // dream-1 -> dream-2: c faded; findings 2 -> 4
    expect(lines[1]).toContain('Δ ideas +0 new, -1 faded, 0 closed; findings +2');
    expect(lines[2]).toContain('Δ first dream');
    expect(md).not.toContain('Secret');
    expect(md.startsWith('# Dream history\n\n3 dreams, newest first.')).toBe(true);
  });

  it('handles records without ideas and an empty list', () => {
    expect(formatHistoryMarkdown([])).toContain('No dream sessions yet');
    const md = formatHistoryMarkdown([record('dream-0', T1, undefined)]);
    expect(md).toContain('ideas n/a');
  });
});
