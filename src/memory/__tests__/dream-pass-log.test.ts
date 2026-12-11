/**
 * Tests for the dream-pass audit log (src/memory/dream-pass-log.ts) and its
 * use by ReadWriteReflect.
 *
 * Expected values come from the record's contract (each count is the length
 * of the matching result field; names outside the known sets go under
 * 'other'; no id, content or rule text is ever written), not from what the
 * code happens to return. Fixtures are invented text.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { MemoryEntry } from '../../types/memory.js';
import { runDreamPass, type DreamPassResult, type DreamRecord } from '../dream-pass.js';
import {
  DREAM_PASS_LOG_FILE,
  appendDreamPassLog,
  parseDreamPassLog,
  toDreamPassLogRecord,
  type DreamPassLogRecord,
} from '../dream-pass-log.js';
import { ReadWriteReflect } from '../read-write-reflect.js';

// Every id and every content below carries this marker; the pass label does not.
const MARK = 'zzmarkerzz';

const mk = (id: string, content: string, ts: number, gamma = 0): MemoryEntry =>
  ({ id, content, ts, alpha: 0.4, beta: 0.4, gamma, score: 0 });

/** Three kiln failures (one cluster), two pump failures holding a number, one repeated routine note. */
function bank(): DreamRecord[] {
  return [
    { entry: mk(MARK + '-o1', 'lantern festival uses paper boats on the river ' + MARK, 50), outcome: 'success', domain: 'ops' },
    { entry: mk(MARK + '-f1', 'kiln firing failed: glaze cracked on the shelf ' + MARK, 110, 0.1), outcome: 'failure', domain: 'ops', context: 'a' },
    { entry: mk(MARK + '-f2', 'kiln firing failed: glaze cracked on the rack ' + MARK, 120, 0.1), outcome: 'failure', domain: 'ops', context: 'b' },
    { entry: mk(MARK + '-f3', 'kiln firing failed: glaze cracked on the shelf again ' + MARK, 130, 0.1), outcome: 'failure', domain: 'ops', context: 'c' },
    { entry: mk(MARK + '-g1', 'orchard pump stalled after 47 minutes of watering ' + MARK, 131, 0.1), outcome: 'failure', domain: 'garden', context: 'a' },
    { entry: mk(MARK + '-g2', 'orchard pump stalled after 47 minutes of watering rows ' + MARK, 132, 0.1), outcome: 'failure', domain: 'garden', context: 'b' },
    { entry: mk(MARK + '-r1', 'lantern festival uses paper boats on the river ' + MARK, 140), outcome: 'success', domain: 'ops' },
    { entry: mk(MARK + '-s1', 'bread oven needs steam tray filled ' + MARK, 150), outcome: 'success', domain: 'baking' },
  ];
}

/** A summarizer that keeps every word but the number, so the pump merge loses a fact. */
const dropsTheNumber = (members: MemoryEntry[]): string => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of members) {
    for (const w of m.content.split(/\s+/)) {
      if (w === '47' || seen.has(w)) continue;
      seen.add(w);
      out.push(w);
    }
  }
  return out.join(' ');
};

const INPUT = {
  passId: 'p1', now: 1000, lastPassTs: 100, sessionsSinceLast: 10, recentOutcomes: [] as const,
  probes: [{ id: MARK + '-P1', question: 'what cracked in the kiln', answer: 'glaze' }],
};

function realResult(): DreamPassResult {
  return runDreamPass(bank(), INPUT, { summarize: dropsTheNumber });
}

/** A hand-written result with known sizes, so the expected record can be written down without running the pass. */
function handResult(): DreamPassResult {
  const e = (id: string) => mk(MARK + id, 'text ' + MARK, 1);
  return {
    fired: true,
    committed: false,
    bank: [{ entry: e('a'), outcome: 'neutral' }],
    regionIds: [MARK + 'a', MARK + 'b', MARK + 'c', MARK + 'd'],
    deferredIds: [MARK + 'e', MARK + 'f'],
    mergedIds: [MARK + 'a', MARK + 'b', MARK + 'c'],
    droppedRoutineIds: [MARK + 'd'],
    keptIds: [],
    replacements: [{ entry: e('rule'), outcome: 'failure', kind: 'rule', sourceIds: [MARK + 'a'] }],
    rules: [{ id: MARK + 'rule', text: 'rule text ' + MARK, sourceIds: [MARK + 'a', MARK + 'b', MARK + 'c'], contexts: [MARK], level: 'instance', p0: 1, t0: 1, instability: 0.25 }],
    relations: [],
    proposals: [
      { kind: 'proposal', status: 'proposed', subjectId: MARK + 'a', objectId: MARK + 'd', domains: [MARK + '1', MARK + '2'], sharedTokens: [MARK], domainDistance: 1, confidence: 1 },
      { kind: 'proposal', status: 'proposed', subjectId: MARK + 'b', objectId: MARK + 'd', domains: [MARK + '1', MARK + '2'], sharedTokens: [MARK], domainDistance: 1, confidence: 1 },
    ],
    refusedMerges: [
      { sourceIds: [MARK + 'x', MARK + 'y'], reasons: ['coverage', 'length'] },
      { sourceIds: [MARK + 'z', MARK + 'w'], reasons: ['coverage'] },
      // A reason name this version does not know: must not be written as it is.
      { sourceIds: [MARK + 'q', MARK + 'p'], reasons: [MARK + '-reason'] },
    ],
    probeReport: {
      results: [
        { id: MARK + 'p1', before: true, after: false, lost: true },
        { id: MARK + 'p2', before: true, after: true, lost: false },
        { id: MARK + 'p3', before: false, after: false, lost: false },
        { id: MARK + 'p4', before: true, after: true, lost: false },
      ],
      lostIds: [MARK + 'p1'],
      distortion: 0.25,
    },
    factReport: { checked: 3, refused: 1, missingByKind: { number: 2, [MARK + '-kind']: 1 }, routineKept: 4 },
    ledger: [
      { entryId: MARK + 'rule', sourceIds: [MARK + 'a', MARK + 'b', MARK + 'c'], rationale: 'failure-cluster', instabilityScore: 0.25, reversible: true, rollbackStatus: 'active' },
      { entryId: MARK + 'd', sourceIds: [MARK + 'd'], rationale: 'routine-drop', instabilityScore: null, reversible: true, rollbackStatus: 'active' },
    ],
    undo: null,
  };
}

describe('toDreamPassLogRecord', () => {
  it('writes the sizes of a hand-written result, and nothing else', () => {
    const rec = toDreamPassLogRecord(handResult(), { passId: 'pass-7', now: 4242, bankSize: 9 });
    expect(rec).toEqual({
      schema: 1,
      passId: 'pass-7',
      now: 4242,
      fired: true,
      committed: false,
      // bank is the size given by the caller (9), not result.bank.length (1).
      counts: { bank: 9, region: 4, deferred: 2, merged: 3, droppedRoutine: 1, kept: 0, rules: 1, proposals: 2, refusedMerges: 3 },
      refusalReasons: { coverage: 2, length: 1, other: 1 },
      probe: { probes: 4, lost: 1, distortion: 0.25 },
      facts: { checked: 3, refused: 1, missingByKind: { number: 2, other: 1 }, routineKept: 4 },
      ledger: [
        { rationale: 'failure-cluster', sources: 3, instability: 0.25 },
        { rationale: 'routine-drop', sources: 1, instability: null },
      ],
      undoAvailable: false,
    } satisfies DreamPassLogRecord);
  });

  it('maps a real pass: each count is the length of the matching result field', () => {
    const res = realResult();
    // The scenario must exercise every part of the record, or the checks below prove little.
    expect(res.fired && res.committed).toBe(true);
    expect(res.rules.length).toBeGreaterThan(0);
    expect(res.droppedRoutineIds.length).toBeGreaterThan(0);
    expect(res.proposals.length).toBeGreaterThan(0);
    expect(res.refusedMerges.some((m) => m.reasons.includes('fact-presence'))).toBe(true);
    expect(res.ledger.length).toBeGreaterThan(1);
    expect(res.undo).not.toBeNull();

    const rec = toDreamPassLogRecord(res, { passId: INPUT.passId, now: INPUT.now, bankSize: bank().length });
    expect(rec.schema).toBe(1);
    expect(rec.passId).toBe('p1');
    expect(rec.now).toBe(1000);
    expect(rec.fired).toBe(true);
    expect(rec.committed).toBe(true);
    expect(rec.counts).toEqual({
      bank: 8,
      region: res.regionIds.length,
      deferred: res.deferredIds.length,
      merged: res.mergedIds.length,
      droppedRoutine: res.droppedRoutineIds.length,
      kept: res.keptIds.length,
      rules: res.rules.length,
      proposals: res.proposals.length,
      refusedMerges: res.refusedMerges.length,
    });
    expect(rec.refusalReasons['fact-presence']).toBe(res.refusedMerges.filter((m) => m.reasons.includes('fact-presence')).length);
    expect(rec.probe).toEqual({ probes: 1, lost: 0, distortion: 0 });
    expect(rec.facts).toEqual(res.factReport);
    expect(rec.facts).not.toBe(res.factReport);
    expect(rec.ledger).toEqual(res.ledger.map((l) => ({ rationale: l.rationale, sources: l.sourceIds.length, instability: l.instabilityScore })));
    expect(rec.undoAvailable).toBe(true);
  });

  it('holds no entry id, no content and no rule text', () => {
    for (const res of [realResult(), handResult()]) {
      // The result itself is full of the marker (ids, contents, rule text, probe ids)...
      expect(JSON.stringify(res)).toContain(MARK);
      // ...and the log line has none of it.
      const line = JSON.stringify(toDreamPassLogRecord(res, { passId: 'p1', now: 1000, bankSize: 8 }));
      expect(line.toLowerCase()).not.toContain(MARK);
    }
  });

  it('does not let free text in through the pass label', () => {
    const rec = toDreamPassLogRecord(handResult(), { passId: 'notes about ' + MARK, now: 1, bankSize: 1 });
    expect(rec.passId).toBe('pass');
  });

  it('records a pass the cadence gate held back as not fired, with zero counts', () => {
    const res = runDreamPass(bank(), { ...INPUT, sessionsSinceLast: 1 });
    expect(res.fired).toBe(false);
    const rec = toDreamPassLogRecord(res, { passId: 'p0', now: 5, bankSize: 8 });
    expect(rec.fired).toBe(false);
    expect(rec.committed).toBe(false);
    expect(rec.counts).toEqual({ bank: 8, region: 0, deferred: 0, merged: 0, droppedRoutine: 0, kept: 0, rules: 0, proposals: 0, refusedMerges: 0 });
    expect(rec.refusalReasons).toEqual({});
    expect(rec.ledger).toEqual([]);
    expect(rec.undoAvailable).toBe(false);
  });
});

describe('parseDreamPassLog', () => {
  const good = (): DreamPassLogRecord => toDreamPassLogRecord(handResult(), { passId: 'pass-7', now: 4242, bankSize: 9 });

  it('round-trips a written record', () => {
    expect(parseDreamPassLog(JSON.stringify(good()) + '\n')).toEqual([good()]);
  });

  it('skips blank lines, broken JSON, other schemas and records with a missing or non-numeric field', () => {
    const g = good();
    const lines = [
      '',
      'not json at all',
      '{"schema":1,"passId":"cut off',
      JSON.stringify({ ...g, schema: 2 }),
      JSON.stringify({ ...g, counts: { ...g.counts, merged: 'three' } }),
      JSON.stringify({ ...g, counts: { ...g.counts, rules: undefined } }),
      JSON.stringify({ ...g, now: null }),
      // A pass time no Date can hold would break a reader that formats it.
      JSON.stringify({ ...g, now: 1e300 }),
      JSON.stringify({ ...g, now: -5 }),
      JSON.stringify({ ...g, fired: 'yes' }),
      JSON.stringify({ ...g, probe: { probes: 1, lost: 0 } }),
      JSON.stringify({ ...g, ledger: [{ rationale: 'routine-drop', sources: 'one', instability: null }] }),
      JSON.stringify([g]),
      '42',
      'null',
      JSON.stringify({ ...g, now: 7 }),
      '   ',
      JSON.stringify({ ...g, now: 8 }),
    ];
    const parsed = parseDreamPassLog(lines.join('\n'));
    expect(parsed.map((r) => r.now)).toEqual([7, 8]);
    expect(parsed[0]).toEqual({ ...g, now: 7 });
  });

  it('leaves behind keys it does not know, and folds unknown names under other', () => {
    const g = good();
    const tampered = {
      ...g,
      passId: 'a label with ' + MARK,
      ids: [MARK + '-a'],
      counts: { ...g.counts, note: MARK },
      refusalReasons: { coverage: 1, [MARK]: 2 },
      facts: { ...g.facts, missingByKind: { number: 1, [MARK]: 5 }, tokens: [MARK] },
      ledger: [{ rationale: MARK, sources: 2, instability: null, entryId: MARK + '-a' }],
    };
    const [rec] = parseDreamPassLog(JSON.stringify(tampered));
    expect(JSON.stringify(rec)).not.toContain(MARK);
    expect(rec.passId).toBe('pass');
    expect(rec.refusalReasons).toEqual({ coverage: 1, other: 2 });
    expect(rec.facts.missingByKind).toEqual({ number: 1, other: 5 });
    expect(rec.ledger).toEqual([{ rationale: 'other', sources: 2, instability: null }]);
    expect(Object.keys(rec.counts).sort()).toEqual(Object.keys(g.counts).sort());
  });

  it('returns [] for empty text', () => {
    expect(parseDreamPassLog('')).toEqual([]);
  });
});

describe('appendDreamPassLog', () => {
  let dir: string;
  beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'dream-pass-log-')); });
  afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

  it('creates the directory and the file, then appends a second line without touching the first', () => {
    const path = join(dir, 'nested', 'memory', DREAM_PASS_LOG_FILE);
    const first = toDreamPassLogRecord(realResult(), { passId: 'p1', now: 1000, bankSize: 8 });
    const second = toDreamPassLogRecord(handResult(), { passId: 'p2', now: 2000, bankSize: 9 });
    expect(existsSync(path)).toBe(false);
    appendDreamPassLog(path, first);
    const afterFirst = readFileSync(path, 'utf8');
    expect(afterFirst.endsWith('\n')).toBe(true);
    expect(afterFirst.trimEnd().split('\n')).toHaveLength(1);
    appendDreamPassLog(path, second);
    const text = readFileSync(path, 'utf8');
    expect(text.startsWith(afterFirst)).toBe(true);
    expect(text.trimEnd().split('\n')).toHaveLength(2);
    expect(parseDreamPassLog(text)).toEqual([first, second]);
    expect(text.toLowerCase()).not.toContain(MARK);
  });

  it('writes only checked fields even when handed a record with extra keys', () => {
    const path = join(dir, DREAM_PASS_LOG_FILE);
    const dirty = { ...toDreamPassLogRecord(handResult(), { passId: 'p1', now: 1, bankSize: 1 }), ids: [MARK] } as DreamPassLogRecord;
    appendDreamPassLog(path, dirty);
    expect(readFileSync(path, 'utf8')).not.toContain(MARK);
  });

  it('throws on a record that fails the shape check and writes nothing', () => {
    const path = join(dir, DREAM_PASS_LOG_FILE);
    const ok = toDreamPassLogRecord(handResult(), { passId: 'p1', now: 1, bankSize: 1 });
    expect(() => appendDreamPassLog(path, { ...ok, now: Number.NaN })).toThrow();
    expect(() => appendDreamPassLog(path, { ...ok, now: 1e300 })).toThrow();
    expect(() => appendDreamPassLog(path, { ...ok, counts: { ...ok.counts, merged: -1 } })).toThrow();
    expect(existsSync(path)).toBe(false);
  });
});

describe('ReadWriteReflect dream-pass log', () => {
  let dir: string;
  beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'rwr-dream-log-')); });
  afterEach(() => { vi.restoreAllMocks(); rmSync(dir, { recursive: true, force: true }); });

  const make = (name: string, dreamPass: boolean, dreamPassLogPath?: string) => new ReadWriteReflect({
    longTerm: { path: join(dir, name + '.jsonl') },
    shortTerm: { reflectAt: 0 },
    features: { dreamPass, perishabilityRecency: false, scoredEviction: false },
    ...(dreamPassLogPath !== undefined ? { dreamPassLogPath } : {}),
  });
  const seed = async (m: ReadWriteReflect) => {
    await m.writeAsync(mk(MARK + '-a', 'harbour crane jammed at dawn ' + MARK, 1));
    await m.writeAsync(mk(MARK + '-b', 'harbour crane jammed again at dusk ' + MARK, 2));
  };
  const reflectTimes = async (m: ReadWriteReflect, n: number) => { for (let i = 0; i < n; i++) await m.reflect(); };

  it('appends one line per fired pass (the cadence is every 10th reflection)', async () => {
    const logPath = join(dir, 'audit', DREAM_PASS_LOG_FILE);
    const m = make('on', true, logPath);
    await seed(m);
    await reflectTimes(m, 9);
    // Nine reflections: the pass ran each time but never fired, so nothing was decided or logged.
    expect(m.lastDreamPass?.fired).toBe(false);
    expect(existsSync(logPath)).toBe(false);
    await m.reflect();
    expect(m.lastDreamPass?.fired).toBe(true);
    let recs = parseDreamPassLog(readFileSync(logPath, 'utf8'));
    expect(recs).toHaveLength(1);
    expect(recs[0].fired).toBe(true);
    expect(recs[0].counts.bank).toBe(2);
    expect(recs[0].passId).toMatch(/^rwr-\d+$/);
    await reflectTimes(m, 10);
    const text = readFileSync(logPath, 'utf8');
    recs = parseDreamPassLog(text);
    expect(recs).toHaveLength(2);
    expect(text.trimEnd().split('\n')).toHaveLength(2);
    expect(recs[1].now).toBeGreaterThanOrEqual(recs[0].now);
    // The entries' ids and text are in the stores, never in the log.
    expect(text.toLowerCase()).not.toContain(MARK);
  });

  it('writes nothing without a log path, and nothing when the dream pass is off', async () => {
    const noPath = make('nopath', true);
    await seed(noPath);
    await reflectTimes(noPath, 10);
    expect(noPath.lastDreamPass?.fired).toBe(true);

    const offPath = join(dir, 'off-audit', DREAM_PASS_LOG_FILE);
    const off = make('off', false, offPath);
    await seed(off);
    await reflectTimes(off, 10);
    expect(off.lastDreamPass).toBeNull();
    expect(existsSync(offPath)).toBe(false);

    // Only the two long-term files exist: no log appeared anywhere in the directory.
    expect(readdirSync(dir).sort()).toEqual(['nopath.jsonl', 'off.jsonl']);
  });

  it('keeps reflecting when the log cannot be written, and warns once', async () => {
    // The parent of the log path is a regular file, so the directory cannot be created.
    const blocker = join(dir, 'blocker');
    writeFileSync(blocker, 'x');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const m = make('blocked', true, join(blocker, DREAM_PASS_LOG_FILE));
    await seed(m);
    await reflectTimes(m, 9);
    const batch = await m.reflect();
    expect(batch).toBe(m.lastBatch);
    expect(batch).not.toBeNull();
    expect(m.lastDreamPass?.fired).toBe(true);
    await reflectTimes(m, 10);
    expect(m.lastDreamPass?.fired).toBe(true);
    const logWarnings = warn.mock.calls.filter((c) => String(c[0]).includes('dream-pass log append failed'));
    expect(logWarnings).toHaveLength(1);
    expect(readFileSync(blocker, 'utf8')).toBe('x');
  });
});
