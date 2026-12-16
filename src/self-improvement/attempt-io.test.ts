import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { appendAttempt, DEFAULT_ATTEMPTS_PATH, readAttempts } from './attempt-io.js';
import type { AttemptRecord } from './types.js';

const base: AttemptRecord = {
  schema: 1,
  id: 'aaaaaaaaaaaaaaaa',
  target: { kind: 'skill', name: 'commit-style' },
  parentId: null,
  createdAt: '2026-12-16T10:00:00.000Z',
  proposer: 'session-a',
  changedPaths: ['.claude/skills/commit-style/SKILL.md'],
  outcome: 'BASELINE',
  scoreAfter: 0.5,
};
const child: AttemptRecord = { ...base, id: 'bbbbbbbbbbbbbbbb', parentId: base.id, outcome: 'REJECTED', gate: { decision: 'reject', reasons: ['protected path modified'] } };

describe('attempt-io (append-only Evolution Memory, arXiv 2612.12732)', () => {
  let dir: string;
  beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'attempt-io-')); });
  afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

  it('has the spec default path', () => {
    expect(DEFAULT_ATTEMPTS_PATH).toBe('.planning/self-improvement/attempts.jsonl');
  });

  it('creates the directory, appends one line per record and reads them back in order', () => {
    const path = join(dir, 'nested', 'deeper', 'attempts.jsonl');
    appendAttempt(path, base);
    const afterFirst = readFileSync(path, 'utf8');
    appendAttempt(path, child); // a rejected attempt is recorded too
    const text = readFileSync(path, 'utf8');
    expect(text.startsWith(afterFirst)).toBe(true); // earlier bytes untouched
    expect(text.split('\n')).toHaveLength(3);      // two lines plus the empty tail
    const { records, errors } = readAttempts(path);
    expect(errors).toEqual([]);
    expect(records).toEqual([base, child]);
  });

  it('throws on an invalid record and writes nothing', () => {
    const path = join(dir, 'sub', 'attempts.jsonl');
    const bad = { ...base, outcome: 'WON' } as unknown as AttemptRecord;
    expect(() => appendAttempt(path, bad)).toThrow(/invalid record/);
    expect(existsSync(path)).toBe(false);
  });

  it('gives empty arrays for a missing file', () => {
    expect(readAttempts(join(dir, 'none.jsonl'))).toEqual({ records: [], errors: [] });
  });

  it('reports a corrupted line and keeps the rest', () => {
    const path = join(dir, 'attempts.jsonl');
    appendAttempt(path, base);
    appendFileSync(path, 'garbage\n', 'utf8');
    appendAttempt(path, child);
    const { records, errors } = readAttempts(path);
    expect(records.map((r) => r.id)).toEqual([base.id, child.id]);
    expect(errors.map((e) => e.line)).toEqual([2]);
  });
});
