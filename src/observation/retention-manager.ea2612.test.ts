/**
 * a03-learning-2: the retention sweep must apply its age rule to ISO-8601 timestamps.
 *
 * Spec: project-claude/hooks/post-commit appends commit records to sessions.jsonl with
 * an ISO-8601 UTC "timestamp" string, and
 * project-claude/skills/skill-integration/references/observation-patterns.md documents
 * "timestamp": "ISO-8601". RetentionManager's contract is to drop entries older than
 * maxAgeDays, so a fresh ISO-timestamped record must survive a 90-day sweep and a
 * 200-day-old one must be removed.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, writeFile, readFile, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { RetentionManager } from './retention-manager.js';

const DAY = 24 * 60 * 60 * 1000;

function commitRecord(ts: number, message: string): Record<string, unknown> {
  // Shape written by project-claude/hooks/post-commit.
  return {
    type: 'commit',
    timestamp: new Date(ts).toISOString().replace(/\.\d{3}Z$/, 'Z'),
    commit_type: 'fix',
    message,
    files_changed: 1,
    source: 'hook',
    phase: null,
  };
}

describe('RetentionManager with ISO-8601 timestamps (a03-learning-2)', () => {
  let testDir: string;
  let file: string;

  beforeEach(async () => {
    testDir = await mkdtemp(join(tmpdir(), 'retention-ea2612-'));
    file = join(testDir, 'sessions.jsonl');
  });

  afterEach(async () => {
    await rm(testDir, { recursive: true, force: true });
  });

  async function readMessages(): Promise<unknown[]> {
    const content = await readFile(file, 'utf-8');
    return content
      .split('\n')
      .filter((l) => l.trim())
      .map((l) => JSON.parse(l).message ?? JSON.parse(l).data?.id);
  }

  it('keeps a fresh ISO-timestamped record and drops only the one past maxAgeDays', async () => {
    const now = Date.now();
    const lines = [
      commitRecord(now - 60_000, 'fresh'),
      commitRecord(now - 200 * DAY, 'stale'),
      { timestamp: now - 1000, category: 'sessions', data: { id: 'numeric-fresh' } },
    ];
    await writeFile(file, lines.map((e) => JSON.stringify(e)).join('\n') + '\n');

    const manager = new RetentionManager({ maxAgeDays: 90, maxEntries: 10_000 });
    const pruned = await manager.prune(file);

    expect(pruned).toBe(1);
    const remaining = await readMessages();
    expect(remaining).toContain('fresh');
    expect(remaining).toContain('numeric-fresh');
    expect(remaining).not.toContain('stale');
  });

  it('a sweep over only fresh ISO records prunes nothing', async () => {
    const now = Date.now();
    const lines = [commitRecord(now - 60_000, 'a'), commitRecord(now - 2 * DAY, 'b')];
    await writeFile(file, lines.map((e) => JSON.stringify(e)).join('\n') + '\n');

    const stats = await new RetentionManager({ maxAgeDays: 90, maxEntries: 10_000 }).pruneWithStats(file);

    expect(stats.prunedCount).toBe(0);
    expect(stats.retainedCount).toBe(2);
  });

  it('the count cap keeps the newest ISO records', async () => {
    const now = Date.now();
    const lines = [
      commitRecord(now - 3 * DAY, 'oldest'),
      commitRecord(now - 60_000, 'newest'),
      commitRecord(now - 1 * DAY, 'middle'),
    ];
    await writeFile(file, lines.map((e) => JSON.stringify(e)).join('\n') + '\n');

    const pruned = await new RetentionManager({ maxAgeDays: 90, maxEntries: 2 }).prune(file);

    expect(pruned).toBe(1);
    const remaining = await readMessages();
    expect(remaining.sort()).toEqual(['middle', 'newest']);
  });

  it('reports the age of the oldest retained ISO record', async () => {
    const now = Date.now();
    const lines = [commitRecord(now - 10 * DAY, 'ten-days')];
    await writeFile(file, lines.map((e) => JSON.stringify(e)).join('\n') + '\n');

    const stats = await new RetentionManager({ maxAgeDays: 90, maxEntries: 10_000 }).pruneWithStats(file);

    expect(stats.retainedCount).toBe(1);
    expect(stats.oldestRetainedAgeDays).not.toBeNull();
    expect(Number.isFinite(stats.oldestRetainedAgeDays)).toBe(true);
    expect(stats.oldestRetainedAgeDays!).toBeGreaterThan(9.9);
    expect(stats.oldestRetainedAgeDays!).toBeLessThan(10.1);
  });
});
