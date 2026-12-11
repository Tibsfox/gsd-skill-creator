import { describe, it, expect } from 'vitest';
import { mkdtempSync, writeFileSync, mkdirSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { memoryTouchEvents } from '../session.js';
import { ideaHistory, transcriptDays } from '../run.js';
import { recordedOutcome } from '../gather.js';
import { scrubDecisionsWithheld } from '../privacy.js';
import { sessionsFingerprint } from '../fingerprint.js';
import type { DreamSessionRecord } from '../types.js';
import type { SessionFacts } from '../session-facts.js';

const ev = (sessionId: string, t: number) => ({ sessionId, t, tool: 'Read' as const, memoryFile: 'a.md' });

describe('memoryTouchEvents (transcripts replace traces where they cover)', () => {
  it('returns the trace list unchanged without transcript events', () => {
    const traces = [ev('s1', 10)];
    expect(memoryTouchEvents({ traceEvents: traces })).toBe(traces);
    expect(memoryTouchEvents({ traceEvents: traces, transcriptEvents: [] })).toBe(traces);
  });
  it('keeps traces before the first transcript event and drops those inside coverage', () => {
    const out = memoryTouchEvents({ traceEvents: [ev('s1', 10), ev('s1', 100)], transcriptEvents: [ev('t1', 50), ev('t1', 120)] })!;
    expect(out.map((e) => e.sessionId + '@' + e.t)).toEqual(['s1@10', 't1@50', 't1@120']);
  });
});

const rec = (dreamId: string, now: number, ideas: string[], extra: Partial<DreamSessionRecord> = {}): DreamSessionRecord => ({
  schema: 1, dreamId, now, lastDreamTs: 0, full: true, sourceLabel: 'x', gate: { fire: false, reason: '' },
  counts: { docs: 0, withheld: 0, signals: 0, sessionsSinceLast: 0 }, phases: [], memories: [], deviations: [],
  ideas: ideas.map((id) => ({ id }) as never), ...extra,
});

describe('ideaHistory counts distinct input states, not runs', () => {
  const day1 = Date.parse('2026-12-09T10:00:00Z');
  it('counts repeated same-day records without fingerprints once', () => {
    const h = ideaHistory([rec('d1', day1, ['i']), rec('d2', day1 + 3600_000, ['i']), rec('d3', day1 + 86_400_000, ['i'])]);
    expect(h.get('i')).toEqual({ firstSeen: 'd1', timesSeen: 2 });
  });
  it('counts records with the same fingerprint once and different fingerprints separately', () => {
    const fa = { memory: 'm', sessions: 's' }, fb = { memory: 'm2', sessions: 's' };
    const h = ideaHistory([rec('d1', 1, ['i'], { fingerprint: fa }), rec('d2', 2, ['i'], { fingerprint: fa }), rec('d3', 3, ['i'], { fingerprint: fb })]);
    expect(h.get('i')?.timesSeen).toBe(2);
  });
  it('ignores stub records', () => {
    const h = ideaHistory([rec('d1', 1, ['i'], { fingerprint: { memory: 'a', sessions: 'b' } }), rec('d2', 2, ['i'], { stubOf: 'd1', fingerprint: { memory: 'z', sessions: 'z' } })]);
    expect(h.get('i')?.timesSeen).toBe(1);
  });
  it('a new idea in a repeated state is still recorded', () => {
    const h = ideaHistory([rec('d1', day1, ['i']), rec('d2', day1 + 1000, ['i', 'j'])]);
    expect(h.get('j')).toEqual({ firstSeen: 'd2', timesSeen: 1 });
  });
});

describe('transcriptDays', () => {
  it('lists every UTC day a session spans', () => {
    const f = { startedAt: Date.parse('2026-12-08T23:00:00Z'), endedAt: Date.parse('2026-12-10T01:00:00Z') } as SessionFacts;
    expect(transcriptDays([f])).toEqual(['2026-12-08', '2026-12-09', '2026-12-10']);
  });
  it('uses the start day for an open session and skips a negative span', () => {
    expect(transcriptDays([{ startedAt: Date.parse('2026-12-08T05:00:00Z'), endedAt: null } as SessionFacts])).toEqual(['2026-12-08']);
    expect(transcriptDays([{ startedAt: 10 * 86_400_000, endedAt: 5 } as SessionFacts])).toEqual([]);
  });
});

describe('recordedOutcome (observe.mjs end <outcome>)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dream-outcome-'));
  it('reads a valid outcome from the sibling meta file', () => {
    writeFileSync(join(dir, 'a.jsonl'), '');
    writeFileSync(join(dir, 'a.meta.json'), JSON.stringify({ outcome: 'failure' }));
    expect(recordedOutcome(join(dir, 'a.jsonl'))).toBe('failure');
  });
  it('is null for no meta, an unknown value or bad JSON', () => {
    expect(recordedOutcome(join(dir, 'none.jsonl'))).toBeNull();
    writeFileSync(join(dir, 'b.meta.json'), JSON.stringify({ outcome: 'great' }));
    expect(recordedOutcome(join(dir, 'b.jsonl'))).toBeNull();
    writeFileSync(join(dir, 'c.meta.json'), '{');
    expect(recordedOutcome(join(dir, 'c.jsonl'))).toBeNull();
  });
});

describe('scrubDecisionsWithheld keeps decidedAt when it hides a note', () => {
  it('drops the note, keeps status and decidedAt', () => {
    const out = scrubDecisionsWithheld({ x: { status: 'accepted', note: 'see feedback_secret.md', decidedAt: '2026-12-10T00:00:00Z' } as never }, new Set(['feedback_secret.md']), ['feedback_secret']);
    expect(out?.x).toEqual({ status: 'accepted', decidedAt: '2026-12-10T00:00:00Z' });
  });
});

describe('sessionsFingerprint ignores the live observe session', () => {
  it('does not change when current.* files change', () => {
    const d = mkdtempSync(join(tmpdir(), 'dream-fp-'));
    mkdirSync(d, { recursive: true });
    writeFileSync(join(d, '2026-12-01-x.jsonl'), 'a');
    const before = sessionsFingerprint(d);
    writeFileSync(join(d, 'current.tool-trace.jsonl'), 'grows');
    writeFileSync(join(d, 'current.jsonl'), 'grows');
    expect(sessionsFingerprint(d)).toBe(before);
    // Same size, later modification time: the time term alone has to change the fingerprint.
    writeFileSync(join(d, '2026-12-01-x.jsonl'), 'b');
    utimesSync(join(d, '2026-12-01-x.jsonl'), new Date('2031-01-01T00:00:00Z'), new Date('2031-01-01T00:00:00Z'));
    expect(sessionsFingerprint(d)).not.toBe(before);
  });
});
