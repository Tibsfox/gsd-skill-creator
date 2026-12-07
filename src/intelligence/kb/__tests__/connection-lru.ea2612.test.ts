/**
 * ea2612 / a08-intelligence-2 — KBStore project-DB connection cache.
 *
 * Spec (store.ts's own contract):
 *   - MAX_CACHED_DBS is documented as "LRU eviction at this count", so a
 *     project that was just used must not be the one evicted.
 *   - getAtlasSymbolsKB(p) must hand back a usable KB; a cached KB whose
 *     underlying connection was closed by eviction is not usable.
 *   - getFinding is documented "Try all open project DBs first, then scan
 *     registry"; getMeeting / getDecision serve MeetingStore and must find
 *     rows of registered projects whose DB is not open yet (e.g. after a
 *     restart).
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KBStore } from '../store.js';
import type { Finding, FindingId, ProjectId } from '../../types.js';

const here = dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = resolve(here, '../../db/migrations');

/** One more than the documented cache capacity (16). */
const PROJECT_COUNT = 17;

let tmpDir: string;
let store: KBStore;
const stores: KBStore[] = [];

function newStore(): KBStore {
  const s = new KBStore({
    registryPath: join(tmpDir, 'registry.db'),
    migrationsDir: MIGRATIONS_DIR,
  });
  stores.push(s);
  return s;
}

function pid(i: number): ProjectId {
  return ('ea2612-p' + i) as ProjectId;
}

async function registerProjects(s: KBStore, n: number): Promise<void> {
  for (let i = 0; i < n; i++) {
    await s.registerProject({
      id: pid(i),
      name: 'Project ' + i,
      path: join(tmpDir, 'proj-' + i),
      kind: 'code',
      priority: 'med',
      last_activity_at: new Date().toISOString(),
    });
  }
}

describe('a08-intelligence-2: KBStore connection cache', () => {
  beforeEach(async () => {
    tmpDir = mkdtempSync(join(tmpdir(), 'ea2612-kb-lru-'));
    store = newStore();
    await store.ensureRegistry();
  });

  afterEach(() => {
    for (const s of stores.splice(0)) {
      try { s.close(); } catch { /* ignore */ }
    }
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it('getAtlasSymbolsKB returns a live KB after the project DB was evicted', async () => {
    await registerProjects(store, PROJECT_COUNT);
    await store.getAtlasSymbolsKB(pid(0));
    for (let i = 1; i < PROJECT_COUNT; i++) {
      await store.ensureProjectDB(pid(i));
    }
    const kb = await store.getAtlasSymbolsKB(pid(0));
    expect(() => kb.listSymbolsForFile('S-none', 'src/a.ts')).not.toThrow();
    expect(kb.listSymbolsForFile('S-none', 'src/a.ts')).toEqual([]);
  });

  it('a project touched just before the cache fills up is not evicted first (LRU, not FIFO)', async () => {
    await registerProjects(store, PROJECT_COUNT);
    const db0 = await store.getProjectRawDB(pid(0));
    for (let i = 1; i < PROJECT_COUNT - 1; i++) {
      await store.ensureProjectDB(pid(i));
    }
    // Cache now holds 16 (p0..p15). Use p0 again, then open a 17th project.
    await store.ensureProjectDB(pid(0));
    await store.ensureProjectDB(pid(PROJECT_COUNT - 1));

    expect(db0.open).toBe(true);
    expect(() => db0.prepare('SELECT 1 AS one').get()).not.toThrow();
  });

  it('getFinding / getMeeting / getDecision find rows of a registered project whose DB is not open', async () => {
    const p = pid(0);
    await registerProjects(store, 1);
    await store.ensureProjectDB(p);
    const snap = await store.writeSnapshot({
      project_id: p,
      taken_at: new Date().toISOString(),
      files_scanned: 0,
      loc_total: 0,
    });
    const finding: Finding = {
      id: 'F-ea2612-0001' as FindingId,
      project_id: p,
      kind: 'dead_code',
      severity: 'low',
      confidence: 0.5,
      title: 'unused export',
      rationale: 'nothing imports it',
      source_path: 'src/a.ts',
      produced_by: 'analyzer',
      produced_at: new Date().toISOString(),
      snapshot_id: snap.id,
      status: 'open',
    };
    await store.writeFindings(snap.id, p, [finding]);
    const meeting = await store.startMeeting(p, snap.id);
    const decision = await store.addDecision(meeting.id, {
      kind: 'analysis_run',
      state: 'pending',
      ai_draft: null,
      developer_modifications: [],
      source_findings: [],
      approved_at: null,
      emitted_at: null,
      emission_path: null,
    });
    store.close();

    // A fresh store (e.g. after a restart) has no project DB open yet.
    const restarted = newStore();
    await restarted.ensureRegistry();

    expect((await restarted.getFinding(finding.id))?.id).toBe(finding.id);
    expect((await restarted.getMeeting(meeting.id))?.id).toBe(meeting.id);
    expect((await restarted.getDecision(decision.id))?.id).toBe(decision.id);
  });
});
