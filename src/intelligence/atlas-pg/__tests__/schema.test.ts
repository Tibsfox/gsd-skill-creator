/**
 * atlas-pg schema: vector index shape.
 *
 * The schema is applied before any rows exist. An IVFFlat index built on an
 * empty table has degenerate centroids, and searchSemantic sets no probes, so
 * the embedding index must be HNSW (no training data, no per-query tuning),
 * matching the PG-4 fix already applied to src/memory/pg-store.ts.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const schema = readFileSync(fileURLToPath(new URL('../schema.sql', import.meta.url)), 'utf-8');

/** The schema with SQL line comments removed, so prose cannot satisfy a check. */
const statements = schema
  .split('\n')
  .map((line) => line.replace(/--.*$/, ''))
  .join('\n');

describe('atlas-pg schema.sql', () => {
  it('builds the symbols embedding index with HNSW cosine ops', () => {
    expect(statements).toMatch(
      /CREATE INDEX IF NOT EXISTS idx_atlas_symbols_embedding\s+ON atlas\.symbols USING hnsw \(embedding vector_cosine_ops\)/,
    );
  });

  it('creates no IVFFlat index', () => {
    expect(statements.toLowerCase()).not.toContain('ivfflat');
  });
});
