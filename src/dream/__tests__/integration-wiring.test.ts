import { describe, it, expect } from 'vitest';
import { withheldIdsOf } from '../memory-docs.js';
import { wikiNav, renderDreamWiki } from '../wiki.js';
import { evaluateDreams, renderEvalPage } from '../eval.js';
import { renderLineagePage, ideaLineage } from '../lineage.js';
import { renderSearchPage, buildSearchIndex } from '../search.js';
import { buildFindingProbes, buildProbeIndex } from '../probes.js';
import { parseDreamArgs } from '../../cli/commands/dream.js';
import { runDreamSession } from '../session.js';
import type { DreamSessionRecord, MemoryDoc, MemoryIndex, MemoryNote } from '../types.js';

// Spec: the current withheld set (withheld docs plus index-flagged entries)
// reaches every reader of stored records; every page carries one nav.

const T = Date.parse('2026-12-09T10:00:00Z');
const note = (id: string, name: string): MemoryNote => ({ id, name, description: 'about ' + name, type: 'feedback', modifiedMs: T, withheld: false, indexed: true, findingIds: [], links: [] });
const doc = (id: string, name: string, withheld = false): MemoryDoc => ({ id, name, description: 'about ' + name, type: 'feedback', modifiedMs: T, body: name + ' body text', links: [], withheld, missingFields: [] });
const rec = (dreamId: string, now: number, memories: MemoryNote[]): DreamSessionRecord => ({
  schema: 1, dreamId, now, lastDreamTs: 0, full: false, sourceLabel: 'memory', gate: { fire: false, reason: '' },
  counts: { docs: memories.length, withheld: 0, signals: 0, sessionsSinceLast: 0 },
  phases: [{ id: 'echo', title: 'Echo', stage: 's', summary: '', papers: [], stats: {}, findings: [
    { id: 'echo/f1', title: 'Zebra pair QxTitle', detail: 'd', memoryIds: ['zz_quokka.md'], evidence: [], action: 'look', severity: 'review' },
    { id: 'echo/f2', title: 'Alpha pair', detail: 'd', memoryIds: ['a.md'], evidence: [], action: 'look', severity: 'review' },
  ] }],
  memories, deviations: [], ideas: [],
});

describe('withheldIdsOf', () => {
  it('unions withheld docs and index-flagged files', () => {
    const index = { entries: [{ title: 'Q', file: 'zz_quokka.md', line: 3, flagged: true }, { title: 'A', file: 'a.md', line: 4, flagged: false }] } as unknown as MemoryIndex;
    expect([...withheldIdsOf([doc('a.md', 'alpha'), doc('w.md', 'w', true)], index)].sort()).toEqual(['w.md', 'zz_quokka.md']);
  });
});

describe('readers take the current withheld ids', () => {
  const records = [rec('dream-1', T - 1000, [note('a.md', 'alpha'), note('zz_quokka.md', 'QuokkaQx')])];
  const ids = new Set(['zz_quokka.md']);

  it('evaluateDreams leaves the withheld doc out of the store', () => {
    const docs = [doc('a.md', 'alpha'), doc('zz_quokka.md', 'QuokkaQx')];
    expect(evaluateDreams(records, { docs }, {}).currentDocs).toBe(2);
    const rep = evaluateDreams(records, { docs, withheldIds: ids }, {});
    expect(rep.currentDocs).toBe(1);
    expect(renderEvalPage(rep)).not.toContain('QuokkaQx');
  });

  it('search, lineage and finding probes drop the withheld memory', () => {
    const idx = buildSearchIndex(records, [], { withheldIds: ids });
    expect(JSON.stringify(idx)).not.toContain('QuokkaQx');
    expect(JSON.stringify(idx)).not.toContain('QxTitle');
    expect(renderLineagePage(records, {}, ids)).not.toContain('QuokkaQx');
    const probes = buildFindingProbes(records, buildProbeIndex([doc('a.md', 'alpha'), doc('zz_quokka.md', 'QuokkaQx')]), {}, ids).probes;
    expect(probes.some((p) => p.question.includes('QxTitle'))).toBe(false);
  });

  it('every reader drops an idea seeded from or titled after the withheld memory', () => {
    const r = rec('dream-2', T, [note('a.md', 'alpha'), note('zz_quokka.md', 'QuokkaQx')]);
    r.ideas = [
      { id: 'iq1', title: 'Follow up the zz_quokka thread', kinds: ['memory-thread'], seeds: [{ kind: 'memory-thread', source: 'zz_quokka.md', line: 1, text: 'quokka', ts: T }], support: 1, freshness: 1, ageDays: 1, momentum: 0, builtOverlap: 0, status: 'open', firstSeen: 'dream-2', timesSeen: 1 },
      { id: 'iq2', title: 'QxSeeded follow-up', kinds: ['memory-thread'], seeds: [{ kind: 'memory-thread', source: 'zz_quokka.md', line: 1, text: 'more', ts: T }], support: 1, freshness: 1, ageDays: 1, momentum: 0, builtOverlap: 0, status: 'open', firstSeen: 'dream-2', timesSeen: 1 },
      { id: 'ia', title: 'Alpha follow-up', kinds: ['followup'], seeds: [{ kind: 'followup', source: 'docs/a.md', line: 1, text: 'alpha', ts: T }], support: 1, freshness: 1, ageDays: 1, momentum: 0, builtOverlap: 0, status: 'open', firstSeen: 'dream-2', timesSeen: 1 },
    ];
    const all = [r];
    const leaks = (s: string) => /zz_quokka|QxSeeded|QuokkaQx/.test(s);
    expect(leaks(JSON.stringify(buildSearchIndex(all, [], { withheldIds: ids })))).toBe(false);
    expect(leaks(renderLineagePage(all, {}, ids))).toBe(false);
    const lin = ideaLineage(all, {}, ids);
    expect([...lin.keys()]).toEqual(['ia']);
    expect(leaks(JSON.stringify([...lin.values()]))).toBe(false);
    const probes = buildFindingProbes(all, buildProbeIndex([doc('a.md', 'alpha'), doc('zz_quokka.md', 'QuokkaQx')]), {}, ids).probes;
    expect(leaks(JSON.stringify(probes))).toBe(false);
  });
});

describe('one nav', () => {
  it('includes the view, eval, lineage and search pages', () => {
    const labels = wikiNav().map(([, t]) => t);
    for (const l of ['Graph', 'Timeline', 'Journal', 'Eval', 'Lineage', 'Search']) expect(labels).toContain(l);
  });

  it('is the same on every root page', () => {
    const navOf = (html: string) => /<nav>(.*?)<\/nav>/.exec(html)?.[1];
    const files = renderDreamWiki([rec('dream-1', T, [note('a.md', 'alpha')])]);
    const ref = navOf(files.get('index.html')!);
    expect(ref).toBeTruthy();
    for (const p of ['report.html', 'graph.html', 'timeline.html', 'journal.html', 'eval.html', 'lineage.html', 'search.html']) {
      expect(navOf(files.get(p)!), p).toBe(ref);
    }
    expect(navOf(renderSearchPage(buildSearchIndex([])))).toBe(ref);
  });
});

describe('dream CLI parsing', () => {
  it('accepts the history subcommand', () => {
    expect(parseDreamArgs(['history', '--json'])).toMatchObject({ subcommand: 'history', json: true });
    expect(parseDreamArgs(['history']).error).toBeUndefined();
  });

  it('accepts the rescrub subcommand', () => {
    expect(parseDreamArgs(['rescrub']).subcommand).toBe('rescrub');
    expect(parseDreamArgs(['rescrub']).error).toBeUndefined();
  });
});

describe('second-round phases', () => {
  const docs = [doc('a.md', 'alpha'), doc('b.md', 'beta'), doc('zz_quokka.md', 'QuokkaQx')];
  const index = { entries: [{ title: 'Q', file: 'zz_quokka.md', line: 3, flagged: true }], lineCount: 3, bytes: 10 } as unknown as MemoryIndex;
  const ev = (sessionId: string, t: number, tool: 'Read' | 'Write', memoryFile: string) => ({ sessionId, t, tool, memoryFile });
  const base = { dreamId: 'dream-x', now: T, lastDreamTs: 0, docs, index, signals: [], sessionsSinceLast: 0, recentOutcomes: [] };

  it('runs provenance and ledger only with trace inputs, never persists them, and leaves the live session out', () => {
    expect(runDreamSession(base).phases.map((p) => p.id)).not.toContain('provenance');
    const traceEvents = [
      ev('s1', T - 5000, 'Read', 'b.md'), ev('s1', T - 4000, 'Write', 'a.md'),
      ev('s1', T - 3000, 'Read', 'zz_quokka.md'), ev('current', T - 2000, 'Read', 'b.md'),
    ];
    const r = runDreamSession({ ...base, traceEvents, ledgerSignals: [{ sessionId: 's1', t: T - 6000, kind: 'win', label: 'shipped it' }], toolCalls: new Map([['s1', 4], ['current', 9]]) });
    const ids = r.phases.map((p) => p.id);
    expect(ids.indexOf('provenance')).toBe(ids.indexOf('echo') + 1);
    expect(ids.indexOf('ledger')).toBeGreaterThan(ids.indexOf('session-replay'));
    const json = JSON.stringify(r);
    expect(json).not.toContain('traceEvents');
    expect(json).not.toContain('QuokkaQx');
    expect(json).not.toContain('zz_quokka');
    const ledger = r.phases.find((p) => p.id === 'ledger')!;
    expect(ledger.findings.flatMap((f) => f.evidence).join(' ')).not.toContain('current');
  });

  it('lists the search script in api/index.json', () => {
    const files = renderDreamWiki([rec('dream-1', T, [note('a.md', 'alpha')])]);
    expect(JSON.parse(files.get('api/index.json')!).files.search).toBe('api/search.js');
    expect(files.has('api/search.js')).toBe(true);
  });
});
