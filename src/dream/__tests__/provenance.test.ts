import { describe, it, expect } from 'vitest';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseMemoryDoc } from '../memory-docs.js';
import { parseTraceEvents, gatherTraceEvents, memoryBasename, memoryFilesInCommand, projectSlugFor, type TraceEvent } from '../trace-events.js';
import { recoverEdgesFromTraces, scoreAgainstLinks, phaseProvenance, analyzeProvenance, sweepSessions } from '../provenance.js';
import type { MemoryDoc } from '../types.js';

const NOW = Date.parse('2026-06-01T00:00:00Z');
const T0 = Date.parse('2026-05-01T10:00:00Z');
const MIN = 60_000;
const SLUG = '-repo-proj';
const MEM = '/home/someone/.claude/projects/' + SLUG + '/memory/';

function doc(id: string, body = 'Body.', description = 'desc of ' + id): MemoryDoc {
  const raw = '---\nname: ' + id.replace(/\.md$/, '') + '\ndescription: "' + description + '"\ntype: project\n---\n\n' + body + '\n';
  return parseMemoryDoc(id, raw, NOW);
}

function ev(sessionId: string, minute: number, tool: TraceEvent['tool'], memoryFile: string): TraceEvent {
  return { sessionId, t: T0 + minute * MIN, tool, memoryFile };
}

function line(t: number, tool: string, field: 'file' | 'cmd', value: string): string {
  return JSON.stringify({ t: new Date(t).toISOString(), tool, [field]: value });
}

describe('trace-events parsing', () => {
  it('keeps only .md files directly inside a memory dir, as basenames', () => {
    expect(memoryBasename(MEM + 'feedback_a.md')).toBe('feedback_a.md');
    expect(memoryBasename('~/.claude/projects/' + SLUG + '/memory/b.md')).toBe('b.md');
    expect(memoryBasename('/repo/.claude/memory/c.md')).toBe('c.md');
    expect(memoryBasename('/repo/src/memory/service.ts')).toBeNull();
    expect(memoryBasename('/repo/src/memory/notes.md')).toBeNull();
    expect(memoryBasename(MEM + 'sub/d.md')).toBeNull();
  });

  it('filters by project slug when given', () => {
    expect(memoryBasename(MEM + 'a.md', SLUG)).toBe('a.md');
    expect(memoryBasename('/home/x/.claude/projects/-other/memory/a.md', SLUG)).toBeNull();
    expect(projectSlugFor('/repo/proj')).toBe('-repo-proj');
  });

  it('drops withheld names, including with _ and - as separators', () => {
    expect(memoryBasename(MEM + 'user_private-origins.md')).toBeNull();
    expect(memoryBasename(MEM + 'ftp-pass-quote.md')).toBeNull();
    expect(memoryBasename(MEM + 'center-camp.md')).toBeNull();
  });

  it('parses Read/Write/Edit and Bash lines, skipping junk', () => {
    const raw = [
      line(T0, 'Read', 'file', MEM + 'a.md'),
      'not json',
      JSON.stringify({ t: 'garbage', tool: 'Read', file: MEM + 'a.md' }),
      line(T0 + MIN, 'Edit', 'file', MEM + 'b.md'),
      line(T0 + 2 * MIN, 'Read', 'file', '/repo/src/memory/pg-store.ts'),
      line(T0 + 3 * MIN, 'Bash', 'cmd', 'cat ' + MEM + 'c.md | head; grep x ' + MEM + 'c.md ' + MEM + 'MEMORY.md'),
      line(T0 + 4 * MIN, 'Grep', 'file', MEM + 'a.md'),
    ].join('\n');
    const out = parseTraceEvents('s1', raw);
    expect(out).toEqual([
      { sessionId: 's1', t: T0, tool: 'Read', memoryFile: 'a.md' },
      { sessionId: 's1', t: T0 + MIN, tool: 'Edit', memoryFile: 'b.md' },
      { sessionId: 's1', t: T0 + 3 * MIN, tool: 'Bash', memoryFile: 'c.md' },
      { sessionId: 's1', t: T0 + 3 * MIN, tool: 'Bash', memoryFile: 'MEMORY.md' },
    ]);
    expect(parseTraceEvents('s1', raw, { includeBash: false }).map((e) => e.tool)).toEqual(['Read', 'Edit']);
    for (const e of out) expect(e.memoryFile).not.toMatch(/\//);
  });

  it('extracts memory files from a command', () => {
    expect(memoryFilesInCommand('ls ' + MEM + '*.md')).toEqual([]);
    expect(memoryFilesInCommand('head ' + MEM + 'x.md ' + MEM + 'secret-token.md')).toEqual(['x.md']);
  });

  it('gathers only tool-trace files, with the session id from the name', () => {
    const dir = mkdtempSync(join(tmpdir(), 'trace-events-'));
    try {
      writeFileSync(join(dir, '2026-05-01-x.tool-trace.jsonl'), line(T0, 'Write', 'file', MEM + 'a.md') + '\n');
      writeFileSync(join(dir, '2026-05-01-x.jsonl'), line(T0, 'Write', 'file', MEM + 'z.md') + '\n');
      expect(gatherTraceEvents(dir)).toEqual([{ sessionId: '2026-05-01-x', t: T0, tool: 'Write', memoryFile: 'a.md' }]);
      expect(gatherTraceEvents(join(dir, 'missing'))).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('recoverEdgesFromTraces', () => {
  const ids = ['a.md', 'b.md', 'c.md', 'd.md', 'MEMORY.md'];

  it('makes M derive-from P when P was read before M was written in the same session', () => {
    const out = recoverEdgesFromTraces([ev('s1', 0, 'Read', 'b.md'), ev('s1', 5, 'Write', 'a.md')], ids);
    expect(out).toEqual([{ from: 'a.md', to: 'b.md', kind: 'derives-from', sessions: 1, writes: 1, score: 1, sessionIds: ['s1'] }]);
  });

  it('ignores reads after the write, reads in other sessions, self-reads and MEMORY.md', () => {
    const out = recoverEdgesFromTraces([
      ev('s1', 0, 'Read', 'a.md'),
      ev('s1', 0, 'Read', 'MEMORY.md'),
      ev('s1', 5, 'Edit', 'a.md'),
      ev('s1', 6, 'Read', 'c.md'),
      ev('s2', 1, 'Read', 'd.md'),
    ], ids);
    expect(out).toEqual([]);
  });

  it('applies the window: a read 31 minutes before is not a premise at the 30-minute default', () => {
    const events = [ev('s1', 0, 'Read', 'b.md'), ev('s1', 31, 'Write', 'a.md')];
    expect(recoverEdgesFromTraces(events, ids)).toEqual([]);
    expect(recoverEdgesFromTraces(events, ids, { windowMs: 60 * MIN })).toHaveLength(1);
  });

  it('does not count Bash reads as premises by default, and never Bash as a write', () => {
    const events = [ev('s1', 0, 'Bash', 'b.md'), ev('s1', 1, 'Write', 'a.md'), ev('s1', 2, 'Read', 'c.md'), ev('s1', 3, 'Bash', 'd.md')];
    expect(recoverEdgesFromTraces(events, ids)).toEqual([]);
    expect(recoverEdgesFromTraces(events, ids, { premiseTools: ['Read', 'Bash'] }).map((c) => c.to)).toEqual(['b.md']);
  });

  it('counts a memory written earlier in the same session as a premise by default (write chains)', () => {
    const events = [ev('s1', 0, 'Write', 'b.md'), ev('s1', 5, 'Write', 'a.md')];
    expect(recoverEdgesFromTraces(events, ids).map((c) => [c.from, c.to])).toEqual([['a.md', 'b.md']]);
    expect(recoverEdgesFromTraces(events, ids, { premiseTools: ['Read'] })).toEqual([]);
  });

  it('weights by specificity and sums over sessions, strongest first', () => {
    // s1: a written after reading b and c (each 1/2). s2: a written after reading b only (1).
    const out = recoverEdgesFromTraces([
      ev('s1', 0, 'Read', 'b.md'), ev('s1', 1, 'Read', 'c.md'), ev('s1', 2, 'Write', 'a.md'), ev('s1', 3, 'Edit', 'a.md'),
      ev('s2', 0, 'Read', 'b.md'), ev('s2', 1, 'Edit', 'a.md'),
    ], ids);
    expect(out.map((c) => [c.from, c.to, c.sessions, c.writes, c.score])).toEqual([
      ['a.md', 'b.md', 2, 3, 1.5],
      ['a.md', 'c.md', 1, 2, 0.5],
    ]);
    expect(recoverEdgesFromTraces([ev('s1', 0, 'Read', 'b.md'), ev('s1', 1, 'Write', 'a.md')], ids, { minSessions: 2 })).toEqual([]);
  });

  it('skips bulk-read sweep sessions', () => {
    const events = [ev('s1', 0, 'Read', 'b.md'), ev('s1', 0, 'Read', 'c.md'), ev('s1', 1, 'Write', 'a.md')];
    expect(sweepSessions(events, 1)).toEqual(['s1']);
    expect(recoverEdgesFromTraces(events, ids, { sweepReadLimit: 1 })).toEqual([]);
  });
});

describe('scoreAgainstLinks', () => {
  const cands = [{ from: 'a', to: 'b' }, { from: 'a', to: 'c' }, { from: 'd', to: 'e' }];
  const gold = [{ from: 'b', to: 'a' }, { from: 'a', to: 'f' }, { from: 'g', to: 'h' }];

  it('matches unordered pairs by default', () => {
    expect(scoreAgainstLinks(cands, gold)).toEqual({ predicted: 3, gold: 3, tp: 1, fp: 2, fn: 2, precision: 1 / 3, recall: 1 / 3, f1: 1 / 3 });
  });

  it('matches ordered pairs when directed', () => {
    const s = scoreAgainstLinks(cands, gold, { directed: true });
    expect([s.tp, s.precision, s.recall, s.f1]).toEqual([0, 0, 0, 0]);
  });

  it('restricts to pairs touching a set, and to known memory ids', () => {
    const r = scoreAgainstLinks(cands, gold, { restrictTo: ['a'] });
    expect([r.predicted, r.gold, r.tp, r.precision, r.recall, r.f1]).toEqual([2, 2, 1, 0.5, 0.5, 0.5]);
    const m = scoreAgainstLinks(cands, gold, { memoryIds: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] });
    expect([m.gold, m.tp]).toEqual([2, 1]);
    expect(m.precision).toBeCloseTo(1 / 3);
    expect(m.recall).toBeCloseTo(0.5);
    expect(m.f1).toBeCloseTo(0.4);
  });

  it('returns zeros, not NaN, on empty input', () => {
    expect(scoreAgainstLinks([], [])).toEqual({ predicted: 0, gold: 0, tp: 0, fp: 0, fn: 0, precision: 0, recall: 0, f1: 0 });
  });
});

describe('phaseProvenance', () => {
  const docs = [
    doc('a.md', 'See [[b]].'),
    doc('b.md'),
    doc('c.md'),
    doc('d.md'),
    doc('user_private-thing.md', 'Never shown.'),
    doc('e.md', 'Body.', 'credential notes'),
  ];
  const events = [
    // a written after reading b (linked) and c (not linked)
    ev('s1', 0, 'Read', 'b.md'), ev('s1', 1, 'Read', 'c.md'), ev('s1', 2, 'Edit', 'a.md'),
    // d written after reading the withheld docs: no edge may surface
    ev('s2', 0, 'Read', 'user_private-thing.md'), ev('s2', 0, 'Read', 'e.md'), ev('s2', 1, 'Write', 'd.md'),
  ];

  it('is the NREM provenance phase', () => {
    const p = phaseProvenance({ docs, events });
    expect(p.id).toBe('provenance');
    expect(p.stage).toBe('NREM');
  });

  it('suggests only candidates with no link between the pair', () => {
    const p = phaseProvenance({ docs, events });
    const sug = p.findings.filter((f) => f.severity === 'review');
    expect(sug).toHaveLength(1);
    expect(sug[0].memoryIds).toEqual(['a.md', 'c.md']);
    expect(sug[0].evidence).toEqual(['session s1']);
  });

  it('scores 1 of 2 candidates against the single link: P 0.5, R 1, F1 2/3', () => {
    const a = analyzeProvenance({ docs, events });
    expect([a.traced.predicted, a.traced.gold, a.traced.tp]).toEqual([2, 1, 1]);
    expect(a.traced.f1).toBeCloseTo(2 / 3);
    expect(phaseProvenance({ docs, events }).stats['F1 (traced)']).toBe('66.7%');
  });

  it('reports visible memories never read as one delivery-gap finding', () => {
    const p = phaseProvenance({ docs, events });
    const gap = p.findings.filter((f) => /never read/.test(f.title));
    expect(gap).toHaveLength(1);
    expect(gap[0].memoryIds).toEqual(['a.md', 'd.md']);
    expect(gap[0].severity).toBe('info');
  });

  it('never names a withheld memory anywhere in the phase', () => {
    const s = JSON.stringify(phaseProvenance({ docs, events, withheldIds: new Set(['c.md']) }));
    expect(s).not.toMatch(/private|credential|e\.md|c\.md/);
  });

  it('keeps withheld session ids out of evidence', () => {
    const p = phaseProvenance({ docs, events: events.map((e) => (e.sessionId === 's1' ? { ...e, sessionId: 'fox-companies-plan' } : e)) });
    const sug = p.findings.filter((f) => f.severity === 'review');
    expect(sug[0].evidence).toEqual([]);
    expect(JSON.stringify(p)).not.toMatch(/fox-companies/);
  });

  it('lists ten suggestions in score order and summarises the rest in one info finding', () => {
    const ps = Array.from({ length: 12 }, (_, i) => 'p' + String(i + 1).padStart(2, '0') + '.md');
    const many = [doc('w.md'), ...ps.map((p) => doc(p))];
    // p01 gets two sessions (score 2), the others one each (score 1, ordered by id).
    const evs = [
      ...ps.flatMap((p, i) => [ev('s' + i, 0, 'Read', p), ev('s' + i, 1, 'Write', 'w.md')]),
      ev('extra', 0, 'Read', 'p01.md'), ev('extra', 1, 'Edit', 'w.md'),
    ];
    const p = phaseProvenance({ docs: many, events: evs });
    const review = p.findings.filter((f) => f.severity === 'review');
    expect(review.map((f) => f.memoryIds[1])).toEqual(ps.slice(0, 10));
    const rest = p.findings.find((f) => /weaker candidate/.test(f.title));
    expect(rest?.title).toBe('2 weaker candidate edges not listed');
    expect(rest?.memoryIds).toEqual(['p11.md', 'p12.md', 'w.md']);
  });

  it('adds no delivery-gap finding when there are no traces', () => {
    const p = phaseProvenance({ docs, events: [] });
    expect(p.findings).toEqual([]);
    expect(p.stats['F1 (traced)']).toBe('0.0%');
  });
});
