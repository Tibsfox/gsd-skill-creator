import { describe, it, expect } from 'vitest';
import {
  buildProbeIndex, buildSessionProbes, buildFindingProbes, buildCommitProbes, buildSelfProbes, buildAllProbes,
  evaluateProbeSet, isHeldOut, uniqueRareMatch, formatProbeMarkdown, type Probe,
} from '../probes.js';
import type { DreamFinding, DreamPhase, DreamSessionRecord, MemoryDoc, MemoryNote, SessionSignal, SignalKind } from '../types.js';

const T0 = Date.parse('2026-06-01T00:00:00Z');

function doc(id: string, name: string, description: string, body = '', withheld = false): MemoryDoc {
  return { id, name, description, type: 'project', modifiedMs: T0, body, links: [], withheld, missingFields: [] };
}
function sig(kind: SignalKind, label: string, file?: string): SessionSignal {
  return { sessionId: 's1', t: T0, kind, label, ...(file ? { file } : {}) };
}
function note(id: string, name: string, description: string): MemoryNote {
  return { id, name, description, type: 'project', modifiedMs: T0, withheld: false, indexed: true, findingIds: [], links: [] };
}
function finding(id: string, title: string, memoryIds: string[], detail = 'detail text'): DreamFinding {
  return { id, title, detail, memoryIds, evidence: [], action: 'a', severity: 'info' };
}
function rec(n: number, findings: DreamFinding[], memories: MemoryNote[] = []): DreamSessionRecord {
  const ph: DreamPhase = { id: 'echo', title: 'Echo', stage: 's', summary: '', papers: [], findings, stats: {} };
  return {
    schema: 1, dreamId: 'dream-' + n, now: T0 + n * 3_600_000, lastDreamTs: 0, full: false, sourceLabel: 'memory',
    gate: { fire: true, reason: 'r' }, counts: { docs: 0, withheld: 0, signals: 0, sessionsSinceLast: 0 },
    phases: [ph], memories, deviations: [],
  };
}

// zephyr is in a.md and c.md (df 2); barometer only in a.md; quokka only in the withheld doc.
const DOCS: MemoryDoc[] = [
  doc('a.md', 'barometer station feed', 'Weather station sends barometer readings', 'csv rows every minute zephyr'),
  doc('b.md', 'garden soil moisture', 'Garden sensors log soil moisture per bed', 'tomatoes'),
  doc('c.md', 'kitchen timer', 'Kitchen timer beeps loudly', 'see src/kitchen/timer-core.ts and zephyr'),
  doc('w.md', 'hidden quokka', 'quokka observations', 'quokka', true),
];
const IDX = buildProbeIndex(DOCS);

describe('buildProbeIndex', () => {
  it('drops withheld docs, pattern-matched docs and excluded ids', () => {
    const extra = [...DOCS, doc('p.md', 'ftp password notes', 'pw stuff'), doc('MEMORY.md', 'index', 'index')];
    const ix = buildProbeIndex(extra, new Set(['b.md']));
    expect(ix.docs.map((d) => d.id)).toEqual(['a.md', 'c.md']);
    expect(ix.df.get('quokka')).toBeUndefined();
  });
});

describe('session probes', () => {
  it('a label whose rare term is in exactly one memory expects that memory', () => {
    const ps = buildSessionProbes([sig('correction', 'barometer calibration drifted')], IDX);
    expect(ps).toHaveLength(1);
    expect(ps[0].expected).toEqual(['a.md']);
    expect(ps[0].source).toBe('session');
    expect(ps[0].anchors).toEqual(['barometer']);
    expect(ps[0].question).toBe('barometer calibration drifted');
  });

  it('a label whose rare term is shared by two memories yields no probe', () => {
    expect(buildSessionProbes([sig('gap', 'zephyr wind gusts')], IDX)).toEqual([]);
  });

  it('ignores kinds outside correction, gap and decision', () => {
    expect(buildSessionProbes([sig('friction', 'barometer'), sig('win', 'barometer')], IDX)).toEqual([]);
  });

  it('never uses withheld memories or withheld labels', () => {
    const ps = buildSessionProbes([sig('decision', 'quokka sighting'), sig('decision', 'barometer password rotated'), sig('gap', 'barometer', '.env')], IDX);
    expect(ps).toEqual([]);
  });

  it('scrubs home paths from the question and dedupes repeats', () => {
    const ps = buildSessionProbes([sig('decision', 'moved /home/alice/proj barometer'), sig('decision', 'moved /home/alice/proj barometer')], IDX);
    expect(ps).toHaveLength(1);
    expect(ps[0].question).toBe('moved ~/proj barometer');
    expect(ps[0].question).not.toContain('/home/');
  });

  it('uniqueRareMatch requires minShared rare terms', () => {
    expect(uniqueRareMatch('barometer tomatoes', IDX, { ...defaults(), minShared: 2 })).toBeNull();
    expect(uniqueRareMatch('barometer csv', IDX, { ...defaults(), minShared: 2 })).toEqual({ id: 'a.md', anchors: ['barometer', 'csv'] });
  });
});

function defaults() {
  return { signalKinds: ['correction', 'gap', 'decision'] as SignalKind[], rareMaxDf: 3, minShared: 1, minTermLength: 3, maxExpected: 3, maxBasenameDf: 1, maxPerTarget: 5, heldOutPct: 30, maxQuestion: 300 };
}

describe('finding probes', () => {
  it('expects the named memories, dedupes across records and counts missing ids', () => {
    const r1 = rec(1, [
      finding('f1', 'Barometer memory is stale', ['a.md']),
      finding('f2', 'Orphan entry', ['gone.md']),
      finding('f3', 'Too many', ['a.md', 'b.md', 'c.md', 'gone2.md']),
      finding('f4', 'Rotate the secret', ['b.md']),
      finding('f5', 'No memories', []),
    ]);
    const r2 = rec(2, [finding('f1', 'Barometer memory is stale', ['a.md'])]);
    const { probes, missing } = buildFindingProbes([r2, r1], IDX);
    expect(probes).toHaveLength(1);
    expect(probes[0].expected).toEqual(['a.md']);
    expect(probes[0].source).toBe('finding');
    expect(probes[0].anchors).toEqual(['barometer', 'feed', 'station']);
    expect(missing).toBe(2);
  });

  it('drops findings about withheld memories', () => {
    const r = rec(1, [finding('f1', 'Quokka note', ['w.md'])], [note('w.md', 'never-surface quokka', 'x')]);
    const { probes } = buildFindingProbes([r], IDX);
    expect(probes.flatMap((p) => p.expected)).not.toContain('w.md');
  });

  // flagged.md is visible in its doc but withheld by the store (e.g. an index flag).
  const FLAG_DOCS = [...DOCS, doc('flagged.md', 'lantern ledger', 'Lantern oil ledger', 'lantern wicks')];
  const WITHHELD = new Set(['flagged.md']);

  it('buildProbeIndex excludes ids passed as withheld', () => {
    const ix = buildProbeIndex(FLAG_DOCS, WITHHELD);
    expect(ix.docs.map((d) => d.id)).not.toContain('flagged.md');
    expect(ix.df.get('lantern')).toBeUndefined();
  });

  it('drops a mixed finding that names a memory withheld only by withheldIds', () => {
    const ix = buildProbeIndex(FLAG_DOCS, WITHHELD);
    const r = rec(1, [
      finding('f1', 'a.md duplicates flagged.md', ['a.md', 'flagged.md']),
      finding('f2', 'Barometer feed overlaps the lantern ledger', ['a.md', 'flagged.md'], 'see flagged'),
      finding('f3', 'Barometer memory is stale', ['a.md']),
    ], [note('a.md', 'barometer station feed', 'x'), note('flagged.md', 'lantern ledger', 'y')]);
    const { probes } = buildFindingProbes([r], ix, undefined, WITHHELD);
    expect(probes.map((p) => p.question)).toEqual(['Barometer memory is stale. detail text']);
    expect(probes.flatMap((p) => p.expected)).not.toContain('flagged.md');
    for (const p of probes) expect(p.question.toLowerCase()).not.toMatch(/flagged|lantern ledger/);
  });

  it('drops a finding whose text quotes a withheld memory it does not list', () => {
    const r = rec(1, [finding('f1', 'Barometer feed copies flagged.md', ['a.md'])]);
    const ix = buildProbeIndex(FLAG_DOCS, WITHHELD);
    expect(buildFindingProbes([r], ix, undefined, WITHHELD).probes).toEqual([]);
    // Without the store's withheld ids the same finding is an ordinary probe.
    expect(buildFindingProbes([r], buildProbeIndex(FLAG_DOCS)).probes.map((p) => p.expected)).toEqual([['a.md']]);
  });
});

describe('commit probes', () => {
  it('expects memories that mention a touched path', () => {
    const ps = buildCommitProbes([{ subject: 'refactor the countdown loop', files: ['src/kitchen/timer-core.ts'] }], IDX);
    expect(ps).toHaveLength(1);
    expect(ps[0].expected).toEqual(['c.md']);
    expect(ps[0].question).toBe('refactor the countdown loop');
    expect(ps[0].anchors).toContain('timer-core');
  });

  it('skips short generic base names, unmatched files and withheld subjects or paths', () => {
    const ps = buildCommitProbes([
      { subject: 'bump', files: ['index.ts'] },
      { subject: 'unrelated', files: ['src/other/thing.ts'] },
      { subject: 'rotate credential', files: ['src/kitchen/timer-core.ts'] },
      { subject: 'touch env', files: ['.env', 'src/kitchen/timer-core.ts'] },
    ], IDX);
    expect(ps).toEqual([]);
  });
});

describe('commit probes: base-name boundaries and generic names', () => {
  const docs = [
    doc('g1.md', 'agents', 'agent layout', 'copy the template to dir/agent.md and edit'),
    doc('g2.md', 'schemas', 'schema notes', 'the xschema.ts loader and tidepool-gauge.tsx widget'),
    doc('g3.md', 'gauges', 'gauge notes', 'the parser lives in `tidepool-gauge.ts` now'),
    doc('g4.md', 'ignore', 'ignore notes', 'add the cache dir to .gitignore'),
  ];
  const ix = buildProbeIndex(docs);
  it('never labels by a generic base name, even one only a single memory mentions', () => {
    expect(buildCommitProbes([
      { subject: 'tune the agent', files: ['.claude/agents/foo/agent.md'] },
      { subject: 'ignore build output', files: ['.gitignore'] },
      { subject: 'index barrel', files: ['src/x/index.ts'] },
    ], ix)).toEqual([]);
  });
  it('matches a base name only as a whole path segment', () => {
    // xschema.ts is mentioned, but a commit touching schema-ish names must not borrow it.
    expect(buildCommitProbes([{ subject: 'add loader', files: ['src/y/chema.ts'] }], ix)).toEqual([]);
    // tidepool-gauge.ts after a backtick labels g3; g2 only has tidepool-gauge.tsx.
    expect(buildCommitProbes([{ subject: 'gauge fix', files: ['src/z/tidepool-gauge.ts'] }], ix).map((p) => p.expected)).toEqual([['g3.md']]);
  });
  it('treats a slash or a space before the base name as a boundary', () => {
    const d2 = [doc('h1.md', 'a', 'a', 'see tools/brewlog-parser.ts'), doc('h2.md', 'b', 'b', 'see brewlog-parser.ts here'), doc('h3.md', 'c', 'c', 'see xbrewlog-parser.ts')];
    expect(buildCommitProbes([{ subject: 'fix brew', files: ['lib/brewlog-parser.ts'] }], buildProbeIndex(d2), { maxBasenameDf: 3 }).map((p) => p.expected)).toEqual([['h1.md', 'h2.md']]);
  });
});

describe('commit probes: base names and caps', () => {
  const docs = [
    doc('m1.md', 'one', 'first', 'mentions brewlog-parser.ts here and shared-helper.ts'),
    doc('m2.md', 'two', 'second', 'also shared-helper.ts'),
    doc('m3.md', 'three', 'third', 'unrelated'),
  ];
  const ix = buildProbeIndex(docs);
  it('labels by a base name mentioned by exactly one memory', () => {
    const ps = buildCommitProbes([{ subject: 'fix parsing', files: ['tools/deep/brewlog-parser.ts'] }], ix);
    expect(ps.map((p) => p.expected)).toEqual([['m1.md']]);
  });
  it('does not label by a base name more than maxBasenameDf memories mention', () => {
    expect(buildCommitProbes([{ subject: 'tweak helper', files: ['lib/shared-helper.ts'] }], ix)).toEqual([]);
    expect(buildCommitProbes([{ subject: 'tweak helper', files: ['lib/shared-helper.ts'] }], ix, { maxBasenameDf: 2 }).map((p) => p.expected)).toEqual([['m1.md', 'm2.md']]);
  });
  it('keeps at most maxPerTarget probes per expected set, first in input order', () => {
    const commits = ['a one', 'b two', 'c three'].map((subject) => ({ subject, files: ['x/brewlog-parser.ts'] }));
    expect(buildCommitProbes(commits, ix, { maxPerTarget: 2 }).map((p) => p.question)).toEqual(['a one', 'b two']);
  });
});

describe('self probes', () => {
  it('one probe per non-withheld memory with a description', () => {
    const ps = buildSelfProbes(DOCS, IDX);
    expect(ps.map((p) => p.expected[0])).toEqual(['a.md', 'b.md', 'c.md']);
  });
});

function probe(question: string, expected: string[], anchors: string[] = [], source: Probe['source'] = 'session'): Probe {
  return { id: source + ':' + question, question, expected, source, anchors };
}

describe('evaluateProbeSet', () => {
  it('counts a hit when an expected memory is within k, with MRR', () => {
    // zephyr ties a.md and c.md at score 1; ties break by id, so c.md is rank 2.
    const ps = [probe('zephyr', ['c.md'])];
    expect(evaluateProbeSet(ps, IDX, 1).bySource[0].all).toMatchObject({ probes: 1, answered: 0, rate: 0, mrr: 0 });
    expect(evaluateProbeSet(ps, IDX, 2).bySource[0].all).toMatchObject({ probes: 1, answered: 1, rate: 1, mrr: 0.5 });
  });

  it('masked rate removes the anchor terms and can only be lower here', () => {
    const ps = [probe('barometer gusts', ['a.md'], ['barometer']), probe('barometer readings', ['a.md'], ['barometer'])];
    const s = evaluateProbeSet(ps, IDX, 5).bySource[0];
    expect(s.all.rate).toBe(1);
    expect(s.all.maskedAnswered).toBe(1);
    expect(s.all.maskedRate).toBe(0.5);
    const only = evaluateProbeSet([probe('barometer', ['a.md'], ['barometer'])], IDX, 5).bySource[0];
    expect(only.emptyMasked).toBe(1);
    expect(only.all.maskedRate).toBe(0);
  });

  it('reports every source, empty ones with null rates, and drops probes with no live expected id', () => {
    const r = evaluateProbeSet([probe('barometer', ['a.md']), probe('anything', ['gone.md']), probe('quokka', ['w.md'])], DOCS, 5);
    expect(r.bySource.map((s) => s.source)).toEqual(['session', 'finding', 'commit', 'self']);
    expect(r.bySource[1].all).toEqual({ probes: 0, answered: 0, rate: null, maskedAnswered: 0, maskedRate: null, mrr: null });
    expect(r.dropped).toBe(2);
    expect(r.docs).toBe(3);
    expect(r.overall.all.probes).toBe(1);
  });

  it('the held-out split is deterministic, order-independent and partitions the probes', () => {
    const ps = Array.from({ length: 40 }, (_, i) => probe('barometer case ' + i, ['a.md', 't' + i + '.md']));
    const a = evaluateProbeSet(ps, IDX, 5);
    const b = evaluateProbeSet([...ps].reverse(), IDX, 5);
    expect(b).toEqual(a);
    const s = a.bySource[0];
    expect(s.dev.probes + s.heldOut.probes).toBe(40);
    expect(s.heldOut.probes).toBeGreaterThan(0);
    expect(s.dev.probes).toBeGreaterThan(0);
    expect(isHeldOut({ expected: ['c.md', 'a.md'] })).toBe(isHeldOut({ expected: ['a.md', 'c.md'] }));
    expect(evaluateProbeSet(ps, IDX, 5, { heldOutPct: 0 }).bySource[0].heldOut.probes).toBe(0);
    expect(evaluateProbeSet(ps, IDX, 5, { heldOutPct: 100 }).bySource[0].heldOut.probes).toBe(40);
  });
});

describe('buildAllProbes and markdown', () => {
  it('combines the sources and renders no withheld or home-path text', () => {
    const { index, probes } = buildAllProbes({
      docs: DOCS,
      signals: [sig('correction', 'barometer drift at /home/alice/x')],
      records: [rec(1, [finding('f1', 'Kitchen timer duplicated', ['c.md'])])],
      commits: [{ subject: 'refactor countdown', files: ['src/kitchen/timer-core.ts'] }],
    });
    expect(new Set(probes.map((p) => p.source))).toEqual(new Set(['session', 'finding', 'commit', 'self']));
    const md = formatProbeMarkdown(evaluateProbeSet(probes, index, 5));
    expect(md).toContain('| session | 1 |');
    expect(md).not.toMatch(/quokka|\/home\//);
    expect(JSON.stringify(probes)).not.toMatch(/quokka|w\.md|\/home\//);
  });
});
