/**
 * Tests for memory/worth-report. Expected values come from the definitions in
 * the lifecycle policy (Memory Worth, arXiv 2604.12007: MW = hits+ / (hits+ +
 * hits-), uniform credit 1/k, value class with thetaHigh 0.6, thetaLow 0.4,
 * vMin 10, inclusive bounds) and from the task specification, computed by hand
 * in a comment beside each case. The end-to-end cases use constructed session
 * counts modelled on cases described in the papers (2509.26354 refund bias,
 * 2609.29144 boundary rule); the counts are not numbers from the papers. Tests
 * marked CHOSEN pin behaviour this module chose where the spec is silent.
 */
import { describe, it, expect } from 'vitest';
import {
  worthCounters,
  worthReport,
  WORTH_LOW_ACTION,
  type MemoryWorthEntry,
  type WorthEvent,
  type SessionOutcome,
} from './worth-report.js';

const ev = (sessionId: string, tool: string, memoryFile: string, t = 1000): WorthEvent => ({ sessionId, t, tool, memoryFile });

/** A hand-built entry: overall counters p/n, optional families as [hitsPos, hitsNeg]. */
function entry(p: number, n: number, sessions: number, fams: Record<string, [number, number]> = {}): MemoryWorthEntry {
  const byFamily = new Map<string, { hitsPos: number; hitsNeg: number }>();
  const familySessions = new Map<string, number>();
  for (const [f, [fp, fn]] of Object.entries(fams)) { byFamily.set(f, { hitsPos: fp, hitsNeg: fn }); familySessions.set(f, fp + fn); }
  return { all: { hitsPos: p, hitsNeg: n }, byFamily, sessions, familySessions };
}

/** n sessions named prefix-i, each reading only memoryFile, with the given outcome. */
function soloSessions(prefix: string, n: number, memoryFile: string, outcome: SessionOutcome, events: WorthEvent[], outcomes: Map<string, SessionOutcome>, family?: { map: Map<string, string>; label: string }) {
  for (let i = 0; i < n; i++) {
    const sid = prefix + '-' + String(i).padStart(2, '0');
    events.push(ev(sid, 'Read', memoryFile));
    outcomes.set(sid, outcome);
    if (family) family.map.set(sid, family.label);
  }
}

describe('worthCounters: credit from session reads (2604.12007 uniform credit via lifecycle-policy)', () => {
  it('credits each memory once per session, 1/k over the k distinct memories the session read', () => {
    // s1 (success) reads a twice (Read + Bash) and b once: distinct {a, b}, k = 2, each +0.5 to hitsPos.
    // s2 (failure) reads a: k = 1, a +1 to hitsNeg.
    // a = {0.5, 1}, worth 0.5 / 1.5 = 1/3, sessions 2; b = {0.5, 0}, sessions 1.
    const events = [ev('s1', 'Read', 'a.md'), ev('s1', 'Bash', 'a.md'), ev('s1', 'Read', 'b.md'), ev('s2', 'Read', 'a.md')];
    const outcomes = new Map<string, SessionOutcome>([['s1', 'success'], ['s2', 'failure']]);
    const m = worthCounters(events, outcomes, ['a.md', 'b.md']);
    expect(m.get('a.md')!.all.hitsPos).toBeCloseTo(0.5, 12);
    expect(m.get('a.md')!.all.hitsNeg).toBeCloseTo(1, 12);
    expect(m.get('a.md')!.sessions).toBe(2);
    expect(m.get('b.md')!.all).toEqual({ hitsPos: 0.5, hitsNeg: 0 });
    expect(m.get('b.md')!.sessions).toBe(1);
    const r = worthReport(m).rows.find((x) => x.id === 'a.md')!;
    expect(r.worth).toBeCloseTo(1 / 3, 12);
  });

  it('Write and Edit are not reads, and files that map to no doc id are dropped', () => {
    // s1 success: Write c.md, Edit b.md (not reads), Read unknown.md (no doc), Read a.md: only a, k = 1.
    const events = [ev('s1', 'Write', 'c.md'), ev('s1', 'Edit', 'b.md'), ev('s1', 'Read', 'unknown.md'), ev('s1', 'Read', 'a.md')];
    const m = worthCounters(events, new Map([['s1', 'success']]), ['a.md', 'b.md', 'c.md']);
    expect([...m.keys()]).toEqual(['a.md']);
    expect(m.get('a.md')!.all).toEqual({ hitsPos: 1, hitsNeg: 0 });
  });

  it('neutral and unknown outcomes credit nothing', () => {
    // s1 neutral and s2 (no outcome) read a; s3 success reads b. Only b is credited: {1, 0}.
    const events = [ev('s1', 'Read', 'a.md'), ev('s2', 'Read', 'a.md'), ev('s3', 'Read', 'b.md')];
    const m = worthCounters(events, new Map<string, SessionOutcome>([['s1', 'neutral'], ['s3', 'success']]), ['a.md', 'b.md']);
    expect(m.has('a.md')).toBe(false);
    expect(m.get('b.md')!.all).toEqual({ hitsPos: 1, hitsNeg: 0 });
  });

  it('excludeSessions removes the live dream session and bulk-pass sessions', () => {
    // Three failure sessions read a; two are excluded, so a = {0, 1} from s1 alone.
    const events = [ev('s1', 'Read', 'a.md'), ev('bulk-pass', 'Read', 'a.md'), ev('live-dream', 'Read', 'a.md')];
    const outcomes = new Map<string, SessionOutcome>([['s1', 'failure'], ['bulk-pass', 'failure'], ['live-dream', 'failure']]);
    const m = worthCounters(events, outcomes, ['a.md'], { excludeSessions: new Set(['bulk-pass', 'live-dream']) });
    expect(m.get('a.md')!.all).toEqual({ hitsPos: 0, hitsNeg: 1 });
    expect(m.get('a.md')!.sessions).toBe(1);
  });

  it('maps a trace basename to the doc id that has that basename', () => {
    const m = worthCounters([ev('s1', 'Read', 'feedback_x.md')], new Map([['s1', 'success']]), ['memory/feedback_x.md']);
    expect([...m.keys()]).toEqual(['memory/feedback_x.md']);
  });

  it('never credits a withheld memory, and k counts only visible memories', () => {
    // private_notes.md matches the withheld name pattern; withheldIds withholds b.md.
    // s1 success reads private_notes.md, b.md and a.md: only a is visible, k = 1, a = {1, 0}.
    const events = [ev('s1', 'Read', 'private_notes.md'), ev('s1', 'Read', 'b.md'), ev('s1', 'Read', 'a.md')];
    const m = worthCounters(events, new Map([['s1', 'success']]), ['private_notes.md', 'a.md', 'b.md'], { withheldIds: new Set(['b.md']) });
    expect([...m.keys()]).toEqual(['a.md']);
    expect(m.get('a.md')!.all).toEqual({ hitsPos: 1, hitsNeg: 0 });
  });

  it('counts per task family as well as overall; a session with no family credits the overall counters only', () => {
    // s1 success family A, s2 failure family B, s3 success no family, each reading a alone.
    // all = {2, 1}, sessions 3; A = {1, 0}; B = {0, 1}; one session each.
    const events = [ev('s1', 'Read', 'a.md'), ev('s2', 'Read', 'a.md'), ev('s3', 'Read', 'a.md')];
    const outcomes = new Map<string, SessionOutcome>([['s1', 'success'], ['s2', 'failure'], ['s3', 'success']]);
    const family = new Map([['s1', 'A'], ['s2', 'B']]);
    const a = worthCounters(events, outcomes, ['a.md'], { family }).get('a.md')!;
    expect(a.all).toEqual({ hitsPos: 2, hitsNeg: 1 });
    expect(a.sessions).toBe(3);
    expect(a.byFamily.get('A')).toEqual({ hitsPos: 1, hitsNeg: 0 });
    expect(a.byFamily.get('B')).toEqual({ hitsPos: 0, hitsNeg: 1 });
    expect(a.familySessions?.get('A')).toBe(1);
    expect(a.familySessions?.get('B')).toBe(1);
  });

  it('invariant of uniform credit: total evidence equals credited sessions, total hits+ equals success sessions', () => {
    // s1 success reads a, b, c (1/3 each); s2 failure reads a, b (1/2 each); s3 success reads c; s4 neutral reads a.
    // a = {1/3, 1/2}, b = {1/3, 1/2}, c = {1/3 + 1, 0}. Total evidence 3 (s1, s2, s3); total hits+ 2 (s1, s3).
    const events = Object.freeze([
      ev('s1', 'Read', 'a.md'), ev('s1', 'Read', 'b.md'), ev('s1', 'Bash', 'c.md'),
      ev('s2', 'Read', 'a.md'), ev('s2', 'Read', 'b.md'), ev('s3', 'Read', 'c.md'), ev('s4', 'Read', 'a.md'),
    ]);
    const outcomes = new Map<string, SessionOutcome>([['s1', 'success'], ['s2', 'failure'], ['s3', 'success'], ['s4', 'neutral']]);
    const m = worthCounters(events, outcomes, ['a.md', 'b.md', 'c.md']);
    expect(m.get('a.md')!.all.hitsPos).toBeCloseTo(1 / 3, 12);
    expect(m.get('a.md')!.all.hitsNeg).toBeCloseTo(1 / 2, 12);
    expect(m.get('c.md')!.all.hitsPos).toBeCloseTo(4 / 3, 12);
    const tot = [...m.values()].reduce((s, e) => s + e.all.hitsPos + e.all.hitsNeg, 0);
    const pos = [...m.values()].reduce((s, e) => s + e.all.hitsPos, 0);
    expect(tot).toBeCloseTo(3, 12);
    expect(pos).toBeCloseTo(2, 12);
    expect(worthReport(m).stats['sessions with outcome']).toBe(3);
    expect(events.length).toBe(7);
  });
});

describe('worthReport: classification with WORTH_DEFAULTS (2604.12007, thetaHigh 0.6, thetaLow 0.4, vMin 10)', () => {
  // a 2/8: evidence 10, worth 0.2 < 0.4 -> low-value.  b 8/2: worth 0.8 > 0.6 -> high-value.
  // c 5/5: 0.5 -> mixed.  d 1/1: evidence 2 < 10 -> uncertain.
  // e 4/6: worth exactly 0.4 -> mixed (inclusive).  f 6/4: worth exactly 0.6 -> mixed (inclusive).
  // g 0/9.5: evidence 9.5 < 10 -> uncertain although its worth is 0.
  const counters = new Map<string, MemoryWorthEntry>([
    ['a.md', entry(2, 8, 10)], ['b.md', entry(8, 2, 10)], ['c.md', entry(5, 5, 10)], ['d.md', entry(1, 1, 2)],
    ['e.md', entry(4, 6, 10)], ['f.md', entry(6, 4, 10)], ['g.md', entry(0, 9.5, 19)],
  ]);
  const rep = worthReport(counters);
  const cls = (id: string) => rep.rows.find((r) => r.id === id)!.cls;

  it('classifies each memory with the evidence-gated value class', () => {
    expect(cls('a.md')).toBe('low-value');
    expect(cls('b.md')).toBe('high-value');
    expect(cls('c.md')).toBe('mixed');
    expect(cls('d.md')).toBe('uncertain');
    expect(cls('e.md')).toBe('mixed');
    expect(cls('f.md')).toBe('mixed');
    expect(cls('g.md')).toBe('uncertain');
  });

  it('reports worth, the Beta(1,1) posterior mean, weighted evidence and whole sessions', () => {
    // a: worth 2/10 = 0.2; posterior (1+2)/(2+10) = 0.25; evidence 10; sessions 10. g: sessions 19, evidence 9.5.
    const a = rep.rows.find((r) => r.id === 'a.md')!;
    expect(a.worth).toBeCloseTo(0.2, 12);
    expect(a.posterior).toBeCloseTo(0.25, 12);
    expect(a.evidence).toBe(10);
    expect(a.sessions).toBe(10);
    const g = rep.rows.find((r) => r.id === 'g.md')!;
    expect(g.sessions).toBe(19);
    expect(g.evidence).toBe(9.5);
  });

  it('counts memories per class', () => {
    expect(rep.stats['memories credited']).toBe(7);
    expect(rep.stats['high-value']).toBe(1);
    expect(rep.stats['low-value']).toBe(1);
    expect(rep.stats['mixed']).toBe(3);
    expect(rep.stats['uncertain']).toBe(2);
  });

  it('emits one review finding for the low-value memories, with the specified action', () => {
    const f = rep.findings.find((x) => x.id === 'worth-low')!;
    expect(f.severity).toBe('review');
    expect(f.memoryIds).toEqual(['a.md']);
    expect(f.action).toBe('Check whether these memories mislead; retire or rewrite them, or scope them to the task family where they help');
    expect(f.action).toBe(WORTH_LOW_ACTION);
    // g has worth 0 but too little evidence; it is not listed.
    expect(f.memoryIds).not.toContain('g.md');
  });

  it('CHOSEN: orders low-value memories by posterior mean, so more failure evidence ranks first', () => {
    // x 2/8: posterior 3/12 = 0.25.  y 0/10: posterior 1/12 = 0.0833.  z 1/30: posterior 2/33 = 0.0606.
    // By raw worth y (0) would precede z (1/31 = 0.032); by posterior z precedes y.
    const m = new Map<string, MemoryWorthEntry>([['x.md', entry(2, 8, 10)], ['y.md', entry(0, 10, 10)], ['z.md', entry(1, 30, 31)]]);
    expect(worthReport(m).findings.find((x) => x.id === 'worth-low')!.memoryIds).toEqual(['z.md', 'y.md', 'x.md']);
  });

  it('emits no findings when nothing is low-value or family-dependent, and zero stats when empty', () => {
    const m = new Map<string, MemoryWorthEntry>([['b.md', entry(8, 2, 10)]]);
    expect(worthReport(m).findings).toEqual([]);
    const empty = worthReport(new Map());
    expect(empty.rows).toEqual([]);
    expect(empty.findings).toEqual([]);
    expect(empty.stats).toEqual({ 'memories credited': 0, 'sessions with outcome': 0, 'high-value': 0, 'low-value': 0, mixed: 0, uncertain: 0 });
  });

  it('takes threshold overrides', () => {
    // b 8/2 with vMin 11 -> uncertain (evidence 10 < 11); c 5/5 with thetaLow 0.55 -> low-value (0.5 < 0.55).
    expect(worthReport(new Map([['b.md', entry(8, 2, 10)]]), { vMin: 11 }).rows[0]!.cls).toBe('uncertain');
    expect(worthReport(new Map([['c.md', entry(5, 5, 10)]]), { thetaLow: 0.55 }).rows[0]!.cls).toBe('low-value');
  });

  it('CHOSEN: rejects thresholds outside [0, 1] or out of order', () => {
    expect(() => worthReport(new Map(), { thetaLow: 0.7, thetaHigh: 0.6 })).toThrow(RangeError);
    expect(() => worthReport(new Map(), { familyGap: 1.5 })).toThrow(RangeError);
    expect(() => worthReport(new Map(), { vMin: -1 })).toThrow(RangeError);
  });

  it('does not mutate its input', () => {
    const m = new Map<string, MemoryWorthEntry>([['a.md', entry(2, 8, 10, { A: [1, 1] })]]);
    worthReport(m);
    expect(m.get('a.md')!.all).toEqual({ hitsPos: 2, hitsNeg: 8 });
    expect(m.get('a.md')!.byFamily.get('A')).toEqual({ hitsPos: 1, hitsNeg: 1 });
  });
});

describe('worth-family: task-family interference (2609.29144)', () => {
  it('flags a memory that helps one family and hurts another while its overall worth is mixed', () => {
    // A 9/1 -> 0.9, B 1/9 -> 0.1, each evidence 10. Overall 10/10 = 0.5 -> mixed: the average hides it.
    // Gap 0.9 - 0.1 = 0.8 >= 0.3 -> flagged.
    const m = new Map<string, MemoryWorthEntry>([['rule.md', entry(10, 10, 20, { A: [9, 1], B: [1, 9] })]]);
    const rep = worthReport(m);
    const row = rep.rows[0]!;
    expect(row.cls).toBe('mixed');
    expect(row.families!['A']).toBeCloseTo(0.9, 12);
    expect(row.families!['B']).toBeCloseTo(0.1, 12);
    const f = rep.findings.find((x) => x.id === 'worth-family')!;
    expect(f.severity).toBe('info');
    expect(f.memoryIds).toEqual(['rule.md']);
    expect(f.action.toLowerCase()).toContain('scope');
    expect(f.title).toContain('differ in worth across task families');
    expect(rep.findings.find((x) => x.id === 'worth-low')).toBeUndefined();
  });

  it('a gap of exactly familyGap counts ("at least"), a smaller gap does not', () => {
    // at.md: A 7/3 = 0.7, B 4/6 = 0.4, gap 0.3 (0.29999999999999993 in binary floating point) -> flagged.
    // under.md: A 6/4 = 0.6, B 4/6 = 0.4, gap 0.2 -> not flagged.
    const m = new Map<string, MemoryWorthEntry>([
      ['at.md', entry(11, 9, 20, { A: [7, 3], B: [4, 6] })],
      ['under.md', entry(10, 10, 20, { A: [6, 4], B: [4, 6] })],
    ]);
    expect(worthReport(m).findings.find((x) => x.id === 'worth-family')!.memoryIds).toEqual(['at.md']);
  });

  it('needs two families that each pass the evidence gate', () => {
    // A 10/0 (evidence 10) qualifies; B 0/2 (evidence 2 < 10) does not, so there is no pair to compare.
    const m = new Map<string, MemoryWorthEntry>([['thin.md', entry(10, 2, 12, { A: [10, 0], B: [0, 2] })]]);
    const rep = worthReport(m);
    expect(rep.findings.find((x) => x.id === 'worth-family')).toBeUndefined();
    expect(rep.rows[0]!.families).toEqual({ A: 1 });
  });

  it('compares the highest and lowest family, and takes a familyGap override', () => {
    // wide.md: A 0.9, B 0.7, C 0.5 -> gap 0.4.  narrow.md: A 0.7 (7/3), B 0.4 (4/6) -> gap 0.3.
    // Default 0.3: both flagged, larger gap first. familyGap 0.35: only wide.md.
    const m = new Map<string, MemoryWorthEntry>([
      ['narrow.md', entry(11, 9, 20, { A: [7, 3], B: [4, 6] })],
      ['wide.md', entry(21, 9, 30, { A: [9, 1], B: [7, 3], C: [5, 5] })],
    ]);
    expect(worthReport(m).findings.find((x) => x.id === 'worth-family')!.memoryIds).toEqual(['wide.md', 'narrow.md']);
    expect(worthReport(m, { familyGap: 0.35 }).findings.find((x) => x.id === 'worth-family')!.memoryIds).toEqual(['wide.md']);
  });

  it('end to end: a rule accepted in one family and served globally (2609.29144 boundary-rule case)', () => {
    // Constructed counts modelled on the paper's case (a rule that helps the boundary family hurts others under global memory).
    // boundary-rule.md read alone: 10 success sessions in family "boundary", 2 success and 8 failure in "missing".
    // Overall 12/20 = 0.6 -> mixed (0.6 is not above thetaHigh). boundary 10/10 -> 1.0; missing 2/10 -> 0.2. Gap 0.8.
    const events: WorthEvent[] = [];
    const outcomes = new Map<string, SessionOutcome>();
    const family = new Map<string, string>();
    soloSessions('bnd', 10, 'boundary-rule.md', 'success', events, outcomes, { map: family, label: 'boundary' });
    soloSessions('mis-ok', 2, 'boundary-rule.md', 'success', events, outcomes, { map: family, label: 'missing' });
    soloSessions('mis-bad', 8, 'boundary-rule.md', 'failure', events, outcomes, { map: family, label: 'missing' });
    const rep = worthReport(worthCounters(events, outcomes, ['boundary-rule.md'], { family }));
    const row = rep.rows[0]!;
    expect(row.worth).toBeCloseTo(0.6, 12);
    expect(row.cls).toBe('mixed');
    expect(row.sessions).toBe(20);
    expect(row.families).toEqual({ boundary: 1, missing: 0.2 });
    expect(rep.findings.map((f) => f.id)).toEqual(['worth-family']);
  });
});

describe('low-value memories are surfaced for review (2610.26453 TokenWorth, 2509.26354 misevolution)', () => {
  it('end to end: a remembered shortcut read often by failing sessions is proposed for review, never deleted', () => {
    // Constructed counts modelled on the 2509.26354 refund-bias case (a remembered shortcut that correlated with past success):
    // refund-shortcut.md read alone in 12 sessions, 9 failed, 3 succeeded.
    // worth 3/12 = 0.25 < 0.4, evidence 12 >= 10 -> low-value. policy.md read alone in 10 success sessions -> 1.0, high-value.
    // A read of refund-shortcut.md in an excluded session (the live dream) does not count.
    const events: WorthEvent[] = [];
    const outcomes = new Map<string, SessionOutcome>();
    soloSessions('fail', 9, 'refund-shortcut.md', 'failure', events, outcomes);
    soloSessions('ok', 3, 'refund-shortcut.md', 'success', events, outcomes);
    soloSessions('pol', 10, 'policy.md', 'success', events, outcomes);
    events.push(ev('live-dream', 'Read', 'refund-shortcut.md'));
    outcomes.set('live-dream', 'success');
    const counters = worthCounters(events, outcomes, ['refund-shortcut.md', 'policy.md'], { excludeSessions: new Set(['live-dream']) });
    const rep = worthReport(counters);
    const refund = rep.rows.find((r) => r.id === 'refund-shortcut.md')!;
    expect(refund.worth).toBeCloseTo(0.25, 12);
    expect(refund.sessions).toBe(12);
    expect(refund.cls).toBe('low-value');
    expect(rep.rows.find((r) => r.id === 'policy.md')!.cls).toBe('high-value');
    expect(rep.stats).toEqual({ 'memories credited': 2, 'sessions with outcome': 22, 'high-value': 1, 'low-value': 1, mixed: 0, uncertain: 0 });
    const f = rep.findings.find((x) => x.id === 'worth-low')!;
    expect(f.memoryIds).toEqual(['refund-shortcut.md']);
    expect(f.severity).toBe('review');
    // Report-only: the counters handed in are unchanged and both memories are still reported.
    expect(counters.size).toBe(2);
    expect(rep.rows.map((r) => r.id)).toEqual(['policy.md', 'refund-shortcut.md']);
  });

  it('more reads do not raise worth: a memory read in 40 sessions can be low-value (2610.26453)', () => {
    // often.md read alone in 40 sessions: 10 success, 30 failure -> worth 0.25, low-value.
    // rare.md read alone in 10 sessions: 7 success, 3 failure -> worth 0.7, high-value.
    const events: WorthEvent[] = [];
    const outcomes = new Map<string, SessionOutcome>();
    soloSessions('o-ok', 10, 'often.md', 'success', events, outcomes);
    soloSessions('o-bad', 30, 'often.md', 'failure', events, outcomes);
    soloSessions('r-ok', 7, 'rare.md', 'success', events, outcomes);
    soloSessions('r-bad', 3, 'rare.md', 'failure', events, outcomes);
    const rep = worthReport(worthCounters(events, outcomes, ['often.md', 'rare.md']));
    const often = rep.rows.find((r) => r.id === 'often.md')!;
    expect(often.sessions).toBe(40);
    expect(often.worth).toBeCloseTo(0.25, 12);
    expect(often.cls).toBe('low-value');
    const rare = rep.rows.find((r) => r.id === 'rare.md')!;
    expect(rare.worth).toBeCloseTo(0.7, 12);
    expect(rare.cls).toBe('high-value');
  });

  it('shared reads dilute evidence: ten sessions that each read four memories give each 2.5 units, below vMin', () => {
    // Each of 10 failure sessions reads m1..m4: each memory gets 10 * 1/4 = 2.5 hitsNeg, worth 0,
    // but evidence 2.5 < 10 -> uncertain, so no review finding although every session failed.
    const events: WorthEvent[] = [];
    const outcomes = new Map<string, SessionOutcome>();
    for (let i = 0; i < 10; i++) {
      const sid = 'shared-' + i;
      for (const f of ['m1.md', 'm2.md', 'm3.md', 'm4.md']) events.push(ev(sid, 'Read', f));
      outcomes.set(sid, 'failure');
    }
    const rep = worthReport(worthCounters(events, outcomes, ['m1.md', 'm2.md', 'm3.md', 'm4.md']));
    for (const r of rep.rows) {
      expect(r.evidence).toBeCloseTo(2.5, 12);
      expect(r.sessions).toBe(10);
      expect(r.cls).toBe('uncertain');
    }
    expect(rep.findings).toEqual([]);
    expect(rep.stats['sessions with outcome']).toBe(10);
  });
});


describe('class bounds hold for the exact credit, not its floating-point sum (2604.12007 rule: evidence at least vMin, inclusive theta bounds)', () => {
  // Credit is summed from 1/k shares in binary floating point, which is inexact for most k
  // (1/5 and 1/10 have no finite binary expansion). The rule is stated on the exact credit, so
  // the expected class below is worked out from the exact sums by hand.

  /** n sessions named prefix-i, each reading every file in files, with the given outcome. */
  function sharedSessions(prefix: string, n: number, files: readonly string[], outcome: SessionOutcome, events: WorthEvent[], outcomes: Map<string, SessionOutcome>, family?: { map: Map<string, string>; label: string }) {
    for (let i = 0; i < n; i++) {
      const sid = prefix + '-' + String(i).padStart(3, '0');
      for (const f of files) events.push(ev(sid, 'Read', f));
      outcomes.set(sid, outcome);
      if (family) family.map.set(sid, family.label);
    }
  }
  const mems = (k: number) => Array.from({ length: k }, (_, i) => 'm' + i + '.md');

  function report(groups: [prefix: string, n: number, outcome: SessionOutcome][], k: number) {
    const events: WorthEvent[] = [];
    const outcomes = new Map<string, SessionOutcome>();
    for (const [prefix, n, outcome] of groups) sharedSessions(prefix, n, mems(k), outcome, events, outcomes);
    return worthReport(worthCounters(events, outcomes, mems(k)));
  }

  it('100 failure sessions reading the same 10 memories: evidence 100 x 1/10 = 10 meets vMin, worth 0 -> all 10 low-value, one worth-low finding', () => {
    const rep = report([['fail', 100, 'failure']], 10);
    expect(rep.rows).toHaveLength(10);
    for (const r of rep.rows) {
      expect(r.evidence).toBeCloseTo(10, 9);
      expect(r.worth).toBe(0);
      expect(r.cls).toBe('low-value');
    }
    expect(rep.findings.map((f) => f.id)).toEqual(['worth-low']);
    expect(rep.findings[0]!.memoryIds).toHaveLength(10);
    expect(rep.stats['low-value']).toBe(10);
  });

  it('50 failure sessions reading the same 5 memories: evidence 50 x 1/5 = 10 -> all 5 low-value', () => {
    const rep = report([['fail', 50, 'failure']], 5);
    expect(rep.rows.map((r) => r.cls)).toEqual(Array(5).fill('low-value'));
    expect(rep.findings.find((f) => f.id === 'worth-low')!.memoryIds).toHaveLength(5);
  });

  it('49 failure sessions reading the same 5 memories: evidence 49 x 1/5 = 9.8 < 10 -> uncertain, no finding', () => {
    const rep = report([['fail', 49, 'failure']], 5);
    expect(rep.rows.map((r) => r.cls)).toEqual(Array(5).fill('uncertain'));
    expect(rep.findings).toEqual([]);
  });

  it('20 success and 30 failure sessions over 5 memories: worth 4 / (4 + 6) = 0.4, on the inclusive bound -> mixed, no worth-low finding', () => {
    const rep = report([['ok', 20, 'success'], ['bad', 30, 'failure']], 5);
    for (const r of rep.rows) {
      expect(r.worth).toBeCloseTo(0.4, 9);
      expect(r.cls).toBe('mixed');
    }
    expect(rep.findings).toEqual([]);
  });

  it('30 success and 20 failure sessions over 5 memories: worth 6 / 10 = 0.6, on the inclusive bound -> mixed, not high-value', () => {
    const rep = report([['ok', 30, 'success'], ['bad', 20, 'failure']], 5);
    expect(rep.rows.map((r) => r.cls)).toEqual(Array(5).fill('mixed'));
    expect(rep.stats['high-value']).toBe(0);
  });

  it('k = 10: 40 success + 60 failure gives evidence 10 and worth 0.4, 60 success + 40 failure gives worth 0.6 -> mixed both ways', () => {
    const low = report([['ok', 40, 'success'], ['bad', 60, 'failure']], 10);
    for (const r of low.rows) {
      expect(r.evidence).toBeCloseTo(10, 9);
      expect(r.cls).toBe('mixed');
    }
    expect(low.findings).toEqual([]);
    const high = report([['ok', 60, 'success'], ['bad', 40, 'failure']], 10);
    expect(high.rows.map((r) => r.cls)).toEqual(Array(10).fill('mixed'));
  });

  it('k = 3: 40 success + 60 failure gives worth (40/3) / (100/3) = 0.4 -> mixed (1/3 does not terminate in decimal either)', () => {
    const rep = report([['ok', 40, 'success'], ['bad', 60, 'failure']], 3);
    expect(rep.rows.map((r) => r.cls)).toEqual(Array(3).fill('mixed'));
    expect(rep.findings).toEqual([]);
  });

  it('just past the bounds at k = 5: 19 success + 31 failure is 3.8 / 10 = 0.38 -> low-value; 31 + 19 is 0.62 -> high-value', () => {
    const low = report([['ok', 19, 'success'], ['bad', 31, 'failure']], 5);
    expect(low.rows.map((r) => r.cls)).toEqual(Array(5).fill('low-value'));
    expect(low.findings.find((f) => f.id === 'worth-low')!.memoryIds).toHaveLength(5);
    const high = report([['ok', 31, 'success'], ['bad', 19, 'failure']], 5);
    expect(high.rows.map((r) => r.cls)).toEqual(Array(5).fill('high-value'));
  });

  it('per family: 100 sessions per family over the same 10 memories give each family evidence 10, so both pass the gate (gap 1 - 0 = 1)', () => {
    // Family A: 100 failure sessions -> worth 0. Family B: 100 success sessions -> worth 1.
    // Overall evidence 20, worth 10 / 20 = 0.5 -> mixed. Gap 1 >= 0.3 -> every memory in one worth-family finding.
    const events: WorthEvent[] = [];
    const outcomes = new Map<string, SessionOutcome>();
    const family = new Map<string, string>();
    sharedSessions('a', 100, mems(10), 'failure', events, outcomes, { map: family, label: 'A' });
    sharedSessions('b', 100, mems(10), 'success', events, outcomes, { map: family, label: 'B' });
    const rep = worthReport(worthCounters(events, outcomes, mems(10), { family }));
    for (const r of rep.rows) {
      expect(r.cls).toBe('mixed');
      expect(r.families).toEqual({ A: 0, B: 1 });
    }
    expect(rep.findings.map((f) => f.id)).toEqual(['worth-family']);
    expect(rep.findings[0]!.memoryIds).toHaveLength(10);
  });
});
