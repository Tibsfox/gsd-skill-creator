import { describe, it, expect } from 'vitest';
import { sweepAwareDates } from '../clock.js';

const MIN = 60_000, DAY = 86_400_000;
const T0 = Date.parse('2026-11-20T00:00:00Z');
const ids = (n: number) => Array.from({ length: n }, (_, k) => 'm' + k + '.md');

describe('sweep-aware dates', () => {
  // Expected values from the definition: a sweep is >= 10 existing memories re-stamped within 5 minutes.
  const before = ids(12).map((id, k) => ({ id, modifiedMs: T0 + k * DAY }));
  const sweepAt = T0 + 20 * DAY;
  it('carries dates back over a bulk re-stamp', () => {
    const after = before.map((m, k) => ({ id: m.id, modifiedMs: sweepAt + k * 1000 }));
    const r = sweepAwareDates(after, [{ now: sweepAt - DAY, memories: before }]);
    expect(r.sweeps).toEqual([{ at: sweepAt, size: 12 }]);
    expect(r.adjusted.get('m3.md')).toBe(T0 + 3 * DAY);
    expect(r.adjusted.size).toBe(12);
  });
  it('keeps the sweep undone in later dreams and honours a real edit after it', () => {
    const swept = before.map((m, k) => ({ id: m.id, modifiedMs: sweepAt + k * 1000 }));
    const later = swept.map((m) => (m.id === 'm0.md' ? { id: m.id, modifiedMs: sweepAt + 2 * DAY } : m));
    const r = sweepAwareDates(later, [{ now: sweepAt - DAY, memories: before }, { now: sweepAt + MIN * 10, memories: swept }]);
    expect(r.adjusted.has('m0.md')).toBe(false); // genuinely edited after the sweep
    expect(r.adjusted.get('m1.md')).toBe(T0 + DAY);
  });
  it('reports a sweep once when a saved record holds the carried-back dates', () => {
    const swept = before.map((m, k) => ({ id: m.id, modifiedMs: sweepAt + k * 1000 }));
    // dream 2 saved adjusted dates (== before); the files still carry the sweep stamps
    const r = sweepAwareDates(swept, [{ now: sweepAt - DAY, memories: before }, { now: sweepAt + MIN, memories: swept }, { now: sweepAt + 2 * MIN, memories: before }]);
    expect(r.sweeps).toEqual([{ at: sweepAt, size: 12 }]);
    expect(r.adjusted.get('m5.md')).toBe(T0 + 5 * DAY);
    expect(r.adjusted.size).toBe(12);
  });
  it('does not treat a move back to older dates as a sweep', () => {
    const swept = before.map((m) => ({ id: m.id, modifiedMs: sweepAt }));
    const back = before.map((m) => ({ id: m.id, modifiedMs: T0 }));
    expect(sweepAwareDates(back, [{ now: sweepAt + MIN, memories: swept }]).sweeps).toEqual([]);
  });
  it('does not treat fewer than ten, a slow series, or new memories as a sweep', () => {
    const nine = before.map((m, k) => ({ id: m.id, modifiedMs: k < 9 ? sweepAt + k * 1000 : m.modifiedMs }));
    expect(sweepAwareDates(nine, [{ now: sweepAt - DAY, memories: before }]).sweeps).toEqual([]);
    const slow = before.map((m, k) => ({ id: m.id, modifiedMs: sweepAt + k * 10 * MIN }));
    expect(sweepAwareDates(slow, [{ now: sweepAt - DAY, memories: before }]).sweeps).toEqual([]);
    const fresh = ids(12).map((id) => ({ id: 'new-' + id, modifiedMs: sweepAt }));
    expect(sweepAwareDates([...before, ...fresh], [{ now: sweepAt - DAY, memories: before }]).sweeps).toEqual([]);
  });

  // Body digests (records since engine 2026-12-10.10). Expected values from the rule: a memory
  // re-stamped inside a sweep keeps its new date when its body digest changed, and is carried
  // back when the digest is the same or unknown.
  describe('with body digests', () => {
    const beforeH = before.map((m) => ({ ...m, bodyHash: 'h-' + m.id }));
    const edited = new Set(['m2.md', 'm7.md']);
    const afterH = beforeH.map((m, k) => ({ id: m.id, modifiedMs: sweepAt + k * 1000, bodyHash: edited.has(m.id) ? 'new-' + m.id : m.bodyHash }));
    it('keeps the new date of a memory whose body changed inside the sweep', () => {
      const r = sweepAwareDates(afterH, [{ now: sweepAt - DAY, memories: beforeH }]);
      expect(r.sweeps).toEqual([{ at: sweepAt, size: 12 }]);
      expect(r.editedInSweep).toBe(2);
      expect(r.adjusted.size).toBe(10);
      expect(r.adjusted.has('m2.md')).toBe(false);
      expect(r.adjusted.has('m7.md')).toBe(false);
      expect(r.adjusted.get('m3.md')).toBe(T0 + 3 * DAY);
    });
    it('gives the same dates on the next dream, whose saved record holds the kept and the carried-back dates', () => {
      const saved = afterH.map((m) => (edited.has(m.id) ? m : { ...m, modifiedMs: before.find((b) => b.id === m.id)!.modifiedMs }));
      const r = sweepAwareDates(afterH, [{ now: sweepAt - DAY, memories: beforeH }, { now: sweepAt + MIN, memories: saved }]);
      expect(r.adjusted.size).toBe(10);
      expect(r.adjusted.has('m2.md')).toBe(false);
      expect(r.sweeps).toEqual([{ at: sweepAt, size: 12 }]);
    });
    it('falls back to carrying every swept date when a digest is missing on either side', () => {
      const r = sweepAwareDates(afterH, [{ now: sweepAt - DAY, memories: before }]);
      expect(r.adjusted.size).toBe(12);
      expect(r.editedInSweep).toBe(0);
    });
    it('a sweep of exactly ten with one edited body still carries the other nine on the next dream', () => {
      const b10 = beforeH.slice(0, 10);
      const a10 = b10.map((m, k) => ({ id: m.id, modifiedMs: sweepAt + k * 1000, bodyHash: m.id === 'm4.md' ? 'new' : m.bodyHash }));
      const first = sweepAwareDates(a10, [{ now: sweepAt - DAY, memories: b10 }]);
      expect(first.adjusted.size).toBe(9);
      const saved = a10.map((m) => (m.id === 'm4.md' ? m : { ...m, modifiedMs: b10.find((b) => b.id === m.id)!.modifiedMs }));
      const second = sweepAwareDates(a10, [{ now: sweepAt - DAY, memories: b10 }, { now: sweepAt + MIN, memories: saved }]);
      expect(second.adjusted.size).toBe(9);
      expect(second.adjusted.has('m4.md')).toBe(false);
    });
    it('an ordinary edit outside any sweep is not counted', () => {
      const one = beforeH.map((m) => (m.id === 'm1.md' ? { ...m, modifiedMs: sweepAt, bodyHash: 'changed' } : m));
      const r = sweepAwareDates(one, [{ now: sweepAt - DAY, memories: beforeH }]);
      expect(r.sweeps).toEqual([]);
      expect(r.editedInSweep).toBe(0);
      expect(r.adjusted.size).toBe(0);
    });
  });
});
