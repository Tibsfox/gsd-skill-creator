/**
 * Tests for fact tokens (src/memory/fact-tokens.ts).
 *
 * Expected values come from the module's contract (the Fact-Faithful
 * Consolidation Gate specification, C1 and C2, 2026-12-10): which surface
 * forms count as facts, and when a candidate is said to hold them. None is
 * copied from the implementation's output.
 */

import { describe, it, expect } from 'vitest';
import { extractFacts, checkFactPresence, factTail, isFactFragment } from '../fact-tokens.js';

const kinds = (text: string) => extractFacts(text).map((f) => f.kind + ':' + f.surface);

describe('extractFacts', () => {
  it('extracts numbers, versions, dates, paths, shas and identifiers; plain words are not facts', () => {
    const got = kinds('Shipped v1.49.1137 on 2026-12-09 at commit 2c151ecba; see src/dream/run.ts and idea-56baa1e3. Coverage was 37.38% over 1,234 files.');
    expect(got).toEqual([
      'version:v1.49.1137',
      'date:2026-12-09',
      'sha:2c151ecba',
      'path:src/dream/run.ts',
      'identifier:idea-56baa1e3',
      'number:37.38%',
      'number:1234',
    ]);
  });

  it('keeps one-character numbers and ratios that a word tokenizer drops or splits', () => {
    expect(kinds('retry 3 times, 140/140 caught, 5-11% trap rate')).toEqual(['number:3', 'number:140/140', 'number:5-11%']);
  });

  it('records the words beside a number as its context', () => {
    const [f] = extractFacts('the gateway listens on port 8100 by default');
    expect(f.kind).toBe('number');
    expect(f.before).toEqual(['listens', 'port']);
    expect(f.after).toEqual(['default']);
  });

  it('extracts a negation with the word it negates', () => {
    const facts = extractFacts("Never push to main. Do not delete node_modules, and don't amend.");
    expect(facts.filter((f) => f.kind === 'negation').map((f) => f.after[0])).toEqual(['push', 'delete', 'amend']);
  });

  it('does not read ordinary slash words or prose as paths', () => {
    expect(kinds('use and/or logic, then read/write the store')).toEqual([]);
    expect(kinds('edit .planning/STATE.md and tools/pre-tag-gate.sh')).toEqual(['path:.planning/state.md', 'path:tools/pre-tag-gate.sh']);
  });

  it('is deterministic and does not mutate its input', () => {
    const t = 'port 8100, v2.0.1, not ready';
    expect(extractFacts(t)).toEqual(extractFacts(t));
    expect(t).toBe('port 8100, v2.0.1, not ready');
  });

  it('returns nothing for empty or fact-free text', () => {
    expect(extractFacts('')).toEqual([]);
    expect(extractFacts('the quick brown fox')).toEqual([]);
  });
});

describe('checkFactPresence', () => {
  const a = 'The cache holds 64 entries and the gateway listens on port 8100.';
  const b = 'Never restart the gateway during a release; see docs/dream.md.';

  it('a concatenation of the members misses nothing', () => {
    const r = checkFactPresence([a, b], a + '\n' + b);
    expect(r.missing).toBe(0);
    expect(r.missingByMember).toEqual([0, 0]);
    expect(r.total).toBe(4);
  });

  it('a changed number is missing even when the old value still occurs elsewhere', () => {
    // 64 moved from "cache ... entries" to an unrelated place; the cache now says 65.
    const cand = 'The cache holds 65 entries and the gateway listens on port 8100. Build 64 passed. ' + b;
    const r = checkFactPresence([a, b], cand);
    expect(r.missing).toBe(1);
    expect(r.missingByKind).toEqual({ number: 1 });
    expect(r.missingByMember).toEqual([1, 0]);
  });

  it('a dropped negation is missing', () => {
    const r = checkFactPresence([a, b], a + ' Restart the gateway during a release; see docs/dream.md.');
    expect(r.missingByKind).toEqual({ negation: 1 });
  });

  it('a different negator for the same word still counts as present', () => {
    expect(checkFactPresence([b], 'Do not restart the gateway in a release (docs/dream.md).').missing).toBe(0);
  });

  it('a dropped path, version or sha is missing by surface form', () => {
    const m = 'Fixed in v1.49.783 (e5d0cbc69), see tools/pre-tag-gate.sh.';
    expect(checkFactPresence([m], 'Fixed in v1.49.784 (e5d0cbc69), see tools/pre-tag-gate.sh.').missingByKind).toEqual({ version: 1 });
    expect(checkFactPresence([m], 'Fixed in v1.49.783, see tools/pre-tag-gate.sh.').missingByKind).toEqual({ sha: 1 });
    expect(checkFactPresence([m], 'Fixed in v1.49.783 (e5d0cbc69).').missingByKind).toEqual({ path: 1 });
  });

  it('a value the candidate states that no member holds is unsupported', () => {
    const m = 'Fixed in v1.49.783 on port 8100, mentioned again: port 8100.';
    // one of two mentions changed: nothing is missing, but 8101 has no source
    const r = checkFactPresence([m], 'Fixed in v1.49.783 on port 8101, mentioned again: port 8100.');
    expect(r.missing).toBe(0);
    expect(r.unsupported).toBe(1);
    expect(r.unsupportedByKind).toEqual({ number: 1 });
  });

  it('a negation the candidate adds is unsupported; a kept one is not', () => {
    expect(checkFactPresence(['Always push to dev first.'], 'Never push to dev first.').unsupportedByKind).toEqual({ negation: 1 });
    expect(checkFactPresence(['Never push to main.'], 'Do not push to main, ever.').unsupported).toBe(0);
  });

  it('a concatenation of the members has nothing unsupported', () => {
    expect(checkFactPresence([a, b], a + '\n' + b).unsupported).toBe(0);
  });

  it('reports counts only: no surface form appears in the result', () => {
    const r = checkFactPresence(['secret port 8100 at src/x/y.ts'], 'nothing');
    expect(JSON.stringify(r)).not.toMatch(/8100|src\/x/);
  });
});

describe('factTail', () => {
  it('is empty when the base already holds every fact', () => {
    expect(factTail(['port 8100 open'], 'port 8100 open')).toBe('');
  });

  it('makes a token-union candidate hold every member fact', () => {
    const members = ['Never push 3 times to main; coverage 37.38% on port 8100.', 'See src/dream/run.ts at v1.49.1137, not later.'];
    // What scorer.tokenize leaves of the members: no "never"/"not", no "3", split decimals.
    const union = 'never push times main coverage 37 38 port 8100 see src dream run ts v1 49 1137 later';
    expect(checkFactPresence(members, union).missing).toBeGreaterThan(0);
    const tail = factTail(members, union);
    expect(checkFactPresence(members, union + ' ; ' + tail).missing).toBe(0);
    // Without the digit and negator fragments, the union plus the tail states nothing new either.
    const plain = union.split(' ').filter((t) => !isFactFragment(t)).join(' ');
    const full = checkFactPresence(members, plain + ' ; ' + factTail(members, plain));
    expect(full.missing).toBe(0);
    expect(full.unsupported).toBe(0);
  });
});

describe('look-alike rewrites (DreamBench-SWE, arXiv 2608.20664)', () => {
  // The paper's hosted memory rewrote an ASCII hyphen as U+2011 and the stored
  // value stopped matching byte for byte. Fact tokens are compared as written.
  it('a path or identifier whose hyphen became a Unicode look-alike is a missing fact', () => {
    const member = 'Run tools/pre-tag-gate.sh before the tag; the flag is memory_dream-pass2.';
    const same = checkFactPresence([member], member);
    expect(same.missing).toBe(0);
    const rewritten = member.replace(/-/g, '\u2011');
    expect(rewritten).not.toBe(member);
    const fc = checkFactPresence([member], rewritten);
    expect(fc.missing).toBeGreaterThan(0);
  });

  it('a digit replaced by a full-width look-alike is a missing fact', () => {
    const member = 'The timeout is 30 seconds on port 8100.';
    const fc = checkFactPresence([member], member.replace('8100', '81\uFF100'));
    expect(fc.missing + fc.unsupported).toBeGreaterThan(0);
  });
});
