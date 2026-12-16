import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  attemptId,
  canonicalAttempt,
  childrenCount,
  classifyOutcome,
  latestForTarget,
  lineageOf,
  outcomeCounts,
  parseAttemptLog,
  predictionCalibration,
  revertCandidate,
  serializeAttempt,
  validateAttempt,
} from './attempt-ledger.js';
import type { AttemptRecord, OutcomeLabel } from './types.js';

const SKILL = { kind: 'skill' as const, name: 'commit-style' };

/** A minimal valid record; fields overridden per test. */
function rec(over: Partial<AttemptRecord> & { id: string }): AttemptRecord {
  return {
    schema: 1,
    target: SKILL,
    parentId: null,
    createdAt: '2026-12-16T10:00:00.000Z',
    proposer: 'session-a',
    changedPaths: ['.claude/skills/commit-style/SKILL.md'],
    outcome: 'BASELINE',
    ...over,
  };
}

/** A record with every optional field populated. */
const FULL: AttemptRecord = {
  schema: 1,
  id: '0123456789abcdef',
  target: { kind: 'skill', name: 'commit-style', path: '.claude/skills/commit-style/SKILL.md' },
  parentId: 'fedcba9876543210',
  createdAt: '2026-12-16T10:00:00.000+02:00',
  proposer: 'session-a',
  verifier: 'session-b',
  diagnosis: { failureLabel: 'unverified requirement', categories: ['roles', 'routing'], summary: 'no check before coding' },
  changedPaths: ['.claude/skills/commit-style/SKILL.md', '.claude/skills/commit-style/triggering.test.md'],
  contentHash: 'abc123',
  scoreBefore: 0.5,
  scoreAfter: 0.75,
  delta: 0.25,
  prediction: { expectedDelta: 0.125, rationale: 'one routing fix' },
  perItem: [{ itemId: 'probe-1', before: 0, after: 1 }, { itemId: 'probe-2', before: 1, after: 1 }],
  outcome: 'IMPROVED',
  gate: { decision: 'commit', reasons: ['paired gain'] },
  tamper: ['own-test-edited', 'self-judged'],
  evaluatorHash: 'eval-hash-1',
  notes: 'line one\nline two',
};

describe('canonicalAttempt', () => {
  it('sorts keys at every level and drops undefined fields', () => {
    const r = {
      schema: 1 as const,
      target: { name: 'x', kind: 'skill' as const },
      parentId: null,
      createdAt: '2026-12-16T10:00:00Z',
      proposer: 'p',
      changedPaths: [] as string[],
      outcome: 'BASELINE' as const,
      notes: undefined,
    };
    // Hand-sorted: changedPaths < createdAt ('h' < 'r') < outcome < parentId < proposer ('a' < 'r') < schema < target; kind < name.
    expect(canonicalAttempt(r)).toBe(
      '{"changedPaths":[],"createdAt":"2026-12-16T10:00:00Z","outcome":"BASELINE","parentId":null,"proposer":"p","schema":1,"target":{"kind":"skill","name":"x"}}',
    );
  });

  it('gives the same string for the same content in any key order', () => {
    const a = { schema: 1 as const, target: SKILL, parentId: null, createdAt: '2026-12-16T10:00:00Z', proposer: 'p', changedPaths: ['b', 'a'], outcome: 'BASELINE' as const, diagnosis: { summary: 's', categories: ['tools' as const] } };
    const b = { diagnosis: { categories: ['tools' as const], summary: 's' }, outcome: 'BASELINE' as const, changedPaths: ['b', 'a'], proposer: 'p', createdAt: '2026-12-16T10:00:00Z', parentId: null, target: { name: 'commit-style', kind: 'skill' as const }, schema: 1 as const };
    expect(canonicalAttempt(a)).toBe(canonicalAttempt(b));
    // Arrays keep their order: ["b","a"] is content, not a set.
    expect(canonicalAttempt(a)).toContain('"changedPaths":["b","a"]');
    expect(canonicalAttempt(a)).toContain('"diagnosis":{"categories":["tools"],"summary":"s"}');
  });
});

describe('attemptId', () => {
  const r = { schema: 1 as const, target: { kind: 'skill' as const, name: 'x' }, parentId: null, createdAt: '2026-12-16T10:00:00Z', proposer: 'p', changedPaths: [] as string[], outcome: 'BASELINE' as const };
  const literal = '{"changedPaths":[],"createdAt":"2026-12-16T10:00:00Z","outcome":"BASELINE","parentId":null,"proposer":"p","schema":1,"target":{"kind":"skill","name":"x"}}';

  it('is the first 16 hex chars of sha256 of the canonical JSON (spec)', () => {
    const expected = createHash('sha256').update(literal, 'utf8').digest('hex').slice(0, 16);
    expect(attemptId(r)).toBe(expected);
    expect(attemptId(r)).toMatch(/^[0-9a-f]{16}$/);
  });

  it('same content gives the same id; different content a different id', () => {
    expect(attemptId({ ...r })).toBe(attemptId(r));
    expect(attemptId({ ...r, proposer: 'q' })).not.toBe(attemptId(r));
  });

  it('ignores an id present at run time, so a full record reproduces its own id', () => {
    const id = attemptId(r);
    const full = { ...r, id } as AttemptRecord;
    expect(attemptId(full)).toBe(id);
  });
});

describe('validateAttempt', () => {
  it('accepts a record with every optional field and rebuilds it unchanged', () => {
    const v = validateAttempt(JSON.parse(JSON.stringify(FULL)));
    expect(v.ok).toBe(true);
    if (v.ok) expect(v.record).toEqual(FULL);
  });

  it('drops keys outside the AttemptRecord shape', () => {
    const v = validateAttempt({ ...rec({ id: 'a' }), extra: 'secret', target: { ...SKILL, extra: 1 } });
    expect(v.ok).toBe(true);
    if (v.ok) {
      expect(v.record).not.toHaveProperty('extra');
      expect(v.record.target).toEqual(SKILL);
    }
  });

  const bad: [string, unknown][] = [
    ['not an object', null],
    ['an array', []],
    ['schema 2', { ...rec({ id: 'a' }), schema: 2 }],
    ['empty id', rec({ id: '' })],
    ['unknown target kind', { ...rec({ id: 'a' }), target: { kind: 'plugin', name: 'x' } }],
    ['empty target name', { ...rec({ id: 'a' }), target: { kind: 'skill', name: '' } }],
    ['numeric parentId', { ...rec({ id: 'a' }), parentId: 5 }],
    ['date without time', rec({ id: 'a', createdAt: '2026-12-16' })],
    ['non-ISO date', rec({ id: 'a', createdAt: 'Dec 16 2026 10:00' })],
    ['impossible day', rec({ id: 'a', createdAt: '2026-02-31T00:00:00Z' })],
    ['unknown outcome', { ...rec({ id: 'a' }), outcome: 'WON' }],
    ['unknown tamper label', { ...rec({ id: 'a' }), tamper: ['bogus'] }],
    ['unknown category', { ...rec({ id: 'a' }), diagnosis: { categories: ['style'] } }],
    ['NaN score', rec({ id: 'a', scoreAfter: NaN })],
    ['infinite delta', rec({ id: 'a', delta: Infinity })],
    ['infinite prediction', rec({ id: 'a', prediction: { expectedDelta: Infinity } })],
    ['string per-item score', { ...rec({ id: 'a' }), perItem: [{ itemId: 'p', before: 'x', after: 1 }] }],
    ['non-string changed path', { ...rec({ id: 'a' }), changedPaths: [1] }],
    ['unknown gate decision', { ...rec({ id: 'a' }), gate: { decision: 'maybe', reasons: [] } }],
  ];
  for (const [name, raw] of bad) {
    it(`rejects ${name}`, () => {
      const v = validateAttempt(raw);
      expect(v.ok).toBe(false);
      if (!v.ok) expect(v.error.length).toBeGreaterThan(0);
    });
  }

  it('accepts ISO date-times with an offset, with or without seconds', () => {
    expect(validateAttempt(rec({ id: 'a', createdAt: '2026-12-16T12:30+02:00' })).ok).toBe(true);
    expect(validateAttempt(rec({ id: 'a', createdAt: '2026-12-16T12:30:05.123456Z' })).ok).toBe(true);
  });

  // fileHashes: path -> sha256 hex of each file of the variant (types.ts).
  const FILE_HASHES = {
    '.claude/skills/commit-style/SKILL.md': 'aa11',
    '.claude/skills/commit-style/triggering.test.md': 'bb22',
  };

  it('keeps fileHashes when it is an object of string values, through a JSONL round trip', () => {
    const r = rec({ id: 'a', fileHashes: FILE_HASHES });
    const v = validateAttempt(JSON.parse(JSON.stringify(r)));
    expect(v.ok).toBe(true);
    if (v.ok) expect(v.record.fileHashes).toEqual(FILE_HASHES);
    const parsed = parseAttemptLog(serializeAttempt(r));
    expect(parsed.errors).toEqual([]);
    expect(parsed.records[0]!.fileHashes).toEqual(FILE_HASHES);
  });

  it('keeps an empty fileHashes object', () => {
    const v = validateAttempt({ ...rec({ id: 'a' }), fileHashes: {} });
    expect(v.ok).toBe(true);
    if (v.ok) expect(v.record.fileHashes).toEqual({});
  });

  for (const [name, fh] of [['an array', ['x']], ['a string', 'x'], ['null', null], ['a numeric value', { 'a.md': 1 }]] as [string, unknown][]) {
    it(`rejects fileHashes that is ${name}`, () => {
      const v = validateAttempt({ ...rec({ id: 'a' }), fileHashes: fh });
      expect(v.ok).toBe(false);
      if (!v.ok) expect(v.error).toMatch(/fileHashes/);
    });
  }

  it('keeps a fileHashes key named __proto__ as a plain own key', () => {
    const raw = JSON.parse('{"__proto__":"cc33"}') as Record<string, string>;
    const v = validateAttempt({ ...rec({ id: 'a' }), fileHashes: raw });
    expect(v.ok).toBe(true);
    if (v.ok) {
      expect(Object.keys(v.record.fileHashes!)).toEqual(['__proto__']);
      expect(Object.getPrototypeOf(v.record.fileHashes!)).toBe(Object.prototype);
    }
  });
});

describe('parseAttemptLog and serializeAttempt', () => {
  it('serializes one line ending in a newline that parses back to the same record', () => {
    const line = serializeAttempt(FULL);
    expect(line.endsWith('\n')).toBe(true);
    expect(line.split('\n')).toHaveLength(2); // one line plus the empty tail; the newline inside notes is escaped
    const { records, errors } = parseAttemptLog(line);
    expect(errors).toEqual([]);
    expect(records).toEqual([FULL]);
  });

  it('skips blank lines and reports bad lines by 1-based number without stopping', () => {
    const a = rec({ id: 'a' });
    const b = rec({ id: 'b', parentId: 'a', outcome: 'NEUTRAL' });
    const text = [
      serializeAttempt(a).trimEnd(),       // line 1: valid
      '',                                  // line 2: blank, skipped
      'not json {',                        // line 3: parse error
      JSON.stringify({ ...a, schema: 2 }), // line 4: JSON, wrong schema
      serializeAttempt(b).trimEnd() + '\r', // line 5: valid, CRLF ending
      '',
    ].join('\n');
    const { records, errors } = parseAttemptLog(text);
    expect(records.map((r) => r.id)).toEqual(['a', 'b']);
    expect(errors.map((e) => e.line)).toEqual([3, 4]);
  });
});

describe('classifyOutcome (ASGM Evolution Memory labels, arXiv 2612.12732)', () => {
  it('FAILED comes first, then REJECTED, then HELD, then BASELINE', () => {
    expect(classifyOutcome({ hasParent: true, failed: true, rejected: true, gate: { decision: 'reject' } })).toBe('FAILED');
    expect(classifyOutcome({ hasParent: true, rejected: true, gate: { decision: 'hold' } })).toBe('REJECTED');
    expect(classifyOutcome({ hasParent: true, gate: { decision: 'reject' }, scoreBefore: 0, scoreAfter: 1 })).toBe('REJECTED');
    expect(classifyOutcome({ hasParent: false, gate: { decision: 'hold' } })).toBe('HELD');
    expect(classifyOutcome({ hasParent: false, scoreBefore: 0, scoreAfter: 1 })).toBe('BASELINE');
  });

  it('labels by scoreAfter - scoreBefore against epsilon (default 0)', () => {
    expect(classifyOutcome({ hasParent: true, scoreBefore: 0.5, scoreAfter: 0.625 })).toBe('IMPROVED');
    expect(classifyOutcome({ hasParent: true, scoreBefore: 0.625, scoreAfter: 0.5 })).toBe('REGRESSED');
    expect(classifyOutcome({ hasParent: true, scoreBefore: 0.5, scoreAfter: 0.5 })).toBe('NEUTRAL');
    expect(classifyOutcome({ hasParent: true, gate: { decision: 'commit' }, scoreBefore: 0.5, scoreAfter: 0.625 })).toBe('IMPROVED');
  });

  it('|delta| <= epsilon is NEUTRAL, inclusive at the boundary', () => {
    // 0.75 - 0.5 = 0.25 exactly in binary floating point; |0.25| <= 0.25.
    expect(classifyOutcome({ hasParent: true, scoreBefore: 0.5, scoreAfter: 0.75, epsilon: 0.25 })).toBe('NEUTRAL');
    expect(classifyOutcome({ hasParent: true, scoreBefore: 0.75, scoreAfter: 0.5, epsilon: 0.25 })).toBe('NEUTRAL');
    // 0.875 - 0.5 = 0.375 > 0.25.
    expect(classifyOutcome({ hasParent: true, scoreBefore: 0.5, scoreAfter: 0.875, epsilon: 0.25 })).toBe('IMPROVED');
    expect(classifyOutcome({ hasParent: true, scoreBefore: 0.875, scoreAfter: 0.5, epsilon: 0.25 })).toBe('REGRESSED');
  });

  it('is NEUTRAL when a score is missing or not finite', () => {
    expect(classifyOutcome({ hasParent: true })).toBe('NEUTRAL');
    expect(classifyOutcome({ hasParent: true, scoreBefore: 0.5 })).toBe('NEUTRAL');
    expect(classifyOutcome({ hasParent: true, scoreBefore: 0.5, scoreAfter: NaN })).toBe('NEUTRAL');
  });
});

describe('latestForTarget', () => {
  it('compares createdAt as instants, not strings', () => {
    const a = rec({ id: 'a', createdAt: '2026-12-16T10:00:00Z' });
    const b = rec({ id: 'b', createdAt: '2026-12-16T11:00:00.000Z' });
    // 12:30+02:00 is 10:30Z: lexically the largest string, but earlier than b.
    const c = rec({ id: 'c', createdAt: '2026-12-16T12:30:00+02:00' });
    expect(latestForTarget([a, b, c], SKILL)?.id).toBe('b');
  });

  it('breaks ties by file order (later line wins) and ignores other targets', () => {
    const a = rec({ id: 'a', createdAt: '2026-12-16T11:00:00Z' });
    const b = rec({ id: 'b', createdAt: '2026-12-16T13:00:00+02:00' }); // same instant as a
    const other = rec({ id: 'o', target: { kind: 'agent', name: 'commit-style' }, createdAt: '2026-12-17T00:00:00Z' });
    expect(latestForTarget([a, b, other], SKILL)?.id).toBe('b');
    expect(latestForTarget([b, a, other], SKILL)?.id).toBe('a');
    expect(latestForTarget([other], SKILL)).toBeUndefined();
  });
});

describe('childrenCount and lineageOf', () => {
  const r = rec({ id: 'r' });
  const a = rec({ id: 'a', parentId: 'r' });
  const b = rec({ id: 'b', parentId: 'r' });
  const c = rec({ id: 'c', parentId: 'a' });

  it('counts distinct children per parent', () => {
    const m = childrenCount([r, a, b, c, a]); // a appears twice (a repeated line)
    expect(m.get('r')).toBe(2);
    expect(m.get('a')).toBe(1);
    expect(m.has('c')).toBe(false);
  });

  it('returns the chain root first', () => {
    expect(lineageOf([c, b, a, r], 'c').map((x) => x.id)).toEqual(['r', 'a', 'c']);
    expect(lineageOf([r], 'r').map((x) => x.id)).toEqual(['r']);
    expect(lineageOf([r], 'missing')).toEqual([]);
  });

  it('stops at a missing parent', () => {
    const d = rec({ id: 'd', parentId: 'ghost' });
    expect(lineageOf([d], 'd').map((x) => x.id)).toEqual(['d']);
  });

  it('stops at a cycle and never loops', () => {
    const x = rec({ id: 'x', parentId: 'y' });
    const y = rec({ id: 'y', parentId: 'x' });
    // x -> y -> x (seen): chain [x, y], reversed root first.
    expect(lineageOf([x, y], 'x').map((n) => n.id)).toEqual(['y', 'x']);
  });
});

describe('revertCandidate (revert by hash, not recall: arXiv 2410.04444, 2612.12732)', () => {
  const r = rec({ id: 'r', outcome: 'BASELINE', contentHash: 'h-r', createdAt: '2026-12-16T10:00:00Z' });
  const a = rec({ id: 'a', parentId: 'r', outcome: 'IMPROVED', contentHash: 'h-a', createdAt: '2026-12-16T11:00:00Z' });
  // A sibling branch, newer than a, not on the latest attempt's chain.
  const s = rec({ id: 's', parentId: 'r', outcome: 'IMPROVED', contentHash: 'h-s', createdAt: '2026-12-16T11:30:00Z' });
  const b = rec({ id: 'b', parentId: 'a', outcome: 'REGRESSED', contentHash: 'h-b', createdAt: '2026-12-16T12:00:00Z' });

  it('lands on the nearest good ancestor of the latest attempt that has a contentHash', () => {
    expect(revertCandidate([r, a, s, b], SKILL)?.id).toBe('a');
  });

  it('skips an ancestor without a contentHash', () => {
    const aNoHash = { ...a, contentHash: undefined };
    expect(revertCandidate([r, aNoHash, s, b], SKILL)?.id).toBe('r');
  });

  it('skips HELD, REJECTED and FAILED ancestors and accepts NEUTRAL', () => {
    for (const o of ['HELD', 'REJECTED', 'FAILED'] as OutcomeLabel[]) {
      expect(revertCandidate([r, { ...a, outcome: o }, b], SKILL)?.id).toBe('r');
    }
    expect(revertCandidate([r, { ...a, outcome: 'NEUTRAL' }, b], SKILL)?.id).toBe('a');
  });

  it('includes the latest attempt itself', () => {
    const c = rec({ id: 'c', parentId: 'a', outcome: 'IMPROVED', contentHash: 'h-c', createdAt: '2026-12-16T13:00:00Z' });
    expect(revertCandidate([r, a, c], SKILL)?.id).toBe('c');
  });

  it('is undefined when nothing qualifies or the target has no attempts', () => {
    const only = rec({ id: 'z', outcome: 'REGRESSED', contentHash: 'h-z' });
    expect(revertCandidate([only], SKILL)).toBeUndefined();
    expect(revertCandidate([], SKILL)).toBeUndefined();
  });
});

describe('predictionCalibration (predicted vs measured delta: arXiv 2610.14662, 2611.18856)', () => {
  it('computes n, mean absolute error, mean signed error (expected - actual) and sign agreement', () => {
    const rs = [
      rec({ id: '1', prediction: { expectedDelta: 0.25 }, delta: 0.125 }),     // e = +0.125, signs + +
      rec({ id: '2', prediction: { expectedDelta: -0.125 }, delta: 0.125 }),   // e = -0.25,  signs - +
      rec({ id: '3', prediction: { expectedDelta: 0.5 }, delta: 0.5 }),        // e = 0,      signs + +
      rec({ id: '4', prediction: { expectedDelta: 0.5 } }),                     // no delta: left out
      rec({ id: '5', delta: 0.5 }),                                             // no prediction: left out
    ];
    const c = predictionCalibration(rs);
    expect(c.n).toBe(3);
    expect(c.meanAbsError).toBeCloseTo((0.125 + 0.25 + 0) / 3, 12);   // 0.125
    expect(c.meanSignedError).toBeCloseTo((0.125 - 0.25 + 0) / 3, 12); // -0.041666...
    expect(c.signAgreement).toBeCloseTo(2 / 3, 12);
  });

  it('positive signed error means over-optimistic', () => {
    const c = predictionCalibration([rec({ id: '1', prediction: { expectedDelta: 0.5 }, delta: 0 })]);
    expect(c.meanSignedError).toBe(0.5);
    expect(c.signAgreement).toBe(0); // sign(0.5) = 1, sign(0) = 0
  });

  it('n = 0 gives NaN rates', () => {
    const c = predictionCalibration([rec({ id: '1' })]);
    expect(c.n).toBe(0);
    expect(c.meanAbsError).toBeNaN();
    expect(c.meanSignedError).toBeNaN();
    expect(c.signAgreement).toBeNaN();
  });
});

describe('outcomeCounts', () => {
  it('counts every label, zero when absent, optionally for one target', () => {
    const rs = [
      rec({ id: '1', outcome: 'BASELINE' }),
      rec({ id: '2', outcome: 'IMPROVED' }),
      rec({ id: '3', outcome: 'IMPROVED' }),
      rec({ id: '4', outcome: 'REJECTED', target: { kind: 'agent', name: 'other' } }),
    ];
    expect(outcomeCounts(rs)).toEqual({ BASELINE: 1, IMPROVED: 2, REGRESSED: 0, NEUTRAL: 0, REJECTED: 1, FAILED: 0, HELD: 0 });
    expect(outcomeCounts(rs, SKILL)).toEqual({ BASELINE: 1, IMPROVED: 2, REGRESSED: 0, NEUTRAL: 0, REJECTED: 0, FAILED: 0, HELD: 0 });
  });
});
