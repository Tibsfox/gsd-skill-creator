// The per-paper embedding cache must not serve a vector produced by one
// embedding method to a run that uses another. Cache entries are invalidated
// when the embedding model changes (embedding-cache.ts header); a hashed
// heuristic-fallback vector is not a vector of the named model.
//
// Drives createRanker's DEFAULT embedder, with the embedding service mocked
// so the test controls whether it reports 'model' or 'heuristic'.

import { describe, it, expect, vi } from 'vitest';
import { mkdtempSync, rmSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const state = vi.hoisted(() => ({
  method: 'heuristic' as 'model' | 'heuristic',
  paperCalls: 0,
}));

vi.mock('../embeddings/embedding-service.js', () => ({
  getEmbeddingService: async () => ({
    embed: async (text: string) => {
      if (text.startsWith('Paper title')) state.paperCalls++;
      const v = new Array(8).fill(0);
      v[text.length % 8] = 1;
      return { embedding: v, fromCache: false, method: state.method };
    },
  }),
}));

import { createRanker } from './ranker.js';
import { DEFAULT_EMBEDDING_MODEL_ID } from './embedding-cache.js';
import type { ArxivPaper } from './types.js';

const paper = {
  arxivId: '2612.00001',
  title: 'Paper title',
  abstract: 'An abstract about agents.',
} as unknown as ArxivPaper;

async function runOnce(dir: string, run: string): Promise<void> {
  const ranker = createRanker({
    judge: async () => {
      throw new Error('judge not used');
    },
    judgeBackend: 'embedding-only',
    embeddingCacheDir: join(dir, 'emb'),
    cacheDir: join(dir, `scores-${run}`),
    preRankThreshold: -1,
  });
  await ranker.rankBatch([paper]);
}

describe('scan-arxiv embedding cache label (default embedder)', () => {
  it('a heuristic-fallback vector is not served to a model run', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'rank-emb-label-'));
    try {
      state.paperCalls = 0;
      state.method = 'heuristic';
      await runOnce(dir, 'a');
      expect(state.paperCalls).toBe(1);

      state.method = 'model';
      await runOnce(dir, 'b');
      expect(state.paperCalls).toBe(2); // cache miss: re-embedded by the model
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('a model vector is stored under the model id and served to the next model run', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'rank-emb-label-'));
    try {
      state.paperCalls = 0;
      state.method = 'model';
      await runOnce(dir, 'a');
      const files = readdirSync(join(dir, 'emb'));
      expect(files).toHaveLength(1);
      const rec = JSON.parse(readFileSync(join(dir, 'emb', files[0]!), 'utf-8'));
      expect(rec.model).toBe(DEFAULT_EMBEDDING_MODEL_ID);

      await runOnce(dir, 'b');
      expect(state.paperCalls).toBe(1); // cache hit
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
