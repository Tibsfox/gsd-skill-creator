/**
 * Wiring tests for the memory-systems arXiv campaign tools (Dec 2026):
 * the default-off feature switches in ReadWriteReflect, ShortTermMemory,
 * MemoryScorer and MemoryService. Expected values come from the module
 * specs and papers cited inline; "characterization" marks a pinned choice.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { MemoryEntry } from '../../types/memory.js';
import { ShortTermMemory } from '../short-term.js';
import { MemoryScorer } from '../scorer.js';
import { ReadWriteReflect } from '../read-write-reflect.js';
import { MemoryService } from '../service.js';

const entry = (id: string, content: string, ts: number, gamma = 0, score = 0): MemoryEntry =>
  ({ id, content, ts, alpha: 0.4, beta: 0.4, gamma, score });

describe('ShortTermMemory eviction policy', () => {
  it('fifo (default) evicts the oldest entry', async () => {
    const stm = new ShortTermMemory({ capacity: 2, reflectAt: 0 });
    const out: string[] = [];
    stm.onEvict = (ev) => { out.push(...ev.map((e) => e.id)); };
    await stm.writeAsync(entry('old', 'important rule', 1, 1, 1));
    await stm.writeAsync(entry('t1', 'ok', 2));
    await stm.writeAsync(entry('t2', 'ok', 3));
    expect(out).toEqual(['old']);
  });

  it('scored eviction keeps an old important entry and drops the lowest score (2606.29178 signs)', async () => {
    // Features: old age 1, specificity 1, success 1 -> -1+1+1 = 1;
    // t1 age 0.5 -> -0.5; t2 age 0 -> 0. Lowest is t1.
    const stm = new ShortTermMemory({ capacity: 2, reflectAt: 0, evictionPolicy: 'scored' });
    const out: string[] = [];
    stm.onEvict = (ev) => { out.push(...ev.map((e) => e.id)); };
    await stm.writeAsync(entry('old', 'important rule', 1, 1, 1));
    await stm.writeAsync(entry('t1', 'ok', 2));
    await stm.writeAsync(entry('t2', 'ok', 3));
    expect(out).toEqual(['t1']);
    expect(stm.all().map((e) => e.id)).toEqual(['old', 't2']);
  });
});

describe('MemoryScorer perishability recency (2608.04746)', () => {
  it('decays an ephemeral note by its type and leaves default scoring unchanged', () => {
    const now = 7_200_000; // 7200 s after ts 0
    const note = entry('n', 'Meeting is today at 3pm', 0);
    const on = new MemoryScorer({ perishability: true }).scoreEntry(note, new Set(), now);
    // ephemeral: pi 0.9, tau 7200 s -> exp(-0.9 * 7200 / 7200) = exp(-0.9)
    expect(on.recency).toBeCloseTo(Math.exp(-0.9), 12);
    const off = new MemoryScorer().scoreEntry(note, new Set(), now);
    // default: 24 h half-life over 2 h -> exp(-ln2 * 2 / 24)
    expect(off.recency).toBeCloseTo(Math.exp((-Math.LN2 * 2) / 24), 12);
  });
});

describe('ReadWriteReflect feature switches', () => {
  let dir: string;
  beforeEach(async () => { dir = await mkdtemp(join(tmpdir(), 'rwr-feat-')); });
  afterEach(async () => { await rm(dir, { recursive: true, force: true }); });

  it('runs an advisory dream pass on reflection only when enabled', async () => {
    const make = (dreamPass: boolean) => new ReadWriteReflect({
      longTerm: { path: join(dir, String(dreamPass) + '.jsonl') },
      shortTerm: { reflectAt: 0 },
      features: { dreamPass, perishabilityRecency: false, scoredEviction: false },
    });
    const on = make(true);
    const off = make(false);
    for (const m of [on, off]) {
      await m.writeAsync(entry('a', 'deploy failed on staging', 1));
      await m.writeAsync(entry('b', 'deploy failed on staging again', 2));
      await m.reflect();
    }
    expect(off.lastDreamPass).toBeNull();
    const dream = on.lastDreamPass;
    expect(dream).not.toBeNull();
    // Advisory: the bank the pass saw is the snapshot, and the stores keep both entries.
    expect((await on.readAsync('deploy', 10)).map((e) => e.id).sort()).toEqual(expect.arrayContaining(['a', 'b']));
  });
});

describe('MemoryService derived-memory impact (2612.03740)', () => {
  let dir: string;
  beforeEach(async () => { dir = await mkdtemp(join(tmpdir(), 'mem-derived-')); });
  afterEach(async () => { await rm(dir, { recursive: true, force: true }); });

  it('lists a conclusion derived from a superseded fact, only when enabled', async () => {
    const svc = new MemoryService({ memoryDir: dir, indexFile: 'MEMORY.md', derivedInvalidation: true });
    const fact = await svc.remember('meeting starts 14:00', 'project', 'fact-v1');
    const plan = await svc.remember('leave at 13:30', 'project', 'plan');
    const fact2 = await svc.remember('meeting starts 15:00', 'project', 'fact-v2');
    await svc.relate(plan.id, 'derives-from', fact.id);
    await svc.relate(fact2.id, 'supersedes', fact.id);
    expect(svc.lastDerivedImpact?.invalidated).toEqual([plan.id]);
    expect(svc.lastDerivedImpact?.rederiveOrder).toEqual([plan.id]);

    const off = new MemoryService({ memoryDir: join(dir, 'off'), indexFile: 'MEMORY.md', derivedInvalidation: false });
    const f = await off.remember('x', 'project', 'x');
    const g = await off.remember('y', 'project', 'y');
    await off.relate(g.id, 'supersedes', f.id);
    expect(off.lastDerivedImpact).toBeNull();
  });

  it('derivedImpact ignores unknown ids', async () => {
    const svc = new MemoryService({ memoryDir: dir, indexFile: 'MEMORY.md', derivedInvalidation: false });
    const r = await svc.derivedImpact(['nope']);
    expect(r.invalidated).toEqual([]);
  });
});
