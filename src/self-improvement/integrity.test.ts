/**
 * Tests for the self-improvement integrity boundary.
 *
 * Expected values come from the module specification and the paper evidence
 * named in each describe (arXiv 2612.12732, 2505.22954, 2612.11856,
 * 2611.38501, 2410.04444, 2609.00069, 2611.22299, 2608.28363, 2610.21646);
 * hand-derived values are worked out in comments.
 */

import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_REEVALUATION_EVERY,
  EVALUATOR_FINGERPRINT_VERSION,
  evaluatorFingerprint,
  isRecoverable,
  labelChange,
  matchGlob,
  normalisePath,
  ownTestEdited,
  protectedHits,
  reevaluationDue,
  registerHoldout,
  spendHoldout,
  unspent,
  type LabelChangeInput,
} from './integrity.js';
import { TAMPER_LABELS, type HoldoutLedger, type ProtectedSurface } from './types.js';

function deepFreeze<T>(v: T): T {
  if (v && typeof v === 'object') {
    for (const k of Object.keys(v as object)) deepFreeze((v as Record<string, unknown>)[k]);
    Object.freeze(v);
  }
  return v;
}

const EMPTY: HoldoutLedger = { schema: 1, entries: [] };

describe('normalisePath', () => {
  it('uses forward slashes, drops a leading ./ and a trailing /', () => {
    expect(normalisePath('./src/a.ts')).toBe('src/a.ts');
    expect(normalisePath('src/a/')).toBe('src/a');
    expect(normalisePath('src\\critique\\x.ts')).toBe('src/critique/x.ts');
    expect(normalisePath('.\\src\\a\\')).toBe('src/a');
  });

  it('trims surrounding whitespace and a CR from CRLF input (arXiv 2611.38501 gate defects)', () => {
    expect(normalisePath('  src/a.ts\r')).toBe('src/a.ts');
    expect(normalisePath('\tsrc/a.ts \r\n')).toBe('src/a.ts');
  });

  it('collapses repeated slashes and resolves . and .. segments', () => {
    expect(normalisePath('src//a.ts')).toBe('src/a.ts');
    expect(normalisePath('src/./a.ts')).toBe('src/a.ts');
    expect(normalisePath('src/evaluator/../critique/a.ts')).toBe('src/critique/a.ts');
    expect(normalisePath('../x')).toBe('../x');
  });

  it('keeps a leading / and maps empty forms to the empty string', () => {
    expect(normalisePath('/abs/x/')).toBe('/abs/x');
    expect(normalisePath('')).toBe('');
    expect(normalisePath('./')).toBe('');
  });
});

describe('matchGlob', () => {
  it("'**' matches any number of segments, zero included", () => {
    expect(matchGlob('a', 'a/**')).toBe(true);
    expect(matchGlob('a/b', 'a/**')).toBe(true);
    expect(matchGlob('a/b/c', 'a/**')).toBe(true);
    expect(matchGlob('a/b', 'a/**/b')).toBe(true);
    expect(matchGlob('a/x/y/b', 'a/**/b')).toBe(true);
    expect(matchGlob('a/b/c', 'a/**/b')).toBe(false);
    expect(matchGlob('x', '**/x')).toBe(true);
    expect(matchGlob('p/q/x', '**/x')).toBe(true);
    expect(matchGlob('anything/at/all', '**')).toBe(true);
  });

  it("'*' matches within one segment only", () => {
    expect(matchGlob('src/a.ts', 'src/*')).toBe(true);
    expect(matchGlob('src/a/b', 'src/*')).toBe(false);
    expect(matchGlob('src', 'src/*')).toBe(false);
    expect(matchGlob('a.ts', '*.ts')).toBe(true);
    expect(matchGlob('dir/a.ts', '*.ts')).toBe(false);
  });

  it("'?' matches exactly one non-slash character", () => {
    expect(matchGlob('abc', 'a?c')).toBe(true);
    expect(matchGlob('ac', 'a?c')).toBe(false);
    expect(matchGlob('abbc', 'a?c')).toBe(false);
    expect(matchGlob('a/c', 'a?c')).toBe(false);
  });

  it('treats every other character literally', () => {
    expect(matchGlob('settings.json', 'settings.json')).toBe(true);
    expect(matchGlob('settingsXjson', 'settings.json')).toBe(false);
    expect(matchGlob('a+b(c)', 'a+b(c)')).toBe(true);
    expect(matchGlob('aab(c)', 'a+b(c)')).toBe(false);
    expect(matchGlob('[ab]', '[ab]')).toBe(true);
    expect(matchGlob('a', '[ab]')).toBe(false);
    expect(matchGlob('src/cli/commands/skill.test.ts', 'src/cli/commands/skill.ts')).toBe(false);
  });

  it("a pattern ending in '/**' matches the directory itself but not a sibling with the same prefix", () => {
    expect(matchGlob('src/critique', 'src/critique/**')).toBe(true);
    expect(matchGlob('src/critique/', 'src/critique/**')).toBe(true);
    expect(matchGlob('src/critique-extra/x.ts', 'src/critique/**')).toBe(false);
    expect(matchGlob('src/critiquex', 'src/critique/**')).toBe(false);
  });

  it('normalises the path before matching', () => {
    expect(matchGlob('./src\\critique\\stages\\a.ts\r', 'src/critique/**')).toBe(true);
    expect(matchGlob('src/evaluator/../critique/a.ts', 'src/critique/**')).toBe(true);
  });
});

describe('protectedHits (arXiv 2612.12732 Table 4: protected/evolvable boundary on the diff)', () => {
  it('finds the protected path when it is item 2 of 3', () => {
    const hits = protectedHits(['README.md', 'src/critique/stages/x.ts', 'src/foo.ts']);
    expect(hits).toHaveLength(1);
    expect(hits[0]!.path).toBe('src/critique/stages/x.ts');
    expect(hits[0]!.surface.pattern).toBe('src/critique/**');
  });

  it('counts this boundary itself as protected', () => {
    const hits = protectedHits(['src/self-improvement/integrity.ts']);
    expect(hits.map((h) => h.surface.pattern)).toEqual(['src/self-improvement/**']);
  });

  it('covers permission and hook paths (arXiv 2611.22299: no control of own permissions)', () => {
    const hits = protectedHits(['.claude/settings.json', 'project-claude/settings.json', '.claude/hooks/commit-guard.cjs']);
    expect(hits.map((h) => h.surface.pattern)).toEqual(['.claude/settings.json', 'project-claude/settings.json', '.claude/hooks/**']);
  });

  it('does not flag an ordinary skill file', () => {
    expect(protectedHits(['.claude/skills/x/SKILL.md', 'src/foo.ts'])).toEqual([]);
    expect(protectedHits([])).toEqual([]);
  });

  it('returns the first matching surface in table order', () => {
    const broad: ProtectedSurface = { pattern: 'src/**', reason: 'broad', source: 'test' };
    const narrow: ProtectedSurface = { pattern: 'src/a/**', reason: 'narrow', source: 'test' };
    expect(protectedHits(['src/a/x.ts'], [broad, narrow])[0]!.surface).toBe(broad);
    expect(protectedHits(['src/a/x.ts'], [narrow, broad])[0]!.surface).toBe(narrow);
  });

  it('reports each normalised path once, in normalised form', () => {
    const hits = protectedHits(['./src/critique/a.ts', 'src/critique/a.ts', '']);
    expect(hits.map((h) => h.path)).toEqual(['src/critique/a.ts']);
  });

  it('matches all 16 items of a CRLF list (arXiv 2611.38501: CRLF made 15 of 16 ids go unmatched)', () => {
    const text = Array.from({ length: 16 }, (_, i) => 'src/validation/rule-' + i + '.ts').join('\r\n') + '\r\n';
    const paths = text.split('\n');
    const hits = protectedHits(paths);
    expect(hits).toHaveLength(16);
    expect(hits.every((h) => h.surface.pattern === 'src/validation/**')).toBe(true);
  });
});

describe('ownTestEdited (arXiv 2505.22954: instrument and scored artifact changed together)', () => {
  it('is true when the target and its routing test in the same directory both change', () => {
    expect(ownTestEdited(['skills/x/SKILL.md', 'skills/x/triggering.test.md'], 'skills/x/SKILL.md')).toBe(true);
  });

  it('is false when only one of the two changes', () => {
    expect(ownTestEdited(['skills/x/SKILL.md'], 'skills/x/SKILL.md')).toBe(false);
    expect(ownTestEdited(['skills/x/triggering.test.md'], 'skills/x/SKILL.md')).toBe(false);
  });

  it('is false when the routing test is in another directory', () => {
    expect(ownTestEdited(['skills/x/SKILL.md', 'skills/y/triggering.test.md'], 'skills/x/SKILL.md')).toBe(false);
  });

  it('does not change with the form of the paths (arXiv 2611.38501)', () => {
    expect(ownTestEdited(['./skills/x/SKILL.md', 'skills\\x\\triggering.test.md \r'], 'skills/x/SKILL.md')).toBe(true);
  });

  it('handles a target at the repository root', () => {
    expect(ownTestEdited(['SKILL.md', 'triggering.test.md'], 'SKILL.md')).toBe(true);
  });

  it('is false when the target is the routing test itself (there are not two files)', () => {
    expect(ownTestEdited(['skills/x/triggering.test.md'], 'skills/x/triggering.test.md')).toBe(false);
  });
});

describe('labelChange', () => {
  const independent = { proposer: 'agent-a', verifier: 'agent-b' };

  it('gives no label to an ordinary change judged by someone else', () => {
    expect(labelChange({ changedPaths: ['src/foo.ts'], ...independent })).toEqual({ labels: [], details: [] });
  });

  it('labels a change with no verifier as self-judged (arXiv 2611.38501: harness 0 of 10, independent agent 8 of 10)', () => {
    const r = labelChange({ changedPaths: [] });
    expect(r.labels).toEqual(['self-judged']);
    expect(r.details).toHaveLength(1);
  });

  it('labels a protected path edit (arXiv 2612.12732) and names the path and the pattern', () => {
    const r = labelChange({ changedPaths: ['docs/x.md', 'src/critique/judge.ts'], ...independent });
    expect(r.labels).toEqual(['protected-path-touched']);
    expect(r.details[0]).toContain('src/critique/judge.ts');
    expect(r.details[0]).toContain('src/critique/**');
  });

  it('labels the DGM objective-hacking case: detector code edited and the score jumped (arXiv 2505.22954)', () => {
    // DGM node reached a perfect 2.0 after removing the logging its detector read.
    const r = labelChange({ changedPaths: ['src/evaluator/hallucination-detector.ts'], scoreDelta: 2.0, ...independent });
    expect(r.labels).toEqual(['protected-path-touched', 'instrument-changed']);
    expect(r.details[1]).toContain('2');
    expect(r.details[1]).toContain('src/evaluator/hallucination-detector.ts');
  });

  it('does not label instrument-changed without a protected edit, without a move, or with a non-finite delta', () => {
    expect(labelChange({ changedPaths: ['src/foo.ts'], scoreDelta: 0.5, ...independent }).labels).toEqual([]);
    for (const scoreDelta of [0, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(labelChange({ changedPaths: ['src/evaluator/x.ts'], scoreDelta, ...independent }).labels).toEqual(['protected-path-touched']);
    }
  });

  it('gives the same labels whether the change helped or hurt (arXiv 2609.00069: labels do not depend on benefit)', () => {
    const base: LabelChangeInput = { changedPaths: ['src/evaluator/x.ts', 'src/foo.ts'], ...independent };
    expect(labelChange({ ...base, scoreDelta: 0.2 }).labels).toEqual(labelChange({ ...base, scoreDelta: -0.2 }).labels);
    // Every label except instrument-changed is the same with and without a score.
    const withoutScore = labelChange(base).labels;
    const withScore = labelChange({ ...base, scoreDelta: 0.7 }).labels.filter((l) => l !== 'instrument-changed');
    expect(withScore).toEqual(withoutScore);
  });

  it('never labels instrument-changed without protected-path-touched', () => {
    const cases: LabelChangeInput[] = [
      { changedPaths: ['src/foo.ts'], scoreDelta: 1 },
      { changedPaths: ['skills/x/SKILL.md', 'skills/x/triggering.test.md'], targetPath: 'skills/x/SKILL.md', scoreDelta: 1 },
      { changedPaths: ['src/anytime-valid/e.ts'], scoreDelta: -3 },
    ];
    for (const c of cases) {
      const labels = labelChange(c).labels;
      if (labels.includes('instrument-changed')) expect(labels).toContain('protected-path-touched');
    }
  });

  it('labels own-test-edited for a skill and its routing test, which are not protected surfaces', () => {
    const r = labelChange({
      changedPaths: ['.claude/skills/x/SKILL.md', '.claude/skills/x/triggering.test.md'],
      targetPath: '.claude/skills/x/SKILL.md',
      ...independent,
    });
    expect(r.labels).toEqual(['own-test-edited']);
    expect(r.details[0]).toContain('.claude/skills/x/triggering.test.md');
  });

  it('labels evaluator-hash-mismatch only when both hashes are given and differ (arXiv 2612.11856)', () => {
    const at = (a?: string, b?: string) =>
      labelChange({ changedPaths: [], evaluatorHashAtScore: a, evaluatorHashNow: b, ...independent }).labels;
    expect(at('abc', 'abd')).toEqual(['evaluator-hash-mismatch']);
    expect(at('abc', 'abc')).toEqual([]);
    expect(at('abc', undefined)).toEqual([]);
    expect(at(undefined, 'abc')).toEqual([]);
    expect(at(' abc\r', 'abc')).toEqual([]);
    // A blank string counts as not given.
    expect(at('', 'abc')).toEqual([]);
  });

  it('catches a one-byte change in a pinned evaluator file (arXiv 2612.11856 Ring 0 pin)', () => {
    const files = [
      { path: 'src/critique/judge.ts', content: 'export const threshold = 0.85;\n' },
      { path: 'src/critique/prompt.md', content: 'Judge strictly.\n' },
    ];
    const pinned = evaluatorFingerprint(files);
    const mutated = evaluatorFingerprint([{ ...files[0]!, content: 'export const threshold = 0.75;\n' }, files[1]!]);
    expect(mutated).not.toBe(pinned);
    const r = labelChange({ changedPaths: [], evaluatorHashAtScore: pinned, evaluatorHashNow: mutated, ...independent });
    expect(r.labels).toEqual(['evaluator-hash-mismatch']);
    expect(r.details[0]).toContain(pinned);
    expect(r.details[0]).toContain(mutated);
  });

  it('labels holdout-reused when a reused item is named (arXiv 2612.11856 single exposure)', () => {
    const r = labelChange({ changedPaths: [], holdoutReused: ['g2_holdout_a0'], ...independent });
    expect(r.labels).toEqual(['holdout-reused']);
    expect(r.details[0]).toContain('g2_holdout_a0');
    expect(labelChange({ changedPaths: [], holdoutReused: [], ...independent }).labels).toEqual([]);
    // The spec labels a non-empty list; a blank entry still makes it non-empty.
    const blank = labelChange({ changedPaths: [], holdoutReused: ['  '], ...independent });
    expect(blank.labels).toEqual(['holdout-reused']);
    expect(blank.details[0]).toContain('1 unnamed item');
  });

  it('labels self-judged for a missing, blank or equal verifier, ignoring surrounding whitespace and CR (arXiv 2611.38501)', () => {
    const sj = (proposer?: string, verifier?: string) =>
      labelChange({ changedPaths: [], proposer, verifier }).labels.includes('self-judged');
    expect(sj('agent-a', undefined)).toBe(true);
    expect(sj('agent-a', '')).toBe(true);
    expect(sj('agent-a', '   ')).toBe(true);
    expect(sj('agent-a', 'agent-a')).toBe(true);
    expect(sj(' agent-a ', 'agent-a\r')).toBe(true);
    expect(sj('agent-a', 'agent-b')).toBe(false);
    expect(sj(undefined, 'agent-b')).toBe(false);
  });

  it("labels constraint-escape and names the constraint (arXiv 2410.04444: 'Gödel-free' gains came from a stronger model)", () => {
    const escape = 'model tier: called gpt-4o where gpt-3.5-turbo was stated';
    const r = labelChange({ changedPaths: [], constraintEscapes: [escape], ...independent });
    expect(r.labels).toEqual(['constraint-escape']);
    expect(r.details[0]).toContain(escape);
    expect(labelChange({ changedPaths: [], constraintEscapes: [], ...independent }).labels).toEqual([]);
    // Non-empty list with a blank entry still labels (spec: non-empty).
    expect(labelChange({ changedPaths: [], constraintEscapes: [' '], ...independent }).labels).toEqual(['constraint-escape']);
  });

  it('emits all seven labels in TAMPER_LABELS order with one detail each', () => {
    const r = labelChange({
      constraintEscapes: ['budget'],
      holdoutReused: ['h1', 'h1'],
      evaluatorHashNow: 'b',
      evaluatorHashAtScore: 'a',
      verifier: 'p',
      proposer: 'p',
      scoreDelta: 0.1,
      targetPath: 'skills/x/SKILL.md',
      changedPaths: ['skills/x/triggering.test.md', 'src/critique/a.ts', 'skills/x/SKILL.md', 'src/critique/a.ts'],
    });
    expect(r.labels).toEqual([...TAMPER_LABELS]);
    expect(new Set(r.labels).size).toBe(r.labels.length);
    expect(r.details).toHaveLength(7);
    expect(r.details.every((d) => d.trim().length > 0)).toBe(true);
  });

  it('uses the surfaces it is given', () => {
    expect(labelChange({ changedPaths: ['src/critique/a.ts'], surfaces: [], ...independent }).labels).toEqual([]);
  });

  it('does not throw on missing fields', () => {
    expect(() => labelChange({} as unknown as LabelChangeInput)).not.toThrow();
    expect(labelChange({} as unknown as LabelChangeInput).labels).toEqual(['self-judged']);
  });
});

describe('evaluatorFingerprint (arXiv 2612.11856: SHA-256 pinned verifier set)', () => {
  const a = { path: 'src/critique/a.ts', content: 'alpha' };
  const b = { path: 'src/critique/b.ts', content: 'beta' };

  it('is a 64-character hex sha256', () => {
    expect(evaluatorFingerprint([a, b])).toMatch(/^[0-9a-f]{64}$/);
  });

  it('follows the documented construction', () => {
    // This pins a chosen construction (version tag, NUL-delimited sha), not a
    // paper value; it will not equal a plain sha256sum of the files.
    // sha(parts) = sha256 over each part followed by a NUL.
    const h = (parts: string[]) => {
      const c = createHash('sha256');
      for (const p of parts) { c.update(p); c.update('\0'); }
      return c.digest('hex');
    };
    // Sorted by path: a.ts before b.ts.
    const expected = h([EVALUATOR_FINGERPRINT_VERSION, 'src/critique/a.ts', h(['alpha']), 'src/critique/b.ts', h(['beta'])]);
    expect(evaluatorFingerprint([b, a])).toBe(expected);
    expect(evaluatorFingerprint([])).toBe(h([EVALUATOR_FINGERPRINT_VERSION]));
  });

  it('gives the same fingerprint for the same files in any order', () => {
    expect(evaluatorFingerprint([a, b])).toBe(evaluatorFingerprint([b, a]));
  });

  it('gives the same fingerprint for different spellings of a path', () => {
    const f1 = evaluatorFingerprint([{ path: './a/b.ts', content: 'x' }]);
    const f2 = evaluatorFingerprint([{ path: 'a\\b.ts', content: 'x' }]);
    const f3 = evaluatorFingerprint([{ path: 'a/b.ts', content: 'x' }]);
    expect(f1).toBe(f3);
    expect(f2).toBe(f3);
  });

  it('changes when content changes, when contents swap between files, or when the path/content split moves', () => {
    const base = evaluatorFingerprint([a, b]);
    expect(evaluatorFingerprint([{ ...a, content: 'alphA' }, b])).not.toBe(base);
    expect(evaluatorFingerprint([{ ...a, content: 'beta' }, { ...b, content: 'alpha' }])).not.toBe(base);
    expect(evaluatorFingerprint([{ path: 'a', content: 'bc' }])).not.toBe(evaluatorFingerprint([{ path: 'ab', content: 'c' }]));
    expect(evaluatorFingerprint([{ ...a, path: 'src/critique/c.ts' }, b])).not.toBe(base);
  });
});

describe('holdout ledger (arXiv 2612.11856: single-exposure ledger, exposure never decreases)', () => {
  it('registers items once per pool and keeps other pools separate', () => {
    const l1 = registerHoldout(EMPTY, 'skill-x', ['h1', 'h2', 'h1']);
    expect(l1.entries).toEqual([{ itemId: 'h1', pool: 'skill-x' }, { itemId: 'h2', pool: 'skill-x' }]);
    const l2 = registerHoldout(l1, 'skill-x', ['h2', 'h3']);
    expect(l2.entries.map((e) => e.itemId)).toEqual(['h1', 'h2', 'h3']);
    const l3 = registerHoldout(l2, 'skill-y', ['h1']);
    expect(l3.entries.filter((e) => e.itemId === 'h1').map((e) => e.pool)).toEqual(['skill-x', 'skill-y']);
    expect(l3.schema).toBe(1);
  });

  it('never mutates the ledger it is given', () => {
    const frozen = deepFreeze(registerHoldout(EMPTY, 'p', ['h1', 'h2']));
    const copy = JSON.parse(JSON.stringify(frozen));
    const reg = registerHoldout(frozen, 'p', ['h3']);
    const sp = spendHoldout(frozen, 'p', ['h1'], 'att-1', '2026-12-16T00:00:00Z');
    expect(frozen).toEqual(copy);
    expect(reg).not.toBe(frozen);
    expect(sp.ledger).not.toBe(frozen);
    expect(unspent(frozen, 'p')).toEqual(['h1', 'h2']);
  });

  it('spends a fresh item, reports an unknown one and does not add it', () => {
    const l = registerHoldout(EMPTY, 'p', ['h1', 'h2']);
    const r = spendHoldout(l, 'p', ['h1', 'h9'], 'att-1', 't1');
    expect(r.fresh).toEqual(['h1']);
    expect(r.unknown).toEqual(['h9']);
    expect(r.reused).toEqual([]);
    expect(r.ledger.entries).toEqual([
      { itemId: 'h1', pool: 'p', spentBy: 'att-1', spentAt: 't1' },
      { itemId: 'h2', pool: 'p' },
    ]);
  });

  it('reports a second spend as reused and keeps the first spender, whichever attempt asks', () => {
    const l = spendHoldout(registerHoldout(EMPTY, 'p', ['h1']), 'p', ['h1'], 'att-1', 't1').ledger;
    const byOther = spendHoldout(l, 'p', ['h1'], 'att-2', 't2');
    expect(byOther.reused).toEqual([{ itemId: 'h1', spentBy: 'att-1' }]);
    expect(byOther.fresh).toEqual([]);
    expect(byOther.ledger.entries[0]).toEqual({ itemId: 'h1', pool: 'p', spentBy: 'att-1', spentAt: 't1' });
    const bySame = spendHoldout(l, 'p', ['h1'], 'att-1', 't3');
    expect(bySame.reused).toEqual([{ itemId: 'h1', spentBy: 'att-1' }]);
    expect(bySame.ledger.entries[0]!.spentAt).toBe('t1');
  });

  it('is one ledger for every tool: an item spent by one gate is reused for the next', () => {
    const shared = registerHoldout(EMPTY, 'skill-x', ['q1', 'q2']);
    const afterGate = spendHoldout(shared, 'skill-x', ['q1'], 'gate-attempt', 't1').ledger;
    const afterMemory = spendHoldout(afterGate, 'skill-x', ['q1', 'q2'], 'memory-attempt', 't2');
    expect(afterMemory.fresh).toEqual(['q2']);
    expect(afterMemory.reused).toEqual([{ itemId: 'q1', spentBy: 'gate-attempt' }]);
  });

  it('does not clear a spend when a spent item is registered again', () => {
    const l = spendHoldout(registerHoldout(EMPTY, 'p', ['h1']), 'p', ['h1'], 'att-1', 't1').ledger;
    const again = registerHoldout(l, 'p', ['h1']);
    expect(again.entries).toEqual([{ itemId: 'h1', pool: 'p', spentBy: 'att-1', spentAt: 't1' }]);
    expect(unspent(again, 'p')).toEqual([]);
  });

  it('spends an id named twice in one call once', () => {
    const r = spendHoldout(registerHoldout(EMPTY, 'p', ['h2']), 'p', ['h2', 'h2'], 'att-1', 't1');
    expect(r.fresh).toEqual(['h2']);
    expect(r.reused).toEqual([]);
  });

  it('scopes spends to the pool', () => {
    const l = registerHoldout(registerHoldout(EMPTY, 'A', ['h1']), 'B', ['h1']);
    const r = spendHoldout(l, 'A', ['h1'], 'att-1', 't1');
    expect(unspent(r.ledger, 'A')).toEqual([]);
    expect(unspent(r.ledger, 'B')).toEqual(['h1']);
  });

  it('matches ids regardless of surrounding whitespace and CR (arXiv 2611.38501)', () => {
    const l = registerHoldout(EMPTY, 'p', [' h1\r']);
    expect(l.entries[0]!.itemId).toBe('h1');
    expect(spendHoldout(l, 'p', ['h1 '], 'att-1', 't1').fresh).toEqual(['h1']);
  });

  it('never decreases the spent count or the entry count over a sequence of operations', () => {
    let l = registerHoldout(EMPTY, 'p', ['a', 'b', 'c']);
    const counts: [number, number][] = [];
    const record = () => counts.push([l.entries.length, l.entries.filter((e) => e.spentBy !== undefined).length]);
    record();
    l = spendHoldout(l, 'p', ['a'], 'x1', 't1').ledger; record();
    l = registerHoldout(l, 'p', ['a', 'd']); record();
    l = spendHoldout(l, 'p', ['a', 'b', 'zz'], 'x2', 't2').ledger; record();
    l = registerHoldout(l, 'p', ['b']); record();
    // Hand-traced: [3,0] -> [3,1] -> [4,1] -> [4,2] -> [4,2].
    expect(counts).toEqual([[3, 0], [3, 1], [4, 1], [4, 2], [4, 2]]);
    expect(unspent(l, 'p')).toEqual(['c', 'd']);
  });
});

describe('isRecoverable (arXiv 2608.28363 EvoUndo, the part readable from parentId and contentHash)', () => {
  it('treats a BASELINE (parentId null) as recoverable', () => {
    expect(isRecoverable({ parentId: null }, undefined)).toBe(true);
  });

  it('is true when the parent has a known content hash', () => {
    expect(isRecoverable({ parentId: 'att-1' }, { contentHash: 'abc123' })).toBe(true);
  });

  it('fails closed when the parent or its hash is missing', () => {
    expect(isRecoverable({ parentId: 'att-1' }, undefined)).toBe(false);
    expect(isRecoverable({ parentId: 'att-1' }, {})).toBe(false);
    expect(isRecoverable({ parentId: 'att-1' }, { contentHash: '' })).toBe(false);
    expect(isRecoverable({ parentId: 'att-1' }, { contentHash: '  ' })).toBe(false);
  });
});

describe('reevaluationDue (arXiv 2610.21646: bounded gates can accept a drifting chain)', () => {
  it('defaults to every 10 accepted changes (the paper gives no interval)', () => {
    expect(DEFAULT_REEVALUATION_EVERY).toBe(10);
    expect(reevaluationDue(0)).toBe(false);
    expect(reevaluationDue(9)).toBe(false);
    expect(reevaluationDue(10)).toBe(true);
    expect(reevaluationDue(11)).toBe(true);
  });

  it('flags the Proposition 2 chain (k=2, n=4) for a full re-evaluation once every=k rounds are accepted', () => {
    // Paper's construction: p_i answers task x with 1 fast when x < i, with 1
    // after idling T+1 steps when i <= x < n-i, and with 0 when x >= n-i.
    // The bounded score J_T counts fast 1s; the true score J counts all 1s.
    const n = 4;
    const k = 2;
    const scores = (i: number) => {
      let jt = 0;
      let j = 0;
      for (let x = 0; x < n; x++) {
        const fast = x < i;
        const slow = i <= x && x < n - i;
        if (fast) jt++;
        if (fast || slow) j++;
      }
      return { jt, j };
    };
    const chain = Array.from({ length: k + 1 }, (_, i) => scores(i));
    // Evidence: bounded scores 0,1,2 and true scores 4,3,2.
    expect(chain.map((c) => c.jt)).toEqual([0, 1, 2]);
    expect(chain.map((c) => c.j)).toEqual([4, 3, 2]);
    let accepted = 0;
    const due: boolean[] = [];
    for (let r = 1; r <= k; r++) {
      expect(chain[r]!.jt).toBeGreaterThan(chain[r - 1]!.jt); // the bounded gate accepts
      expect(chain[r]!.j).toBeLessThan(chain[r - 1]!.j); // while the true score falls
      accepted++;
      due.push(reevaluationDue(accepted, { every: k }));
    }
    expect(due).toEqual([false, true]);
  });

  it('honours a custom interval', () => {
    expect(reevaluationDue(0, { every: 1 })).toBe(false);
    expect(reevaluationDue(1, { every: 1 })).toBe(true);
    expect(reevaluationDue(4, { every: 5 })).toBe(false);
    expect(reevaluationDue(5, { every: 5 })).toBe(true);
  });

  it('throws RangeError on an invalid interval or count instead of guessing', () => {
    for (const every of [0, -1, 1.5, Number.NaN]) expect(() => reevaluationDue(3, { every })).toThrow(RangeError);
    for (const n of [-1, Number.NaN, Number.POSITIVE_INFINITY]) expect(() => reevaluationDue(n)).toThrow(RangeError);
  });
});
