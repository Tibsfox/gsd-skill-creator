/**
 * FindingMemorySync against a real KBStore (SQLite) rather than a stub source.
 *
 * - The embedding cache must not serve a vector computed from text the finding
 *   no longer has: the module contract is that only an UNCHANGED finding skips
 *   re-embedding.
 * - Characterization: a --project id absent from the registry rejects with
 *   NotFoundError once a real KBStore is the source (the stub-runner test in
 *   finding-memory-sync.test.ts only covers mirrorFindings' name fallback).
 */
import { describe, it, expect, vi } from 'vitest';
import { createTestKB } from './_harness/kb-factory.js';
import type { Finding } from '../types.js';
import { NotFoundError } from '../kb/store.js';
import {
  FindingMemorySync,
  mirrorFindings,
  type FindingEmbedder,
  type FindingMemoryWriter,
} from '../finding-memory-sync.js';

const SNAP = 'S-embcache-001';

function finding(over: Partial<Finding> = {}): Finding {
  return {
    id: 'F-embcache-001' as `F-${string}`,
    project_id: 'test-proj',
    kind: 'dead_code',
    severity: 'low',
    confidence: 0.6,
    title: 'Potentially unused helper',
    rationale: 'No callsites found',
    produced_by: 'analyzer',
    produced_at: '2026-07-01T12:00:00.000Z',
    snapshot_id: SNAP,
    status: 'open',
    ...over,
  };
}

function deps() {
  const embedder: FindingEmbedder = {
    embed: vi.fn(async (text: string) => ({ embedding: [text.length, 1, 2] })),
  };
  const writer: FindingMemoryWriter = {
    store: vi.fn(async () => {}),
    storeEmbedding: vi.fn(async () => {}),
  };
  return { embedder, writer };
}

describe('FindingMemorySync with a real KBStore', () => {
  it('re-embeds a finding whose text changed under the same id', async () => {
    const h = createTestKB();
    try {
      const kb = await h.createKBStore();
      h.db
        .prepare(
          'INSERT OR IGNORE INTO snapshots (id, project_id, taken_at, git_sha, files_scanned, loc_total) VALUES (?,?,?,NULL,10,500)',
        )
        .run(SNAP, 'test-proj', new Date().toISOString());
      const { embedder, writer } = deps();
      const sync = new FindingMemorySync({ source: kb, embedder, writer, cache: kb });

      await kb.writeFindings(SNAP, 'test-proj', [finding()]);
      const first = await sync.syncProject('test-proj');
      expect(first).toMatchObject({ embedded: 1, cacheHits: 0 });

      // Unchanged finding: served from the cache.
      await kb.writeFindings(SNAP, 'test-proj', [finding()]);
      const second = await sync.syncProject('test-proj');
      expect(second).toMatchObject({ embedded: 0, cacheHits: 1 });

      // Rationale rewritten under the same id: the cached vector is stale.
      await kb.writeFindings(SNAP, 'test-proj', [
        finding({ rationale: 'Called from the plugin loader at runtime' }),
      ]);
      const third = await sync.syncProject('test-proj');
      expect(third).toMatchObject({ embedded: 1, cacheHits: 0 });
    } finally {
      h.cleanup();
    }
  });

  it('characterization: an unregistered --project rejects with NotFoundError', async () => {
    const h = createTestKB();
    try {
      const kb = await h.createKBStore();
      const { embedder, writer } = deps();
      const sync = new FindingMemorySync({ source: kb, embedder, writer, cache: kb });
      await expect(
        mirrorFindings({ directory: kb, runner: sync }, { projectId: 'ghost' }),
      ).rejects.toBeInstanceOf(NotFoundError);
    } finally {
      h.cleanup();
    }
  });
});
