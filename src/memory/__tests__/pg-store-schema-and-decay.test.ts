/**
 * PgStore review findings (a13-memory-rag-11, a13-memory-rag-7). No live
 * database: pg is mocked and the SQL text and returned scores are checked.
 *
 *  - PgStoreConfig.schema is documented as "Schema for memory tables": every
 *    statement the store issues must name the configured schema, never a
 *    hard-coded gsd_memory.
 *  - Temporal decay is applied once, by MemoryService.query. A LOD-400 result
 *    must end with base relevance x temporalRelevance(class, age), as a
 *    FileStore result does, not with the factor applied twice.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import type { MemoryRecord } from '../types.js';
import { TEMPORAL_DECAY } from '../types.js';
import { LodLevel } from '../../lod/types.js';

const captured: string[] = [];
let memoryRows: unknown[] = [];

function respond(sql: string): { rows: unknown[]; rowCount: number } {
  captured.push(sql);
  if (/COALESCE\(MAX\(version\)/.test(sql)) return { rows: [{ v: 0 }], rowCount: 1 };
  if (/text_rank/.test(sql)) return { rows: memoryRows, rowCount: memoryRows.length };
  if (/count\(\*\)/.test(sql)) return { rows: [{ count: '0' }], rowCount: 1 };
  return { rows: [], rowCount: 0 };
}

class MockPool {
  constructor(_cfg: Record<string, unknown>) {}
  async query(sql: string, _params?: unknown[]) {
    return respond(sql);
  }
  async connect() {
    return { query: async (sql: string) => respond(sql), release: (_d?: boolean) => {} };
  }
  on(): void {}
  async end(): Promise<void> {}
}

vi.mock('pg', () => ({ default: { Pool: MockPool } }));

const { PgStore } = await import('../pg-store.js');
const { MemoryService } = await import('../service.js');

function makeRecord(): MemoryRecord {
  const now = new Date();
  return {
    id: 'schema-record',
    type: 'project',
    name: 'schema record',
    description: 'record used to inspect statements',
    content: 'content',
    lodCurrent: LodLevel.FABRICATION,
    tags: [],
    confidence: 0.5,
    validFrom: now,
    validTo: null,
    createdAt: now,
    updatedAt: now,
    lastAccessed: now,
    accessCount: 0,
    provenance: { scope: 'project', visibility: 'internal', domains: [] },
    temporalClass: 'seasonal',
    relatedTo: [],
  };
}

beforeEach(() => {
  captured.length = 0;
  memoryRows = [];
});

describe('PgStoreConfig.schema (a13-memory-rag-11)', () => {
  it('names the configured schema in every statement, never gsd_memory', async () => {
    const store = new PgStore({ connectionString: 'postgresql://mock/db', schema: 'mem_test' });
    await store.init();
    await store.store(makeRecord());
    await store.query({ text: 'schema' });
    await store.count();
    await store.hasSession('00000000-0000-0000-0000-000000000000');

    expect(captured.length).toBeGreaterThan(10);
    const leaking = captured.filter((sql) => /gsd_memory/.test(sql));
    expect(leaking).toEqual([]);
    expect(captured.some((sql) => /CREATE TABLE IF NOT EXISTS mem_test\.memories/.test(sql))).toBe(true);
    expect(captured.some((sql) => /INSERT\s+INTO\s+mem_test\.memories/.test(sql))).toBe(true);
    await store.close();
  });

  it('keeps gsd_memory as the default schema', async () => {
    const store = new PgStore({ connectionString: 'postgresql://mock/db' });
    await store.init();
    expect(captured.some((sql) => /CREATE TABLE IF NOT EXISTS gsd_memory\.memories/.test(sql))).toBe(true);
    await store.close();
  });

  it('rejects a schema that is not a plain SQL identifier', () => {
    expect(() => new PgStore({ connectionString: 'postgresql://mock/db', schema: 'a; b' })).toThrow(/schema/i);
    expect(() => new PgStore({ connectionString: 'postgresql://mock/db', schema: 'a.b' })).toThrow(/schema/i);
  });
});

describe('temporal decay on LOD-400 results (a13-memory-rag-7)', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'pg-decay-'));
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('a 120-day seasonal memory keeps the documented floor, applied once', async () => {
    const created = new Date(Date.now() - 120 * 24 * 60 * 60 * 1000);
    const baseRank = 0.8;
    memoryRows = [{
      id: 'seasonal-old', type: 'project', name: 'old seasonal', description: 'needle',
      content: 'needle content', tags: [], confidence: 0.5,
      valid_from: created, valid_to: null, created_at: created, updated_at: created,
      last_accessed: created, access_count: 0, scope: 'project', visibility: 'internal',
      domains: [], project: null, branch: null, worktree: null, mission: null, phase: null,
      temporal_class: 'seasonal', source_file: null, source_session: null, related_to: [],
      text_rank: baseRank,
    }];

    const service = new MemoryService({ memoryDir: dir, indexFile: 'MEMORY.md', pgConnectionString: 'postgresql://mock/db' });
    const res = await service.query('needle', { minLod: LodLevel.FABRICATION });
    await service.close();

    const hit = res.results.find((r) => r.record.id === 'seasonal-old');
    expect(hit).toBeDefined();
    // seasonal: half-life 30 days, floor 0.1 -> 2^-4 = 0.0625 is below the
    // floor, so the single decay factor is the floor itself.
    const expected = baseRank * TEMPORAL_DECAY.seasonal.floor;
    expect(hit!.score).toBeCloseTo(expected, 6);
  });
});
