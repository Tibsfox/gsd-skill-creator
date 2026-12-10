/**
 * dream tools and stub records (improvements note 2026-12-10, item 6): a stub
 * (unchanged inputs; no phases, memories or ideas) is never served as the
 * latest dream. When api/latest.json is a stub the tools follow stubOf to the
 * full record in api/sessions, and report no dream when that record is gone.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { loadDream } from './dream-tools.js';
import type { DreamSessionRecord } from '../../../dream/types.js';

const NOW = Date.UTC(2026, 11, 9);

function full(): DreamSessionRecord {
  return {
    schema: 1, dreamId: 'dream-full', now: NOW, lastDreamTs: 0, full: true, sourceLabel: 'memory', gate: { fire: false, reason: 't' },
    counts: { docs: 1, withheld: 0, signals: 0, sessionsSinceLast: 0 }, deviations: [],
    phases: [{ id: 'echo', title: 'Echo', stage: 'N2', summary: '', papers: [], stats: {}, findings: [
      { id: 'echo-1', title: 'A finding', detail: 'd', memoryIds: ['a.md'], evidence: [], action: 'look', severity: 'info' },
    ] }],
    memories: [{ id: 'a.md', name: 'A', description: 'a', type: 'project', modifiedMs: NOW, withheld: false, indexed: true, findingIds: [], links: [] }],
    ideas: [],
  };
}

const stub: DreamSessionRecord = {
  schema: 1, dreamId: 'dream-stub', now: NOW + 1, lastDreamTs: NOW, full: true, sourceLabel: 'memory', gate: { fire: false, reason: 't' },
  counts: { docs: 1, withheld: 0, signals: 0, sessionsSinceLast: 0 }, phases: [], memories: [], deviations: [],
  fingerprint: { memory: 'm', sessions: 's' }, engineVersion: 'v', stubOf: 'dream-full',
};

let wikiDir: string;
beforeEach(async () => { wikiDir = await mkdtemp(join(tmpdir(), 'dream-tools-stub-')); await mkdir(join(wikiDir, 'api', 'sessions'), { recursive: true }); });
afterEach(async () => { await rm(wikiDir, { recursive: true, force: true }); });

describe('loadDream with a stub latest.json', () => {
  it('follows stubOf to the full record', async () => {
    await writeFile(join(wikiDir, 'api', 'latest.json'), JSON.stringify(stub));
    await writeFile(join(wikiDir, 'api', 'sessions', 'dream-full.json'), JSON.stringify(full()));
    const r = await loadDream(wikiDir);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.record.dreamId).toBe('dream-full');
      expect(r.record.phases.length).toBe(1);
    }
  });

  it('reports no dream when the full record is missing', async () => {
    await writeFile(join(wikiDir, 'api', 'latest.json'), JSON.stringify({ ...stub, stubOf: 'dream-gone' }));
    const r = await loadDream(wikiDir);
    expect(r.ok).toBe(false);
  });

  it('does not follow a stub to another stub', async () => {
    await writeFile(join(wikiDir, 'api', 'latest.json'), JSON.stringify(stub));
    await writeFile(join(wikiDir, 'api', 'sessions', 'dream-full.json'), JSON.stringify({ ...stub, dreamId: 'dream-full', stubOf: 'dream-x' }));
    expect((await loadDream(wikiDir)).ok).toBe(false);
  });
});
