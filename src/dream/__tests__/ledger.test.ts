import { describe, it, expect } from 'vitest';
import {
  AUTOMATIC_LABELS,
  isAutomatic,
  outcomeOf,
  parseLedgerSignals,
  buildLedger,
  summarizeLedger,
  phaseLedger,
  countTraceCalls,
  type LedgerSignal,
  type LedgerTraceEvent,
} from '../ledger.js';

const NOW = Date.parse('2026-12-09T00:00:00Z');
const T = (h: number) => NOW - 100 * 3_600_000 + h * 3_600_000;

const sig = (sessionId: string, h: number, kind: string, label: string): LedgerSignal => ({ sessionId, t: T(h), kind, label });
const ev = (sessionId: string, h: number, tool: string, memoryFile?: string): LedgerTraceEvent => ({ sessionId, t: T(h), tool, memoryFile });

describe('automatic labels', () => {
  it('matches the hook labels, singular and plural bursts, any cascade length', () => {
    expect(isAutomatic({ kind: 'friction', label: 'Write without prior Read' })).toBe(true);
    expect(isAutomatic({ kind: 'friction', label: 'Edit without prior Read' })).toBe(true);
    expect(isAutomatic({ kind: 'friction', label: 'Read→Edit cascade ×17 on same file' })).toBe(true);
    expect(isAutomatic({ kind: 'win', label: '1 parallel tool burst detected' })).toBe(true);
    expect(isAutomatic({ kind: 'win', label: '25 parallel tool bursts detected' })).toBe(true);
  });
  it('does not match hand-written labels that mention the same words', () => {
    expect(isAutomatic({ kind: 'win', label: 'parallel tool bursts detected and the build cut to 4 minutes' })).toBe(false);
    expect(isAutomatic({ kind: 'win', label: 'idempotent pipeline' })).toBe(false);
    // kind matters: a burst label under another kind is not the hook's label
    expect(isAutomatic({ kind: 'decision', label: '3 parallel tool bursts detected' })).toBe(false);
  });
  it('lists four label families', () => {
    expect(AUTOMATIC_LABELS).toHaveLength(4);
  });
});

describe('outcomeOf', () => {
  it('is neutral for a session with only automatic wins and friction', () => {
    const s = [sig('a', 1, 'win', '9 parallel tool bursts detected'), sig('a', 2, 'friction', 'Write without prior Read')];
    expect(outcomeOf(s)).toBe('neutral');
  });
  it('counts a ship as success', () => {
    expect(outcomeOf([sig('a', 1, 'ship', 'v1.2 shipped')])).toBe('success');
  });
  it('counts a hand-written win as success', () => {
    expect(outcomeOf([sig('a', 1, 'win', 'fresh-repo demo worked')])).toBe('success');
  });
  it('is failure when corrections and gaps outnumber hand-written wins, ignoring automatic wins', () => {
    const s = [
      sig('a', 1, 'correction', 'branch rule: dev not main'),
      sig('a', 2, 'gap', 'no batch rewriter'),
      sig('a', 3, 'win', 'demo worked'),
      sig('a', 4, 'win', '5 parallel tool bursts detected'),
      sig('a', 5, 'win', '6 parallel tool bursts detected'),
    ];
    expect(outcomeOf(s)).toBe('failure');
  });
  it('ignores decisions and other kinds', () => {
    expect(outcomeOf([sig('a', 1, 'decision', 'use SQLite'), sig('a', 2, 'checkpoint', 'pass 1')])).toBe('neutral');
  });
});

describe('parseLedgerSignals', () => {
  it('keeps ship events and skips malformed lines', () => {
    const raw = [
      '{"t":"2026-05-21T01:51:03.508Z","kind":"ship","label":"v1 shipped"}',
      'not json',
      '{"t":"2026-05-21T01:52:00Z","kind":"win"}',
      '{"t":"bad","kind":"gap","label":"x"}',
      '{"t":1000,"kind":"gap","label":"no skill"}',
    ].join('\n');
    const out = parseLedgerSignals('s1', raw);
    expect(out.map((s) => s.kind)).toEqual(['ship', 'gap']);
    expect(out[0].t).toBe(Date.parse('2026-05-21T01:51:03.508Z'));
  });
});

describe('buildLedger', () => {
  const signals = [
    sig('s1', 1, 'win', '3 parallel tool bursts detected'),
    sig('s2', 2, 'ship', 'shipped'),
    sig('s2', 2, 'correction', 'fix'),
    sig('s3', 3, 'gap', 'missing'),
  ];
  const trace = [
    ev('s1.tool-trace', 1, 'Read', 'feedback_a.md'),
    ev('s1.tool-trace', 1.1, 'Read', 'MEMORY.md'),
    ev('s1.tool-trace', 1.2, 'Bash'),
    ev('s2', 2, 'Read', 'feedback_b.md'),
    ev('s2', 2.1, 'Write', 'feedback_b.md'),
    ev('s2', 2.2, 'Edit', 'MEMORY.md'),
    ev('s2', 2.3, 'Bash', 'feedback_c.md'),
    ev('s4', 4, 'Write', 'project_new.md'),
    ev('s4', 4.1, 'Read', 'MEMORY.md'),
    ev('s5', 200, 'Read', 'feedback_a.md'), // after now
  ];
  const rows = buildLedger(signals, trace, { now: NOW });

  it('joins streams and traces by stem, sorted by start, ignoring events after now', () => {
    expect(rows.map((r) => r.sessionId)).toEqual(['s1', 's2', 's3', 's4']);
  });
  it('fills the four columns', () => {
    const s1 = rows[0];
    expect(s1.stored.files).toEqual([]);
    expect(s1.delivered).toEqual({ files: ['feedback_a.md'], rawFiles: ['feedback_a.md'], reads: 1, indexReads: 1, otherTouches: 0 });
    expect(s1.work).toEqual({ toolCalls: 3 });
    expect(s1.outcome.strict).toBe('neutral');
    expect(s1.outcome.legacy).toBe('success');
    const s2 = rows[1];
    expect(s2.stored.files).toEqual(['MEMORY.md', 'feedback_b.md']);
    // reading a file the session itself writes is not a delivery
    expect(s2.delivered!.files).toEqual([]);
    expect(s2.delivered!.rawFiles).toEqual(['feedback_b.md']);
    expect(s2.delivered!.otherTouches).toBe(1);
    // one ship vs one correction: not outnumbered, so success
    expect(s2.outcome.strict).toBe('success');
    const s3 = rows[2];
    expect(s3.hasTrace).toBe(false);
    expect(s3.delivered).toBeNull();
    expect(s3.work).toBeNull();
    expect(s3.outcome.strict).toBe('failure');
    expect(rows[3].hasStream).toBe(false);
  });
  it('summarizes over streams for outcome and traced sessions for delivery', () => {
    const s = summarizeLedger(rows);
    expect(s.streams).toBe(3);
    expect(s.traced).toBe(3);
    expect(s.withOutcome).toBe(2);
    expect(s.outcomeShare).toBeCloseTo(2 / 3);
    expect(s.inflated).toBe(1);
    expect(s.deliveriesPerSession).toBeCloseTo(1 / 3);
    expect(s.storingSessions).toBe(2);
    expect(s.storeWithoutRead).toBe(2); // s2 read only its own file, s4 read only MEMORY.md
    expect(s.storeWithoutRawRead).toBe(0);
  });
  it('leaves out excluded sessions', () => {
    const r = buildLedger(signals, [...trace, ev('current', 5, 'Read', 'feedback_z.md')], { now: NOW, excludeSessionIds: new Set(['current']) });
    expect(r.map((x) => x.sessionId)).toEqual(['s1', 's2', 's3', 's4']);
  });
  it('reports the median and the count of sessions with a delivery', () => {
    const s = summarizeLedger(rows);
    expect(s.medianDeliveries).toBe(0);
    expect(s.sessionsWithDelivery).toBe(1);
  });
  it('takes work and the traced set from toolCalls when trace events hold only memory touches', () => {
    const memOnly = [ev('s1', 1, 'Read', 'feedback_a.md')];
    const r = buildLedger([], memOnly, { now: NOW, toolCalls: new Map([['s1', 40], ['s9.tool-trace', 12]]) });
    expect(r.map((x) => x.sessionId)).toEqual(['s1', 's9']);
    expect(r[0].work).toEqual({ toolCalls: 40 });
    expect(r[1].hasTrace).toBe(true);
    expect(r[1].work).toEqual({ toolCalls: 12 });
    expect(r[1].delivered!.files).toEqual([]);
    expect(summarizeLedger(r).deliveriesPerSession).toBeCloseTo(0.5);
  });
  it('a recorded outcome (observe.mjs end) wins over the strict heuristic', () => {
    // Spec: gatherSessions and the ledger agree; a hand-recorded outcome is authoritative for its session.
    const ss = [sig('r1', 1, 'correction', 'user corrected the path'), sig('r2', 1, 'decision', 'chose A')];
    const base = buildLedger(ss, [], { now: NOW });
    expect(base.find((x) => x.sessionId === 'r1')!.outcome).toMatchObject({ strict: 'failure', recorded: false });
    const r = buildLedger(ss, [], { now: NOW, recordedOutcomes: new Map([['r1', 'success' as const], ['r2.jsonl', 'failure' as const]]) });
    expect(r.find((x) => x.sessionId === 'r1')!.outcome).toMatchObject({ strict: 'success', recorded: true });
    expect(r.find((x) => x.sessionId === 'r2')!.outcome).toMatchObject({ strict: 'failure', recorded: true });
  });
  it('counts tool calls in a raw trace', () => {
    expect(countTraceCalls('{"t":"x","tool":"Read"}\nbad\n{"t":"y"}\n\n{"tool":"Bash"}\n')).toBe(2);
  });
  it('is empty-safe', () => {
    const s = summarizeLedger([]);
    expect(s.outcomeShare).toBe(0);
    expect(s.deliveriesPerSession).toBe(0);
    const p = phaseLedger({ signals: [], trace: [], now: NOW });
    expect(p.findings).toEqual([]);
    for (const v of Object.values(p.stats)) expect(String(v)).not.toMatch(/NaN|null|undefined/);
  });
});

describe('phaseLedger', () => {
  const signals = [
    sig('s1', 1, 'win', '2 parallel tool bursts detected'),
    sig('s2', 2, 'ship', 'shipped'),
    ...Array.from({ length: 20 }, (_, i) => sig('n' + i, 3 + i, 'friction', 'Write without prior Read')),
    sig('fox-companies-plan', 30, 'ship', 'x'),
  ];
  const trace = [
    ev('s1', 1, 'Write', 'feedback_ftp-pass.md'),
    ev('s1', 1.1, 'Write', 'feedback_visible.md'),
    ev('s1', 1.2, 'Read', '/home/someone/.claude/projects/p/memory/feedback_secret-key.md'),
    ev('fox-companies-plan', 30, 'Write', 'project_plan.md'),
  ];
  const p = phaseLedger({ signals, trace, now: NOW, withheldIds: new Set(['project_plan.md']) });

  it('is the REM ledger phase with the specified stats', () => {
    expect(p.id).toBe('ledger');
    expect(p.stage).toBe('REM');
    expect(p.stats.streams).toBe(23);
    // s2 and the withheld session ship: 2 of 23
    expect(p.stats['outcome share']).toBe('8.7%');
    expect(p.stats['deliveries/session']).toBe('0.50');
    // s1 read a memory file it did not write; the withheld session read nothing
    expect(p.stats['store without other-memory read']).toBe(1);
    expect(p.stats['store without any read']).toBe(1);
    expect(p.stats['hard outcomes']).toBe(2);
  });
  it('flags outcome coverage under 10% for attention', () => {
    const f = p.findings.find((x) => x.title.startsWith('Outcome coverage'));
    expect(f?.severity).toBe('attention');
  });
  it('marks coverage above 10% but with too few failures for review, not as dense enough', () => {
    const many = Array.from({ length: 10 }, (_, i) => sig('w' + i, i, 'win', 'demo ' + i + ' worked'));
    const q = phaseLedger({ signals: many, trace: [], now: NOW });
    const f = q.findings.find((x) => x.title.startsWith('Outcome coverage'))!;
    expect(f.severity).toBe('review');
    expect(f.action).not.toMatch(/dense enough/);
    const withFailures = [...many, ...Array.from({ length: 10 }, (_, i) => sig('f' + i, 20 + i, 'gap', 'missing ' + i))];
    const g = phaseLedger({ signals: withFailures, trace: [], now: NOW }).findings.find((x) => x.title.startsWith('Outcome coverage'))!;
    expect(g.severity).toBe('info');
  });
  it('never renders withheld files, withheld sessions or home paths', () => {
    const out = JSON.stringify(p);
    expect(out).not.toMatch(/ftp-pass|secret-key|project_plan|fox-companies|\/home\//);
    expect(out).toContain('feedback_visible.md');
  });
  it('is deterministic', () => {
    expect(JSON.stringify(phaseLedger({ signals: [...signals].reverse(), trace: [...trace].reverse(), now: NOW, withheldIds: new Set(['project_plan.md']) })))
      .toBe(JSON.stringify(p));
  });
});
