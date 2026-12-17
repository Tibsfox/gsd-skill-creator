/**
 * Tests for dream/verdict-integrity. Expected values come from the task
 * specification and the cited papers, worked by hand in the comments; the
 * fixture log text is written with the real verdictLogLine (verdicts.ts), so
 * the parser is tested against the writer's format.
 */
import { describe, it, expect } from 'vitest';
import {
  bulkBursts, flipFlops, instrumentChanged, ledgerAsOf, parseVerdictLog, precisionWithAndWithout, reopened, unknownDreamLines,
  verdictIntegrityPhase, type VerdictLogLine,
} from '../verdict-integrity.js';
import { bodyHashOf, judgeFinding, migrateVerdicts, parseVerdicts, verdictLogLine, type FindingVerdict, type FindingVerdicts, type VerdictEntry } from '../verdicts.js';
import { legacyFindingKey } from '../finding-identity.js';
import type { DreamFinding, DreamSessionRecord, MemoryNote } from '../types.js';

const T0 = Date.parse('2026-12-10T00:00:00.000Z');
const SEC = 1_000;
const MIN = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString();
/** A well-formed ledger key: fk- and 20 hex digits. */
const key = (n: number) => 'fk-' + n.toString(16).padStart(20, '0');

function entry(verdict: FindingVerdict, ms: number, over: Partial<VerdictEntry> = {}): VerdictEntry {
  return { verdict, judgedAt: iso(ms), digest: 'ab'.repeat(10), phase: 'echo', rule: 'echo', members: 0, ...over };
}

type Row = [k: string, e: VerdictEntry, previous?: VerdictEntry];

function logText(rows: readonly Row[], eol = '\n'): string {
  return rows.map(([k, e, p]) => verdictLogLine(k, e, p)).join(eol) + eol;
}

function linesOf(rows: readonly Row[]): VerdictLogLine[] {
  const r = parseVerdictLog(logText(rows));
  expect(r.errors).toBe(0);
  return r.lines;
}

const SECRET = 'SECRET-NOTE-TEXT private reviewer words';

describe('parseVerdictLog: reads what verdictLogLine writes', () => {
  it('round-trips key, verdict, judgedAt, phase, rule, dreamId and previous, and drops the note', () => {
    const prev = entry('real', T0);
    const e = entry('false-positive', T0 + HOUR, { phase: 'thresholds', rule: 'sensitivity', dreamId: 'dream-a', note: SECRET });
    const r = parseVerdictLog(logText([[key(1), e, prev]]));
    expect(r.errors).toBe(0);
    // toEqual fails on any extra defined property, so a copied note would fail here.
    expect(r.lines).toEqual([{
      key: key(1), verdict: 'false-positive', judgedAt: iso(T0 + HOUR), phase: 'thresholds', rule: 'sensitivity', dreamId: 'dream-a',
      previous: { verdict: 'real', judgedAt: iso(T0) },
    }]);
    expect(JSON.stringify(r)).not.toContain('SECRET');
  });

  it('arXiv 2611.38501: CRLF line ends, blank lines and surrounding whitespace give the same result as plain LF', () => {
    const rows: Row[] = [[key(1), entry('real', T0)], [key(2), entry('stale', T0 + MIN), entry('real', T0 - DAY)], [key(1), entry('mixed', T0 + 2 * MIN)]];
    const lf = parseVerdictLog(logText(rows));
    const crlf = parseVerdictLog(logText(rows, '\r\n'));
    const padded = parseVerdictLog('\n  \r\n' + rows.map(([k, e, p]) => '   ' + verdictLogLine(k, e, p) + ' \t').join('\r\n\r\n') + '\r\n\r\n');
    expect(lf.lines).toHaveLength(3);
    expect(lf.errors).toBe(0);
    expect(crlf).toEqual(lf);
    expect(padded).toEqual(lf);
  });

  it('counts and skips each line that is not a well-formed verdict line; blank lines are not errors', () => {
    const good = verdictLogLine(key(1), entry('real', T0));
    const ok = JSON.parse(good) as Record<string, unknown>;
    const bad = [
      'not json',                                                    // 1: not JSON
      '[1,2]',                                                       // 2: not an object
      JSON.stringify({ ...ok, verdict: 'maybe' }),                   // 3: verdict outside FINDING_VERDICTS
      JSON.stringify({ ...ok, judgedAt: 'yesterday' }),              // 4: unreadable time
      JSON.stringify({ ...ok, key: 'k-1' }),                         // 5: key not fk- plus 20 hex digits
      JSON.stringify({ ...ok, previous: { verdict: 'maybe', judgedAt: iso(T0) } }), // 6: malformed previous
      JSON.stringify((({ digest: _d, ...rest }) => rest)(ok)),      // 7: no digest (verdictLogLine always writes one)
    ];
    const r = parseVerdictLog([good, '', ...bad, '   ', good].join('\n'));
    expect(r.errors).toBe(7);
    expect(r.lines).toHaveLength(2);
  });

  it('empty text: no lines, no errors', () => {
    expect(parseVerdictLog('')).toEqual({ lines: [], errors: 0 });
  });
});

describe('flipFlops: a verdict that changed two or more times (arXiv 2612.23467, auditing the record)', () => {
  it('real -> false-positive -> real is two changes: flagged with its sequence', () => {
    const l = linesOf([[key(1), entry('real', T0)], [key(1), entry('false-positive', T0 + HOUR)], [key(1), entry('real', T0 + 2 * HOUR)]]);
    expect(flipFlops(l)).toEqual([{ key: key(1), sequence: ['real', 'false-positive', 'real'] }]);
  });

  it('one change, or repeated identical verdicts, is not a flip-flop', () => {
    const l = linesOf([
      [key(1), entry('real', T0)], [key(1), entry('false-positive', T0 + HOUR)],                         // 1 change
      [key(2), entry('real', T0)], [key(2), entry('real', T0 + HOUR)], [key(2), entry('real', T0 + 2 * HOUR)], // 0 changes
    ]);
    expect(flipFlops(l)).toEqual([]);
  });

  it('two changes without a return (real -> stale -> false-positive) also count', () => {
    const l = linesOf([[key(1), entry('real', T0)], [key(1), entry('stale', T0 + HOUR)], [key(1), entry('false-positive', T0 + 2 * HOUR)]]);
    expect(flipFlops(l)).toEqual([{ key: key(1), sequence: ['real', 'stale', 'false-positive'] }]);
  });

  it('the previous verdict of the first line is history: false-positive (previous) -> real -> false-positive is two changes', () => {
    const l = linesOf([[key(1), entry('real', T0), entry('false-positive', T0 - DAY)], [key(1), entry('false-positive', T0 + HOUR)]]);
    expect(flipFlops(l)).toEqual([{ key: key(1), sequence: ['false-positive', 'real', 'false-positive'] }]);
  });

  it('goes by judgedAt, not file order', () => {
    // File order real(t3), real(t1), fp(t2) would be one change; in time order it is real, fp, real: two.
    const l = linesOf([[key(1), entry('real', T0 + 3 * HOUR)], [key(1), entry('real', T0 + HOUR)], [key(1), entry('false-positive', T0 + 2 * HOUR)]]);
    expect(flipFlops(l)).toEqual([{ key: key(1), sequence: ['real', 'false-positive', 'real'] }]);
  });
});

describe('bulkBursts: runs each within windowMs of the previous verdict, at least minCount long (defaults 15 min, 10)', () => {
  const at = (times: readonly number[], k = (i: number) => key(100 + i)) => linesOf(times.map((t, i) => [k(i), entry('real', t)] as Row));

  it('10 verdicts exactly 15 minutes apart are one burst (a gap equal to the window stays in the run)', () => {
    const times = Array.from({ length: 10 }, (_, i) => T0 + i * 15 * MIN);
    const b = bulkBursts(at(times));
    // start T0, end T0 + 9 * 15 min = T0 + 135 min
    expect(b).toEqual([{ start: iso(T0), end: iso(T0 + 135 * MIN), count: 10, keys: times.map((_, i) => key(100 + i)).sort() }]);
  });

  it('9 verdicts are not a burst', () => {
    expect(bulkBursts(at(Array.from({ length: 9 }, (_, i) => T0 + i * MIN)))).toEqual([]);
  });

  it('a gap of 15 minutes and 1 ms splits 10 verdicts into two runs of 5: no burst', () => {
    const times = Array.from({ length: 10 }, (_, i) => T0 + i * MIN + (i >= 5 ? 15 * MIN + 1 : 0));
    // gap between the 5th (T0+4min) and 6th (T0+5min+15min+1ms) is 16 min + 1 ms; all others 1 min.
    expect(bulkBursts(at(times))).toEqual([]);
    // With the gap at exactly 15 minutes (6th at T0+4min+15min) it is one run of 10.
    const joined = Array.from({ length: 10 }, (_, i) => (i < 5 ? T0 + i * MIN : T0 + 4 * MIN + 15 * MIN + (i - 5) * MIN));
    expect(bulkBursts(at(joined))).toHaveLength(1);
  });

  it('custom window and minimum; keys are distinct and sorted', () => {
    // window 60 s, min 3: times 0, 30 s, 60 s chain (gaps 30 s); 200 s is 140 s later: new run of 2 (200, 230): too short.
    const l = linesOf([
      [key(3), entry('real', T0)], [key(1), entry('real', T0 + 30 * SEC)], [key(3), entry('stale', T0 + 60 * SEC)],
      [key(4), entry('real', T0 + 200 * SEC)], [key(5), entry('real', T0 + 230 * SEC)],
    ]);
    expect(bulkBursts(l, { windowMs: 60 * SEC, minCount: 3 })).toEqual([{ start: iso(T0), end: iso(T0 + 60 * SEC), count: 3, keys: [key(1), key(3)] }]);
  });
});

describe('reopened: a verdict replaced by a different verdict inside a burst (arXiv 2612.23467, a claim the record does not settle)', () => {
  // Burst: 10 verdicts at T0 + i min, keys 10..19 (default window 15 min, min 10).
  const burstRows = (over: Record<number, Row>): Row[] => Array.from({ length: 10 }, (_, i) => over[i] ?? [key(10 + i), entry('false-positive', T0 + i * MIN)] as Row);

  it('reports replacements inside the burst, by previous field or by the earlier line; not same-verdict re-judgments, first verdicts or replacements outside', () => {
    const rows: Row[] = [
      [key(12), entry('real', T0 - 2 * DAY)],                                       // key 12 judged real long before
      [key(50), entry('real', T0 - DAY)], [key(50), entry('false-positive', T0 - DAY + HOUR)], // replaced, but outside any burst
      ...burstRows({
        0: [key(10), entry('false-positive', T0), entry('real', T0 - 3 * DAY)],          // previous real -> fp inside: reopened
        1: [key(11), entry('false-positive', T0 + MIN), entry('false-positive', T0 - DAY)], // fp -> fp: same verdict, not reopened
        2: [key(12), entry('false-positive', T0 + 2 * MIN)],                             // earlier line real -> fp inside: reopened
      }),
    ];
    const l = linesOf(rows);
    const b = bulkBursts(l);
    expect(b).toHaveLength(1);
    expect(b[0]!.count).toBe(10);
    expect(reopened(l, b).sort()).toEqual([key(10), key(12)].sort());
  });

  it('no bursts: nothing is reopened', () => {
    const l = linesOf([[key(1), entry('real', T0)], [key(1), entry('false-positive', T0 + MIN)]]);
    expect(reopened(l, bulkBursts(l))).toEqual([]);
  });
});

describe('instrumentChanged: arXiv 2505.22954, a score can move because the instrument changed', () => {
  const engines = new Map([['dream-old', 'E1'], ['dream-new', 'E2']]);
  const l = linesOf([
    [key(1), entry('real', T0, { dreamId: 'dream-old' })],                        // latest on E1: flagged
    [key(2), entry('real', T0, { dreamId: 'dream-new' })],                        // current engine: not flagged
    [key(3), entry('real', T0)],                                                  // no dreamId: unknown
    [key(4), entry('real', T0, { dreamId: 'dream-gone' })],                       // dream with no known engine: unknown
    [key(5), entry('real', T0, { dreamId: 'dream-old' })],
    [key(5), entry('false-positive', T0 + HOUR, { dreamId: 'dream-new' })],       // re-judged on E2: the carried verdict is current
  ]);

  it('flags carried verdicts whose finding came from another engine version', () => {
    expect(instrumentChanged(l, engines, 'E2')).toEqual([{ key: key(1), dreamId: 'dream-old', engine: 'E1' }]);
  });

  it('lines with no dreamId or an unknown dream are not flagged and are counted apart', () => {
    expect(unknownDreamLines(l, engines)).toBe(2);
    expect(instrumentChanged(l, engines, 'E1').map((c) => c.key)).toEqual([key(2), key(5)]);
  });
});

describe('precisionWithAndWithout, arXiv 2612.23467 UNSUPPORTED (rulePrecision: (real + stale) / (real + stale + false positive), mixed left out)', () => {
  const ledger: FindingVerdicts = {};
  // echo/echo: 5 real (keys 1-5), 5 false positive (keys 6-10).
  for (let i = 1; i <= 10; i++) ledger[key(i)] = entry(i <= 5 ? 'real' : 'false-positive', T0 + i * MIN);
  // replay/x: 1 real, 1 mixed.
  ledger[key(20)] = entry('real', T0, { phase: 'replay', rule: 'x' });
  ledger[key(21)] = entry('mixed', T0, { phase: 'replay', rule: 'x' });
  // survey/y: 2 false positive, both excluded below.
  ledger[key(30)] = entry('false-positive', T0, { phase: 'survey', rule: 'y' });
  ledger[key(31)] = entry('false-positive', T0, { phase: 'survey', rule: 'y' });
  const rows = precisionWithAndWithout(ledger, new Set([key(1), key(2), key(30), key(31)]));
  const row = (phase: string, rule: string) => rows.find((r) => r.phase === phase && r.rule === rule);

  it('echo: 5/10 = 0.5 over all; 2 real left out gives 3/8 = 0.375', () => {
    expect(row('echo', 'echo')).toEqual({ phase: 'echo', rule: 'echo', all: 0.5, withoutExcluded: 0.375, nAll: 10, nWithout: 8 });
  });

  it('replay: mixed counts in n but not in the ratio: 1/1 = 1 both ways, n 2', () => {
    expect(row('replay', 'x')).toEqual({ phase: 'replay', rule: 'x', all: 1, withoutExcluded: 1, nAll: 2, nWithout: 2 });
  });

  it('survey: 0/2 = 0 over all; every verdict left out gives no precision (null) and n 0', () => {
    expect(row('survey', 'y')).toEqual({ phase: 'survey', rule: 'y', all: 0, withoutExcluded: null, nAll: 2, nWithout: 0 });
    expect(rows).toHaveLength(3);
  });
});

describe('verdictIntegrityPhase', () => {
  // Scenario (nowMs = T0 + 10 days; current engine E2; dream-old ran E1, dream-new ran E2):
  //   F   echo/echo:  real @T0 (dream-old) -> false-positive @T0+1d -> real @T0+2d (dream-new). Flip-flop.
  //   B3  thresholds/sensitivity: real @T0+12h, then false-positive inside the burst (previous real). Reopened.
  //   B0..B9 thresholds/sensitivity: false-positive @T0+3d + i min (dream-new). One burst of 10.
  //   I   echo/drift: real @T0+4d from dream-old. Instrument changed.
  //   U   echo/drift: real @T0+4d+1h, no dreamId. Unknown dream.
  //   one garbage line; Z judged @nowMs+1 (after the cutoff).
  //   Ledger-only (no log line): X0..X9 thresholds/sensitivity @T0+5d + i h (X0..X4 real, X5..X9 fp); Y0 echo/echo fp @T0+6d.
  const NOW = T0 + 10 * DAY;
  const F = key(0xf), I = key(0x11), U = key(0x12), Z = key(0x13), Y0 = key(0x30);
  const B = (i: number) => key(0xb0 + i);
  const X = (i: number) => key(0xc0 + i);
  const TH = { phase: 'thresholds', rule: 'sensitivity' };
  const fNew = entry('real', T0 + 2 * DAY, { dreamId: 'dream-new', note: SECRET });
  const rows: Row[] = [
    [F, entry('real', T0, { dreamId: 'dream-old' })],
    [B(3), entry('real', T0 + 12 * HOUR, { ...TH, dreamId: 'dream-new' })],
    [F, entry('false-positive', T0 + DAY, { dreamId: 'dream-new' }), entry('real', T0)],
    [F, fNew, entry('false-positive', T0 + DAY)],
    ...Array.from({ length: 10 }, (_, i) => [B(i), entry('false-positive', T0 + 3 * DAY + i * MIN, { ...TH, dreamId: 'dream-new' }), ...(i === 3 ? [entry('real', T0 + 12 * HOUR, TH)] : [])] as Row),
    [I, entry('real', T0 + 4 * DAY, { rule: 'drift', dreamId: 'dream-old' })],
    [U, entry('real', T0 + 4 * DAY + HOUR, { rule: 'drift' })],
    [Z, entry('real', NOW + 1, { dreamId: 'dream-new' })],
  ];
  const logTextAll = logText(rows) + 'garbage line\n';
  const ledger: FindingVerdicts = {
    [F]: fNew,
    [I]: entry('real', T0 + 4 * DAY, { rule: 'drift', dreamId: 'dream-old' }),
    [U]: entry('real', T0 + 4 * DAY + HOUR, { rule: 'drift' }),
    [Z]: entry('real', NOW + 1, { dreamId: 'dream-new' }),
    [Y0]: entry('false-positive', T0 + 6 * DAY, { dreamId: 'dream-new' }),
  };
  for (let i = 0; i < 10; i++) ledger[B(i)] = entry('false-positive', T0 + 3 * DAY + i * MIN, { ...TH, dreamId: 'dream-new' });
  for (let i = 0; i < 10; i++) ledger[X(i)] = entry(i < 5 ? 'real' : 'false-positive', T0 + 5 * DAY + i * HOUR, { ...TH, dreamId: 'dream-new' });
  const engines = new Map([['dream-old', 'E1'], ['dream-new', 'E2']]);
  const phase = verdictIntegrityPhase({ logText: logTextAll, ledger, engineByDream: engines, currentEngine: 'E2', nowMs: NOW });

  it('has the phase shape the spec asks for', () => {
    expect(phase.id).toBe('verdict-integrity');
    expect(phase.title).toBe('Verdict integrity');
    expect(phase.stage).toBe('Hypnagogia');
    // One sentence: ends with a full stop and has no sentence break before it.
    expect(phase.summary.endsWith('.')).toBe(true);
    expect(phase.summary.slice(0, -1)).not.toMatch(/[.!?]\s/);
    expect(phase.papers.map((p) => p.arxiv)).toEqual(expect.arrayContaining(['2612.23467', '2505.22954']));
    for (const p of phase.papers) expect(p.use.length).toBeGreaterThan(0);
  });

  it('stats, worked by hand from the scenario', () => {
    expect(phase.stats).toMatchObject({
      verdicts: 27,              // 16 log lines in the cutoff (F 3, B3 early 1, burst 10, I 1, U 1) + 11 ledger-only (X0..X9, Y0)
      keys: 24,                  // F, B0..B9, I, U, X0..X9, Y0
      'flip-flops': 1,           // F
      bursts: 1,                 // B0..B9 at 1-minute gaps; every other gap is an hour or more
      'burst verdicts': 10,
      reopened: 1,               // B3
      'instrument-changed': 1,   // I (latest from dream-old, engine E1)
      'unknown-dream lines': 1,  // U
      'burst-only rules': 0,     // every rule has verdicts outside the burst
    });
    expect(phase.stats['bad lines']).toBe(1);
    expect(phase.stats['after cutoff']).toBe(1);
  });

  it('findings (arXiv 2612.23467, 2505.22954): flip-1 and reopen-1 are review; engine and precision-sensitivity are info', () => {
    const sev = Object.fromEntries(phase.findings.map((f) => [f.id, f.severity]));
    expect(sev).toEqual({ 'flip-1': 'review', 'reopen-1': 'review', engine: 'info', 'precision-sensitivity': 'info' });
    expect(phase.findings.find((f) => f.id === 'flip-1')!.detail).toContain(F);
    expect(phase.findings.find((f) => f.id === 'reopen-1')!.detail).toContain(B(3));
    expect(phase.findings.find((f) => f.id === 'engine')!.detail).toContain('E1');
  });

  it('arXiv 2612.23467: thresholds/sensitivity: 5/20 = 25.0% over all, 5/10 = 50.0% without the 10 burst verdicts (+25 points)', () => {
    // all: real X0..X4 = 5, fp B0..B9 + X5..X9 = 15 -> 5/20; without B0..B9: 5/10.
    const f = phase.findings.find((x) => x.id === 'precision-sensitivity')!;
    expect(f.detail).toContain('25.0%');
    expect(f.detail).toContain('50.0%');
    expect(f.title).toContain('+25.0');
  });

  it('memoryIds and evidence are always empty, and a reviewer note never reaches the phase', () => {
    for (const f of phase.findings) {
      expect(f.memoryIds).toEqual([]);
      expect(f.evidence).toEqual([]);
    }
    expect(logTextAll).toContain('SECRET-NOTE-TEXT');
    expect(JSON.stringify(phase)).not.toContain('SECRET-NOTE-TEXT');
  });

  it('empty log and ledger: no findings and zero counts', () => {
    const p = verdictIntegrityPhase({ logText: '', ledger: {}, engineByDream: new Map(), currentEngine: 'E2', nowMs: NOW });
    expect(p.findings).toEqual([]);
    expect(p.stats).toMatchObject({ verdicts: 0, keys: 0, 'flip-flops': 0, bursts: 0, 'burst verdicts': 0, reopened: 0, 'instrument-changed': 0, 'unknown-dream lines': 0 });
  });

  it('arXiv 2612.23467 cutoff: verdicts judged after nowMs are counted, never used', () => {
    // A burst of 10 that lies after the cutoff is not seen.
    const late = logText(Array.from({ length: 10 }, (_, i) => [key(i), entry('real', NOW + 1 + i * MIN)] as Row));
    const p = verdictIntegrityPhase({ logText: late, ledger: {}, engineByDream: new Map(), currentEngine: 'E2', nowMs: NOW });
    expect(p.stats).toMatchObject({ verdicts: 0, bursts: 0, 'after cutoff': 10 });
    // The same log with nowMs past it: one burst of 10.
    const q = verdictIntegrityPhase({ logText: late, ledger: {}, engineByDream: new Map(), currentEngine: 'E2', nowMs: NOW + DAY });
    expect(q.stats).toMatchObject({ verdicts: 10, bursts: 1, 'burst verdicts': 10 });
  });

  it('ledger verdicts with no log line join the timeline, so a burst recorded before the log existed is seen', () => {
    const led: FindingVerdicts = {};
    for (let i = 0; i < 10; i++) led[key(i)] = entry('real', T0 + i * MIN);
    const p = verdictIntegrityPhase({ logText: '', ledger: led, engineByDream: new Map(), currentEngine: 'E2', nowMs: NOW });
    expect(p.stats).toMatchObject({ verdicts: 10, bursts: 1, 'burst verdicts': 10 });
    // echo/echo: 10/10 = 1.0 over all; every verdict is a burst verdict, so there is no value without them:
    // counted as a burst-only rule, not reported as a precision move.
    expect(p.stats['burst-only rules']).toBe(1);
    expect(p.findings.filter((f) => f.id.startsWith('precision-'))).toEqual([]);
  });

  it('arXiv 2612.23467: a precision move of exactly 10 points is reported, one of 6.7 points is not', () => {
    // Burst: K0..K9 at T0 + i min (rule boundary: K0 real, K1..K9 mixed) and M0 (rule under, fp) at T0 + 30 s.
    // Outside: boundary L0, L1 real, L2, L3 fp; under N0..N5 real, N6..N8 fp; one hour apart from T0 + 1 day.
    // boundary: all (K0, L0, L1 real; L2, L3 fp) = 3/5 = 0.6; without K0..K9 = 2/4 = 0.5: -10.0 points (0.6 - 0.5 is below 0.1 in floating point).
    // under: all 6/10 = 0.6; without M0 = 6/9 = 0.667: +6.7 points.
    const P = { phase: 'p' };
    const led: FindingVerdicts = {};
    for (let i = 0; i < 10; i++) led[key(0x100 + i)] = entry(i === 0 ? 'real' : 'mixed', T0 + i * MIN, { ...P, rule: 'boundary' });
    led[key(0x200)] = entry('false-positive', T0 + 30 * SEC, { ...P, rule: 'under' });
    for (let i = 0; i < 4; i++) led[key(0x300 + i)] = entry(i < 2 ? 'real' : 'false-positive', T0 + DAY + i * HOUR, { ...P, rule: 'boundary' });
    for (let i = 0; i < 9; i++) led[key(0x400 + i)] = entry(i < 6 ? 'real' : 'false-positive', T0 + 2 * DAY + i * HOUR, { ...P, rule: 'under' });
    const p = verdictIntegrityPhase({ logText: '', ledger: led, engineByDream: new Map(), currentEngine: 'E2', nowMs: NOW });
    expect(p.stats).toMatchObject({ bursts: 1, 'burst verdicts': 11 });
    const ids = p.findings.map((f) => f.id);
    expect(ids).toContain('precision-boundary');
    expect(ids).not.toContain('precision-under');
  });

  it('arXiv 2612.23467 precision ids are unique and carry no phase separator when two phases share a rule name or a rule holds a slash', () => {
    // Phases a and b, rule "same"; phase c, rule "x/y". Each: one fp inside the burst, one real outside:
    // all 1/2 = 0.5, without 1/1 = 1.0: +50 points, so all three are reported.
    const led: FindingVerdicts = {};
    const groups = [{ phase: 'a', rule: 'same' }, { phase: 'b', rule: 'same' }, { phase: 'c', rule: 'x/y' }];
    groups.forEach((g, gi) => {
      led[key(0x500 + gi)] = entry('false-positive', T0 + gi * MIN, g);
      led[key(0x600 + gi)] = entry('real', T0 + DAY + gi * HOUR, g);
    });
    for (let i = 0; i < 7; i++) led[key(0x700 + i)] = entry('mixed', T0 + (3 + i) * MIN, { phase: 'z', rule: 'filler' }); // burst reaches 10
    const p = verdictIntegrityPhase({ logText: '', ledger: led, engineByDream: new Map(), currentEngine: 'E2', nowMs: NOW });
    const ids = p.findings.filter((f) => f.id.startsWith('precision-')).map((f) => f.id);
    expect(ids).toHaveLength(3);
    expect(new Set(ids).size).toBe(3);
    for (const id of ids) expect(id).not.toContain('/');
  });

  it('a precision id depends on the rule names in the ledger, not on which rules moved this run', () => {
    // Phase a rule "same" moves (fp inside the burst, real outside: 0.5 -> 1.0); phase b rule "same" has
    // one real verdict outside the burst (1.0 both ways, no move). The id is the same whether or not b exists.
    const base: FindingVerdicts = {};
    base[key(0x800)] = entry('false-positive', T0, { phase: 'a', rule: 'same' });
    base[key(0x801)] = entry('real', T0 + DAY, { phase: 'a', rule: 'same' });
    for (let i = 0; i < 9; i++) base[key(0x900 + i)] = entry('mixed', T0 + (1 + i) * MIN, { phase: 'z', rule: 'filler' });
    const withB: FindingVerdicts = { ...base, [key(0x802)]: entry('real', T0 + 2 * DAY, { phase: 'b', rule: 'same' }) };
    const idsOf = (led: FindingVerdicts) => verdictIntegrityPhase({ logText: '', ledger: led, engineByDream: new Map(), currentEngine: 'E2', nowMs: NOW })
      .findings.filter((f) => f.id.startsWith('precision-')).map((f) => f.id);
    expect(idsOf(withB)).toHaveLength(1);
    expect(idsOf(base)).toHaveLength(1);
    // b's rule exists in the ledger in both runs below, so the id is fixed by the ledger, not by which rules moved.
    const bMoving: FindingVerdicts = { ...withB, [key(0x803)]: entry('false-positive', T0 + 9 * MIN + 30 * SEC, { phase: 'b', rule: 'same' }) };
    expect(idsOf(bMoving)).toEqual(expect.arrayContaining(idsOf(withB)));
  });

  it('arXiv 2612.23467 flip numbers are stable when the log grows: an earlier flip-flop keeps flip-1', () => {
    // Key 1 sorts first and was judged first, but its second change comes after key 2's.
    const base: Row[] = [
      [key(1), entry('real', T0 - DAY)],
      [key(2), entry('real', T0)], [key(2), entry('false-positive', T0 + HOUR)], [key(2), entry('real', T0 + 2 * HOUR)],
    ];
    const grown: Row[] = [...base, [key(1), entry('false-positive', T0 + 3 * HOUR)], [key(1), entry('real', T0 + 4 * HOUR)]];
    const run = (r: Row[]) => verdictIntegrityPhase({ logText: logText(r), ledger: {}, engineByDream: new Map(), currentEngine: 'E2', nowMs: NOW }).findings;
    const before = run(base);
    const after = run(grown);
    expect(before.map((f) => f.id)).toEqual(['flip-1']);
    expect(before[0]!.detail).toContain(key(2));
    expect(after.find((f) => f.id === 'flip-1')!.detail).toContain(key(2));
    expect(after.find((f) => f.id === 'flip-2')!.detail).toContain(key(1));
  });
});

describe('verdictIntegrityPhase: the evidence cutoff reads the ledger as it stood at nowMs (arXiv 2612.23467)', () => {
  // Rule echo/r. R0..R4 real, one hour apart from T0 (outside any burst). B0..B9 false-positive at
  // T0 + 1 day + i min: one burst of 10 (default window 15 min, minimum 10). nowMs = T0 + 10 days.
  // Precision at nowMs, by rulePrecision ((real + stale) / (real + stale + false positive)):
  //   all verdicts 5 / (5 + 10) = 33.3% (n=15); without the 10 burst verdicts 5 / 5 = 100.0% (n=5): +66.7 points.
  // After nowMs the 10 burst keys are re-judged real, one per hour. The ledger keeps only the latest
  // verdict, so a re-run at the same nowMs has to rebuild the state at nowMs to give the same answer.
  const NOW = T0 + 10 * DAY;
  const R_ = { phase: 'echo', rule: 'r' };
  const Rk = (i: number) => key(0xa00 + i);
  const Bk = (i: number) => key(0xb00 + i);
  const rReal = (i: number) => entry('real', T0 + i * HOUR, R_);
  const bFp = (i: number) => entry('false-positive', T0 + DAY + i * MIN, R_);
  const bLate = (i: number) => entry('real', NOW + (i + 1) * HOUR, R_);
  const run = (rows: readonly Row[], ledger: FindingVerdicts) =>
    verdictIntegrityPhase({ logText: rows.length ? logText(rows) : '', ledger, engineByDream: new Map(), currentEngine: 'E2', nowMs: NOW });
  const ledgerOf = (b: (i: number) => VerdictEntry): FindingVerdicts => {
    const led: FindingVerdicts = {};
    for (let i = 0; i < 5; i++) led[Rk(i)] = rReal(i);
    for (let i = 0; i < 10; i++) led[Bk(i)] = b(i);
    return led;
  };
  const rRows: Row[] = Array.from({ length: 5 }, (_, i) => [Rk(i), rReal(i)] as Row);
  const bRows: Row[] = Array.from({ length: 10 }, (_, i) => [Bk(i), bFp(i)] as Row);
  const lateRows = (withPrevious: boolean): Row[] => Array.from({ length: 10 }, (_, i) => (withPrevious ? [Bk(i), bLate(i), bFp(i)] : [Bk(i), bLate(i)]) as Row);
  const expectMove = (p: ReturnType<typeof run>) => {
    const f = p.findings.find((x) => x.id === 'precision-r');
    expect(f, 'precision-r').toBeDefined();
    expect(f!.title).toContain('+66.7');
    expect(f!.detail).toContain('33.3% (n=15)');
    expect(f!.detail).toContain('100.0% (n=5)');
  };
  const withoutCutoffStat = (p: ReturnType<typeof run>) => { const { 'after cutoff': _a, ...rest } = p.stats; return rest; };

  it('a re-judgment logged after nowMs leaves the answer at nowMs unchanged', () => {
    const before = run([...rRows, ...bRows], ledgerOf(bFp));
    expectMove(before);
    expect(before.stats).toMatchObject({ verdicts: 15, bursts: 1, 'burst verdicts': 10, 'after cutoff': 0 });
    // The log grows by 10 lines after nowMs, each recording the false-positive it replaced; the ledger holds the new verdicts.
    const after = run([...rRows, ...bRows, ...lateRows(true)], ledgerOf(bLate));
    expectMove(after);
    expect(after.findings).toEqual(before.findings);
    expect(after.stats).toMatchObject({ verdicts: 15, bursts: 1, 'burst verdicts': 10, 'after cutoff': 10 });
    expect(withoutCutoffStat(after)).toEqual(withoutCutoffStat(before));
  });

  it('without a previous field on the later lines, the key\'s latest line at or before nowMs gives its state', () => {
    const before = run([...rRows, ...bRows], ledgerOf(bFp));
    const after = run([...rRows, ...bRows, ...lateRows(false)], ledgerOf(bLate));
    expectMove(after);
    expect(after.findings).toEqual(before.findings);
  });

  it('burst verdicts known only to the ledger at nowMs are recovered from the previous field of the first later line', () => {
    // First run: the log holds R0..R4 only; B0..B9 are ledger-only verdicts (recorded before the log existed).
    const before = run(rRows, ledgerOf(bFp));
    expectMove(before);
    expect(before.stats).toMatchObject({ verdicts: 15, bursts: 1, 'burst verdicts': 10, 'ledger-only verdicts': 10, 'after cutoff': 0 });
    // Re-judged after nowMs: each new line's previous is the ledger-only false-positive it replaced.
    const after = run([...rRows, ...lateRows(true)], ledgerOf(bLate));
    expectMove(after);
    expect(after.findings).toEqual(before.findings);
    expect(after.stats).toMatchObject({ verdicts: 15, bursts: 1, 'burst verdicts': 10, 'ledger-only verdicts': 10, 'after cutoff': 10 });
    expect(withoutCutoffStat(after)).toEqual(withoutCutoffStat(before));
  });

  it('a key first judged after nowMs, with no earlier verdict, is not in the ledger at nowMs', () => {
    // R0..R4 real and B0..B9 first judged after nowMs (no previous): at nowMs only R0..R4 exist, 5/5 = 100%, no burst.
    const p = run([...rRows, ...lateRows(false)], ledgerOf(bLate));
    expect(p.stats).toMatchObject({ verdicts: 5, bursts: 0, 'after cutoff': 10, 'ledger-only verdicts': 0 });
    expect(p.findings).toEqual([]);
  });
});

describe('ledgerAsOf: each ledger key\'s verdict as it stood at nowMs', () => {
  const NOW = T0 + 10 * DAY;
  const pick = (e: VerdictEntry | undefined) => e && { verdict: e.verdict, judgedAt: e.judgedAt, phase: e.phase, rule: e.rule, dreamId: e.dreamId };

  it('keeps an entry judged at or before nowMs as it is', () => {
    const e = entry('real', NOW, { dreamId: 'dream-a' });
    expect(ledgerAsOf({ [key(1)]: e }, [], NOW)).toEqual({ [key(1)]: e });
  });

  it('prefers the replaced verdict of the first later line when it is newer than the latest earlier line', () => {
    // Logged fp at T0; an unlogged real at T0 + 1 day (the ledger then); after nowMs a line replaced that real.
    const l = linesOf([[key(1), entry('false-positive', T0, { dreamId: 'dream-a' })], [key(1), entry('stale', NOW + HOUR), entry('real', T0 + DAY)]]);
    const out = ledgerAsOf({ [key(1)]: entry('stale', NOW + HOUR) }, l, NOW);
    expect(pick(out[key(1)])).toEqual({ verdict: 'real', judgedAt: iso(T0 + DAY), phase: 'echo', rule: 'echo', dreamId: undefined });
  });

  it('falls back to the latest line at or before nowMs when the replaced verdict was judged after nowMs or is absent', () => {
    // The first later line replaced a verdict from NOW + 1 min (after nowMs): the state at nowMs is the fp line at T0.
    const l = linesOf([[key(1), entry('false-positive', T0, { dreamId: 'dream-a' })], [key(1), entry('stale', NOW + HOUR), entry('real', NOW + MIN)]]);
    const out = ledgerAsOf({ [key(1)]: entry('stale', NOW + HOUR) }, l, NOW);
    expect(pick(out[key(1)])).toEqual({ verdict: 'false-positive', judgedAt: iso(T0), phase: 'echo', rule: 'echo', dreamId: 'dream-a' });
  });

  it('leaves out a key with no verdict at nowMs, and never adds a key only the log holds', () => {
    const l = linesOf([[key(1), entry('real', NOW + HOUR)], [key(2), entry('real', T0)]]);
    expect(ledgerAsOf({ [key(1)]: entry('real', NOW + HOUR) }, l, NOW)).toEqual({});
  });
});


describe('verdictIntegrityPhase: a re-keyed verdict is counted once (dream judge --migrate)', () => {
  // Specification (release review): six verdicts logged under their finding/v2 keys, then the ledger migrated to
  // identity v3 with no log line written. Each verdict is one verdict of one key: 6 verdicts, 6 keys, no burst
  // (6 is under the minimum of 10) and 6 instrument-changed (dream d0 ran E1, the current engine is E2), both for a
  // ledger migrated from now on and for one migrated before the old keys were recorded.
  const NOW = T0 + DAY;
  const memory = (id: string): MemoryNote => ({
    id, name: id.replace(/\.md$/, ''), description: 'd', type: 'feedback', modifiedMs: 1, withheld: false, indexed: true, findingIds: [], links: [], bodyHash: bodyHashOf(id + ' body'),
  });
  // echo is a relation phase: its identity key is phase, rule and members, so every finding is re-keyed.
  const findings: DreamFinding[] = Array.from({ length: 6 }, (_, i) => ({
    id: 'echo/echo-' + i, title: 'Echo family ' + i, detail: 'd', memoryIds: ['m' + i + 'a.md', 'm' + i + 'b.md'], evidence: [], action: 'a', severity: 'review',
  }));
  const record: Pick<DreamSessionRecord, 'dreamId' | 'phases' | 'memories'> = {
    dreamId: 'd0',
    phases: [{ id: 'echo', title: 'Echo', stage: 's', summary: '', papers: [], findings, stats: {} }],
    memories: findings.flatMap((f) => f.memoryIds).map(memory),
  };
  const oldKey = (i: number) => legacyFindingKey('echo', findings[i]!);
  const v2 = (i: number) => entry(i % 2 === 0 ? 'real' : 'false-positive', T0 + i * MIN, { dreamId: 'd0', members: 2 });
  const log = logText(findings.map((_, i) => [oldKey(i), v2(i)] as Row));
  const migration = migrateVerdicts(parseVerdicts(Object.fromEntries(findings.map((_, i) => [oldKey(i), v2(i)]))), [record]);
  // Through JSON and parseVerdicts, as the ledger file is read.
  const migrated = parseVerdicts(JSON.parse(JSON.stringify(migration.verdicts)));
  // The ledger migrated before the old keys were recorded: the same entries without formerKeys.
  const migratedBare = parseVerdicts(JSON.parse(JSON.stringify(migration.verdicts, (k, v) => (k === 'formerKeys' ? undefined : v))));
  const engines = new Map([['d0', 'E1']]);
  const phaseOf = (logText: string, ledger: FindingVerdicts) => verdictIntegrityPhase({ logText, ledger, engineByDream: engines, currentEngine: 'E2', nowMs: NOW });

  it('the fixture re-keys all six verdicts', () => {
    expect(migration.migrated).toBe(6);
    const old = new Set(findings.map((_, i) => oldKey(i)));
    expect(Object.keys(migrated)).toHaveLength(6);
    for (const k of Object.keys(migrated)) expect(old.has(k)).toBe(false);
    expect(Object.values(migratedBare).every((e) => e.formerKeys === undefined)).toBe(true);
  });

  it.each([['with the old keys recorded', migrated], ['migrated before the old keys were recorded', migratedBare]] as const)('%s: 6 verdicts, 6 keys, no burst, 6 instrument-changed', (_label, ledger) => {
    const s = phaseOf(log, ledger).stats;
    expect(s.verdicts).toBe(6);
    expect(s.keys).toBe(6);
    expect(s.bursts).toBe(0);
    expect(s['instrument-changed']).toBe(6);
    expect(s['ledger-only verdicts']).toBe(0);
  });

  it.each([['with the old keys recorded', migrated], ['migrated before the old keys were recorded', migratedBare]] as const)('%s: a finding re-judged after the migrate is still one key', (_label, ledger) => {
    const res = judgeFinding(record, 'echo/echo-0', 'stale', { nowMs: T0 + 2 * HOUR }, ledger);
    if ('error' in res) throw new Error(res.error);
    const s = phaseOf(log + verdictLogLine(res.key, res.entry, res.replaced) + '\n', parseVerdicts(JSON.parse(JSON.stringify(res.verdicts)))).stats;
    // Six logged verdicts and the new one; one key per finding; one change of verdict on echo-0 is no flip-flop.
    expect(s.verdicts).toBe(7);
    expect(s.keys).toBe(6);
    expect(s['instrument-changed']).toBe(6);
    expect(s['flip-flops']).toBe(0);
    expect(s['ledger-only verdicts']).toBe(0);
  });

  it('old keys recorded in formerKeys are read as the entry key even when no time matches (two verdicts merged by a migrate)', () => {
    const K = key(0x501), X = key(0x502), Y = key(0x503);
    // X: the earlier verdict the migrate dropped; Y: the old key of the verdict it kept under K.
    const ledger: FindingVerdicts = { [K]: entry('false-positive', T0 + HOUR, { dreamId: 'd0', identity: 3, unit: 'whole', formerKeys: [X, Y] }) };
    const twoLines = logText([[X, entry('real', T0, { dreamId: 'd0' })], [Y, entry('false-positive', T0 + HOUR, { dreamId: 'd0' })]]);
    const s = phaseOf(twoLines, parseVerdicts(JSON.parse(JSON.stringify(ledger)))).stats;
    expect(s.verdicts).toBe(2);
    expect(s.keys).toBe(1);
    expect(s['instrument-changed']).toBe(1);
    expect(s['ledger-only verdicts']).toBe(0);
  });

  it('a logged line at the same time with a different verdict is not taken for the migrated verdict', () => {
    const k0 = Object.keys(migratedBare).find((k) => migratedBare[k]!.judgedAt === iso(T0))!;
    const other = logText(findings.map((_, i) => [oldKey(i), i === 0 ? entry('stale', T0, { dreamId: 'd0', members: 2 }) : v2(i)] as Row));
    const s = phaseOf(other, migratedBare).stats;
    // The stale line stays its own key, and the ledger's real verdict of echo-0 is a verdict the log does not hold.
    expect(s.verdicts).toBe(7);
    expect(s.keys).toBe(7);
    expect(s['ledger-only verdicts']).toBe(1);
    expect(k0).toBeDefined();
  });
});
