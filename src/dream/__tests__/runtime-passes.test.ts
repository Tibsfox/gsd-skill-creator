/**
 * Tests for the 'runtime-passes' dream phase (src/dream/runtime-passes.ts)
 * and its file reader. Expected values are worked out by hand from the
 * records built here; all records are synthetic.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { DreamPassLogRecord } from '../../memory/dream-pass-log.js';
import { phaseRuntimePasses } from '../runtime-passes.js';
import { readRuntimePasses } from '../runtime-passes-file.js';

type Over = Partial<Omit<DreamPassLogRecord, 'counts' | 'probe' | 'facts'>> & {
  counts?: Partial<DreamPassLogRecord['counts']>;
  probe?: Partial<DreamPassLogRecord['probe']>;
  facts?: Partial<DreamPassLogRecord['facts']>;
};

/** A committed pass with nothing merged or refused, unless overridden. */
function rec(now: number, over: Over = {}): DreamPassLogRecord {
  return {
    schema: 1, passId: 'rwr-' + now, now, fired: true, committed: true,
    refusalReasons: {}, ledger: [], undoAvailable: true,
    ...over,
    counts: { bank: 10, region: 4, deferred: 0, merged: 0, droppedRoutine: 0, kept: 4, rules: 0, proposals: 0, refusedMerges: 0, ...(over.counts ?? {}) },
    probe: { probes: 0, lost: 0, distortion: 0, ...(over.probe ?? {}) },
    facts: { checked: 0, refused: 0, missingByKind: {}, routineKept: 0, ...(over.facts ?? {}) },
  };
}

const SINCE = { lastDreamTs: 0, full: false };

describe('phaseRuntimePasses: shape', () => {
  it('gives a phase with no findings and passes 0 for empty input', () => {
    const p = phaseRuntimePasses([], SINCE);
    expect(p.id).toBe('runtime-passes');
    expect(p.title).toBe('Runtime dream passes');
    expect(p.stage).toBe('NREM');
    expect(p.findings).toEqual([]);
    expect(p.stats).toEqual({
      passes: 0, fired: 0, committed: 0, merges: 0, rules: 0,
      'refused merges': 0, 'fact refusals': 0, 'routine kept for facts': 0, 'probe distortion max': '0.000',
    });
    expect(p.papers).toEqual([
      { arxiv: '2609.33013', use: 'governance record per consolidation decision; the runtime pass now persists counts and reasons' },
    ]);
    expect(p.summary.length).toBeGreaterThan(0);
  });

  it('gives no findings when every pass is outside the window', () => {
    const p = phaseRuntimePasses([rec(100, { committed: false })], { lastDreamTs: 500, full: false });
    expect(p.stats.passes).toBe(0);
    expect(p.findings).toEqual([]);
  });
});

describe('phaseRuntimePasses: window', () => {
  const passes = [rec(100), rec(200), rec(300)];

  it('takes only passes strictly after the last dream', () => {
    expect(phaseRuntimePasses(passes, { lastDreamTs: 200, full: false }).stats.passes).toBe(1);
    expect(phaseRuntimePasses(passes, { lastDreamTs: 199, full: false }).stats.passes).toBe(2);
    expect(phaseRuntimePasses(passes, { lastDreamTs: 0, full: false }).stats.passes).toBe(3);
    expect(phaseRuntimePasses(passes, { lastDreamTs: 300, full: false }).stats.passes).toBe(0);
  });

  it('takes every pass when full', () => {
    expect(phaseRuntimePasses(passes, { lastDreamTs: 300, full: true }).stats.passes).toBe(3);
  });

  it('counts only the window in stats and findings', () => {
    const old = rec(100, { committed: false, probe: { probes: 4, lost: 1, distortion: 0.25 } });
    const p = phaseRuntimePasses([old, rec(300)], { lastDreamTs: 200, full: false });
    expect(p.stats.committed).toBe(1);
    expect(p.stats['probe distortion max']).toBe('0.000');
    expect(p.findings.map((f) => f.severity)).toEqual(['info']);
  });
});

describe('phaseRuntimePasses: findings', () => {
  it('raises attention when a fired pass did not commit', () => {
    const p = phaseRuntimePasses([
      rec(Date.UTC(2026, 0, 2, 3, 4), { committed: false, undoAvailable: false, probe: { probes: 5, lost: 2, distortion: 0.4 } }),
      rec(Date.UTC(2026, 0, 3, 3, 4)),
    ], SINCE);
    expect(p.findings).toHaveLength(1);
    const f = p.findings[0];
    expect(f.id).toBe('runtime-0');
    expect(f.severity).toBe('attention');
    expect(f.title).toBe('Runtime dream pass refused its plan');
    expect(f.detail).toContain('1 of 2 fired runtime passes');
    expect(f.detail).toContain('2 of 5 probe answers');
    expect(f.detail).toContain('0.400');
    expect(f.detail).toContain('2026-01-02T03:04Z');
    expect(f.memoryIds).toEqual([]);
    expect(f.evidence).toEqual([]);
    expect(f.action.length).toBeGreaterThan(0);
  });

  it('still builds the finding when a pass time is not a valid date', () => {
    // The log parser drops such a line, but the phase takes records from any caller.
    for (const now of [1e300, Number.POSITIVE_INFINITY]) {
      const p = phaseRuntimePasses([rec(now, { committed: false, probe: { probes: 1, lost: 1, distortion: 1 } })], SINCE);
      expect(p.findings.map((f) => f.severity)).toEqual(['attention']);
      expect(p.findings[0].detail).not.toContain('latest ran at');
    }
  });

  it('does not treat a pass that never fired as a refused plan', () => {
    const p = phaseRuntimePasses([rec(100, { fired: false, committed: false, undoAvailable: false })], SINCE);
    expect(p.stats.passes).toBe(1);
    expect(p.stats.fired).toBe(0);
    expect(p.findings.map((f) => f.severity)).toEqual(['info']);
  });

  it('raises review when a merge was refused for fact presence, naming the count', () => {
    const p = phaseRuntimePasses([
      rec(100, { counts: { refusedMerges: 3 }, refusalReasons: { 'fact-presence': 2, coverage: 1 }, facts: { checked: 4, refused: 2, missingByKind: { number: 3, unique: 1 } } }),
      rec(200),
    ], SINCE);
    expect(p.findings).toHaveLength(1);
    const f = p.findings[0];
    expect(f.id).toBe('runtime-0');
    expect(f.severity).toBe('review');
    expect(f.title).toBe('2 runtime merges refused for fact presence');
    expect(f.detail).toContain('In 1 pass ');
    expect(f.detail).toContain('4 merges checked');
    expect(f.detail).toContain('number 3, unique 1');
    expect(f.action).toContain('runtime ledger');
    expect(f.memoryIds).toEqual([]);
    expect(f.evidence).toEqual([]);
  });

  it('uses the singular for one refused merge', () => {
    const p = phaseRuntimePasses([rec(100, { refusalReasons: { 'fact-presence': 1 }, facts: { checked: 1, refused: 1 } })], SINCE);
    expect(p.findings[0].title).toBe('1 runtime merge refused for fact presence');
  });

  it('does not raise review for merges refused for other reasons', () => {
    const p = phaseRuntimePasses([rec(100, { counts: { refusedMerges: 2 }, refusalReasons: { coverage: 2 } })], SINCE);
    expect(p.findings.map((f) => f.severity)).toEqual(['info']);
    expect(p.findings[0].detail).toContain('2 merges refused');
  });

  it('numbers findings in order when both are raised, with no info summary', () => {
    const p = phaseRuntimePasses([
      rec(100, { committed: false, probe: { probes: 2, lost: 1, distortion: 0.5 } }),
      rec(200, { refusalReasons: { 'fact-presence': 1 }, facts: { checked: 1, refused: 1 } }),
    ], SINCE);
    expect(p.findings.map((f) => [f.id, f.severity])).toEqual([['runtime-0', 'attention'], ['runtime-1', 'review']]);
  });

  it('gives one info summary when nothing was refused', () => {
    const p = phaseRuntimePasses([
      rec(100, { counts: { merged: 3, rules: 1, droppedRoutine: 2 } }),
      rec(200, { counts: { merged: 2, rules: 1 } }),
    ], SINCE);
    expect(p.findings).toHaveLength(1);
    const f = p.findings[0];
    expect(f.id).toBe('runtime-0');
    expect(f.severity).toBe('info');
    expect(f.title).toBe('2 runtime dream passes since the last dream');
    expect(f.detail).toContain('2 fired and 2 committed');
    expect(f.detail).toContain('5 entries merged into 2 rules');
    expect(f.detail).toContain('2 routine entries dropped');
    expect(f.memoryIds).toEqual([]);
    expect(f.evidence).toEqual([]);
  });

  it('never copies a pass label or a name from the log into the phase', () => {
    const MARK = 'zzmarkerzz';
    const odd = rec(100, {
      passId: MARK,
      committed: false,
      probe: { probes: 1, lost: 1, distortion: 1 },
      refusalReasons: { 'fact-presence': 1, [MARK]: 3 },
      facts: { checked: 1, refused: 1, missingByKind: { [MARK]: 2 } },
    });
    const p = phaseRuntimePasses([odd], SINCE);
    expect(p.findings.map((f) => f.severity)).toEqual(['attention', 'review']);
    expect(JSON.stringify(p)).not.toContain(MARK);
  });
});

describe('phaseRuntimePasses: stats', () => {
  it('adds the window up', () => {
    const p = phaseRuntimePasses([
      rec(100, { counts: { merged: 3, rules: 1, refusedMerges: 2 }, refusalReasons: { 'fact-presence': 1, coverage: 1 }, facts: { checked: 3, refused: 1, routineKept: 2 }, probe: { probes: 4, lost: 0, distortion: 0 } }),
      rec(200, { committed: false, probe: { probes: 8, lost: 1, distortion: 0.125 } }),
      rec(300, { fired: false, committed: false }),
      rec(400, { counts: { merged: 4, rules: 2, refusedMerges: 1 }, refusalReasons: { length: 1 }, facts: { checked: 3, refused: 0, routineKept: 5 } }),
    ], SINCE);
    expect(p.stats).toEqual({
      passes: 4,
      fired: 3,
      committed: 2,
      merges: 7,
      rules: 3,
      'refused merges': 3,
      'fact refusals': 1,
      'routine kept for facts': 7,
      'probe distortion max': '0.125',
    });
  });
});

describe('readRuntimePasses', () => {
  let dir: string;
  beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'runtime-passes-')); });
  afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

  it('returns [] when the file is missing', () => {
    expect(readRuntimePasses(join(dir, 'absent', 'dream-pass.jsonl'))).toEqual([]);
  });

  it('returns [] when the path is a directory', () => {
    expect(readRuntimePasses(dir)).toEqual([]);
  });

  it('reads the valid lines of a log in file order and skips the rest', () => {
    const path = join(dir, 'dream-pass.jsonl');
    writeFileSync(path, [JSON.stringify(rec(100)), 'garbage', JSON.stringify({ ...rec(150), schema: 9 }), JSON.stringify(rec(200, { committed: false }))].join('\n') + '\n');
    const passes = readRuntimePasses(path);
    expect(passes).toEqual([rec(100), rec(200, { committed: false })]);
    expect(phaseRuntimePasses(passes, { lastDreamTs: 100, full: false }).stats.passes).toBe(1);
  });
});
