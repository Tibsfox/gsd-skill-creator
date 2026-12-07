/**
 * a13-memory-rag-2: PgStore.store() is an upsert, and MemoryService.deprecate()
 * relies on it (get, set validTo, store on every tier). The ON CONFLICT update
 * must therefore carry the record's mutable fields, above all valid_to, or a
 * deprecated memory stays active (valid_to NULL) in PostgreSQL and keeps
 * matching the default "valid_to IS NULL" filter.
 *
 * No live database: pg is mocked and the SQL text of the upsert is checked.
 * Live equivalent (PG_TEST suite): store a record, set validTo, store it again,
 * then expect valid_to IS NOT NULL and query() to exclude it.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { MemoryRecord } from '../types.js';
import { LodLevel } from '../../lod/types.js';

const captured: Array<{ sql: string; params: unknown[] | undefined }> = [];

class MockPool {
  constructor(_cfg: Record<string, unknown>) {}
  async query(sql: string, params?: unknown[]): Promise<{ rows: unknown[]; rowCount: number }> {
    captured.push({ sql, params });
    return { rows: [], rowCount: 0 };
  }
  async connect(): Promise<{ query: () => Promise<{ rows: unknown[] }>; release: (destroy?: boolean) => void }> {
    return { query: async () => ({ rows: [] }), release: () => {} };
  }
  on(): void {}
  async end(): Promise<void> {}
}

vi.mock('pg', () => ({ default: { Pool: MockPool } }));

const { PgStore } = await import('../pg-store.js');

function makeRecord(): MemoryRecord {
  const now = new Date();
  return {
    id: 'ea2612-pg-record',
    type: 'project',
    name: 'pg upsert record',
    description: 'record used to inspect the upsert',
    content: 'content',
    lodCurrent: LodLevel.FABRICATION,
    tags: ['a'],
    confidence: 0.5,
    validFrom: now,
    validTo: now, // deprecated
    createdAt: now,
    updatedAt: now,
    lastAccessed: now,
    accessCount: 3,
    provenance: { scope: 'project', visibility: 'internal', domains: [] },
    temporalClass: 'seasonal',
    relatedTo: [],
  };
}

/** Map of column -> assigned expression in the ON CONFLICT ... DO UPDATE SET clause. */
function parseUpdateSet(sql: string): Map<string, string> {
  const m = sql.match(/ON\s+CONFLICT\s*\(\s*id\s*\)\s*DO\s+UPDATE\s+SET([\s\S]*)$/i);
  if (!m) return new Map();
  const clause = m[1].replace(/\bWHERE\b[\s\S]*$/i, '').replace(/\bRETURNING\b[\s\S]*$/i, '');
  const out = new Map<string, string>();
  // Split on commas at parenthesis depth 0.
  let depth = 0;
  let cur = '';
  const parts: string[] = [];
  for (const ch of clause) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  parts.push(cur);
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    out.set(part.slice(0, eq).trim().toLowerCase(), part.slice(eq + 1).trim());
  }
  return out;
}

describe('PgStore upsert carries mutable fields (a13-memory-rag-2)', () => {
  beforeEach(() => {
    captured.length = 0;
  });

  it('ON CONFLICT update sets valid_to and the other mutable columns from EXCLUDED', async () => {
    const store = new PgStore({ connectionString: 'postgresql://user:pw@db.invalid:5432/test', autoMigrate: false });
    await store.store(makeRecord());

    const upsert = captured.find((c) => /INSERT\s+INTO\s+gsd_memory\.memories/i.test(c.sql));
    // Precondition: store() reached the database with the upsert.
    expect(upsert).toBeDefined();

    const set = parseUpdateSet(upsert!.sql);
    expect(set.size).toBeGreaterThan(0);

    for (const col of ['valid_to', 'tags', 'type', 'confidence', 'scope', 'visibility', 'temporal_class']) {
      expect(set.has(col), `SET clause assigns ${col}`).toBe(true);
      expect(set.get(col)!, `${col} takes the new value`).toMatch(new RegExp(`EXCLUDED\\.${col}\\b`, 'i'));
    }

    // access_count follows the record's value rather than +1 per write.
    expect(set.get('access_count') ?? '').toMatch(/EXCLUDED\.access_count\b/i);

    await store.close();
  });
});
