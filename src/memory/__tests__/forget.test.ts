/**
 * Forget paths: MemoryService.forget, IndexManager.purge, ReadWriteReflect.forget,
 * LongTermMemory.summarize provenance. Expected values come from the methods'
 * contracts (doc comments) and from the forget-residue study's finding that a
 * service-level remove left index topic files, summaries and log lines behind.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync, appendFileSync, chmodSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { MemoryService } from '../service.js';
import { IndexManager } from '../index-manager.js';
import { ReadWriteReflect } from '../read-write-reflect.js';
import { LongTermMemory } from '../long-term.js';
import type { MemoryEntry } from '../../types/memory.js';

let dir: string;
let memDir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'forget-'));
  memDir = join(dir, 'memory');
  mkdirSync(memDir, { recursive: true });
  writeFileSync(join(memDir, 'MEMORY.md'), '# Memory\n');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const mdFiles = () => readdirSync(memDir).filter((f) => f.endsWith('.md') && f !== 'MEMORY.md');
const allText = () => mdFiles().map((f) => readFileSync(join(memDir, f), 'utf8')).join('\n') + readFileSync(join(memDir, 'MEMORY.md'), 'utf8');

async function promoted(svc: MemoryService, text: string, name: string) {
  const rec = await svc.remember(text, 'reference', name, text.slice(0, 80));
  rec.confidence = 0.9;
  rec.accessCount = 5;
  await svc.store(rec); // meets the LOD-200 promotion rule
  return rec;
}

describe('MemoryService.forget', () => {
  it('removes a remember()ed, index-promoted record from file, index line and index topic file', async () => {
    const svc = new MemoryService({ memoryDir: memDir, indexFile: 'MEMORY.md' });
    const rec = await promoted(svc, 'Canary ZQ7731 rotates weekly.', 'Kestrel rotation');
    const keep = await promoted(svc, 'Unrelated fact about herons.', 'Heron note');
    expect(rec.id).not.toBe('kestrel-rotation'); // a UUID, not the filename stem
    expect(allText()).toContain('ZQ7731');
    expect(readFileSync(join(memDir, 'MEMORY.md'), 'utf8')).toContain('Kestrel rotation'); // promoted
    expect(mdFiles().length).toBe(4); // FileStore + index topic file, per record

    const r = await svc.forget(rec.id);
    expect(r.complete).toBe(true);
    expect(r.errors).toEqual([]);
    expect(allText()).not.toContain('ZQ7731');
    expect(allText()).not.toContain(rec.id);
    expect(r.indexTopicFiles.deleted.length).toBeGreaterThan(0);
    expect(Object.values(r.tiers)).toContain('removed');
    expect(r.notReached.some((n) => n.includes('ReadWriteReflect'))).toBe(true);
    expect(allText()).toContain('herons'); // the other memory is untouched
    expect(mdFiles().length).toBe(2);
    expect(readFileSync(join(memDir, 'MEMORY.md'), 'utf8')).toContain('Heron note');
    expect(keep.id).toBeTruthy();
  });

  it('is idempotent: a second call finds nothing and stays complete', async () => {
    const svc = new MemoryService({ memoryDir: memDir, indexFile: 'MEMORY.md' });
    const rec = await promoted(svc, 'Canary QQ1001 note.', 'Second call');
    await svc.forget(rec.id);
    const r = await svc.forget(rec.id);
    expect(r.complete).toBe(true);
    expect(Object.values(r.tiers).every((s) => s === 'absent')).toBe(true);
    expect(r.indexTopicFiles.deleted).toEqual([]);
  });

  it('reports an unreachable remote tier as failed, not absent', async () => {
    const svc = new MemoryService({ memoryDir: memDir, indexFile: 'MEMORY.md' });
    const rec = await svc.remember('Remote canary RM3030.', 'reference', 'remote');
    const stub = { lod: 350, isAvailable: async () => false, remove: async () => false, store: async () => {}, query: async () => [], get: async () => null, has: async () => false, count: async () => 0 };
    (svc as unknown as { stores: Map<number, unknown> }).stores.set(350, stub);
    const r = await svc.forget(rec.id);
    expect(r.tiers.lod350).toBe('failed');
    expect(r.complete).toBe(false);
    expect(r.tiers.lod300).toBe('removed'); // the other tiers still ran
  });

  it('reports a tier that throws as failed and keeps going', async () => {
    const svc = new MemoryService({ memoryDir: memDir, indexFile: 'MEMORY.md' });
    const rec = await svc.remember('Throwing tier canary TH4040.', 'reference', 'throw');
    const stub = { lod: 400, remove: async () => { throw new Error('boom'); }, store: async () => {}, query: async () => [], get: async () => null, has: async () => false, count: async () => 0 };
    (svc as unknown as { stores: Map<number, unknown> }).stores.set(400, stub);
    const r = await svc.forget(rec.id);
    expect(r.tiers.lod400).toBe('failed');
    expect(r.errors.join(' ')).toContain('boom');
    expect(r.complete).toBe(false);
    expect(allText()).not.toContain('TH4040');
  });

  it('removes relations naming the id', async () => {
    const svc = new MemoryService({ memoryDir: memDir, indexFile: 'MEMORY.md' });
    const a = await svc.remember('A derived note.', 'reference', 'a');
    const b = await svc.remember('B source fact QX5512.', 'reference', 'b');
    await svc.relate(a.id, 'derives-from', b.id);
    const r = await svc.forget(b.id);
    expect(r.relationsRemoved).toBe(1);
    expect(readFileSync(join(memDir, 'relations.json'), 'utf8')).not.toContain(b.id);
  });

  it('documents that deprecate keeps the content (a plain query still returns it)', async () => {
    const svc = new MemoryService({ memoryDir: memDir, indexFile: 'MEMORY.md' });
    const rec = await svc.remember('Deprecated canary DP4040 fact.', 'reference', 'dep');
    await svc.deprecate(rec.id);
    expect(allText()).toContain('DP4040');
    const res = await svc.query('DP4040 canary');
    expect(res.results.some((x) => x.record.id === rec.id)).toBe(true);
  });
});

describe('IndexManager.purge', () => {
  it('deletes only files whose frontmatter id matches exactly', async () => {
    const im = new IndexManager({ memoryDir: memDir, indexFile: 'MEMORY.md' });
    writeFileSync(join(memDir, 'target-id.md'), '---\nname: "x"\nid: other-id\n---\nlook-alike body');
    writeFileSync(join(memDir, 'handwritten.md'), '---\nname: hand\n---\nno id here, target-id mentioned');
    writeFileSync(join(memDir, 'real.md'), '---\nname: "r"\nid: target-id\n---\nreal body');
    writeFileSync(join(memDir, 'MEMORY.md'), '# Memory\n- [x](target-id.md) — look-alike\n- [r](real.md) — real\n');
    const r = await im.purge('target-id');
    expect(r.filesDeleted).toEqual(['real.md']);
    expect(r.filesKept).toEqual(['target-id.md']);
    expect(existsSync(join(memDir, 'target-id.md'))).toBe(true);
    expect(existsSync(join(memDir, 'handwritten.md'))).toBe(true);
    const idx = readFileSync(join(memDir, 'MEMORY.md'), 'utf8');
    expect(idx).toContain('target-id.md');
    expect(idx).not.toContain('real.md');
  });

  // Contract (purge doc comment): a matching file that could not be deleted still holds the memory, so it is
  // reported and the service does not call the forget complete. A read-only directory refuses the unlink
  // (not on Windows, and not for root, where the mode bits do not stop it).
  it.skipIf(process.platform === 'win32' || process.getuid?.() === 0)('reports a matching file it could not delete, and the service marks the tier failed', async () => {
    writeFileSync(join(memDir, 'stuck.md'), '---\nname: "s"\nid: stuck-id\n---\nCanary QX4410 stays on disk');
    chmodSync(memDir, 0o555);
    try {
      const im = new IndexManager({ memoryDir: memDir, indexFile: 'MEMORY.md' });
      const r = await im.purge('stuck-id');
      expect(r.filesDeleted).toEqual([]);
      expect(r.filesFailed).toEqual(['stuck.md']);
      const svc = new MemoryService({ memoryDir: memDir, indexFile: 'MEMORY.md' });
      const report = await svc.forget('stuck-id');
      expect(report.complete).toBe(false);
      expect(Object.values(report.tiers)).toContain('failed');
      expect(report.errors.join(' ')).toContain('stuck.md');
    } finally {
      chmodSync(memDir, 0o755);
    }
    expect(readFileSync(join(memDir, 'stuck.md'), 'utf8')).toContain('QX4410');
  });

  it('drops the line but keeps the file when a name-matched file has no id', async () => {
    const im = new IndexManager({ memoryDir: memDir, indexFile: 'MEMORY.md' });
    writeFileSync(join(memDir, 'legacy.md'), '---\nname: legacy\n---\nbody');
    writeFileSync(join(memDir, 'MEMORY.md'), '# Memory\n- [legacy](legacy.md) — l\n');
    const r = await im.purge('legacy');
    expect(r.indexLines).toBe(1);
    expect(r.filesDeleted).toEqual([]);
    expect(r.filesKept).toEqual(['legacy.md']);
    expect(existsSync(join(memDir, 'legacy.md'))).toBe(true);
  });
});

const entry = (id: string, content: string): MemoryEntry => ({ id, content, ts: Date.now(), alpha: 0.4, beta: 0.4, gamma: 0.2, score: 0 });

describe('LongTermMemory.summarize provenance', () => {
  it('records raw input ids, flattened through summaries of summaries', () => {
    const ltm = new LongTermMemory({ path: join(dir, 'lt.jsonl') });
    const s1 = ltm.summarize([entry('a', 'Alpha fact.'), entry('b', 'Beta fact.')]);
    expect(s1.derivedFrom).toEqual(['a', 'b']);
    const s2 = ltm.summarize([s1, entry('c', 'Gamma fact.')]);
    expect(s2.derivedFrom).toEqual(['a', 'b', 'c']);
  });
});

describe('ReadWriteReflect.forget', () => {
  const mk = () => new ReadWriteReflect({
    shortTerm: { capacity: 64, reflectAt: 8 },
    longTerm: { path: join(dir, 'lt.jsonl') },
    features: { dreamPass: false, scoredEviction: false, perishabilityRecency: false },
  } as never);
  const ltText = () => (existsSync(join(dir, 'lt.jsonl')) ? readFileSync(join(dir, 'lt.jsonl'), 'utf8') : '');

  it('removes the entry everywhere and rebuilds summaries from the remaining inputs', async () => {
    const rwr = mk();
    for (let i = 0; i < 8; i++) {
      await rwr.writeAsync(entry('e' + i, i === 3 ? 'Service account canary RT9090 rotates its key monthly.' : `Service account note number ${i} rotates its key on schedule ${i}.`));
    }
    expect(ltText()).toContain('RT9090'); // the reflection summary quoted it
    const r = await rwr.forget('e3');
    expect(r.complete).toBe(true);
    expect(r.shortTerm).toBe(1);
    expect(r.summariesDropped).toBeGreaterThan(0);
    expect(r.summariesRebuilt).toBe(r.summariesDropped);
    expect(ltText()).not.toContain('RT9090');
    expect(rwr.read('canary RT9090', 20).some((e) => e.content.includes('RT9090'))).toBe(false);
    expect(ltText()).toContain('note number 5'); // other inputs survive in the rebuilt summary
    for (const line of ltText().split('\n').filter(Boolean)) {
      const e = JSON.parse(line) as MemoryEntry;
      expect(e.derivedFrom ?? []).not.toContain('e3');
    }
  });

  it('removes duplicate long-term lines and legacy summaries that quote the entry', async () => {
    const rwr = mk();
    const lt = join(dir, 'lt.jsonl');
    const raw = entry('x1', 'Legacy canary LG2020 was stored twice');
    appendFileSync(lt, JSON.stringify(raw) + '\n' + JSON.stringify(raw) + '\n');
    appendFileSync(lt, JSON.stringify(entry('s-old', '[reflection] Legacy canary LG2020 was stored twice. Another kept sentence here')) + '\n');
    appendFileSync(lt, JSON.stringify(entry('s-other', '[reflection] Completely unrelated legacy summary text')) + '\n');
    const r = await rwr.forget('x1');
    expect(r.longTermRaw).toBe(2);
    expect(r.unattributedSummaries).toBe(1);
    expect(r.summariesRebuilt).toBe(0);
    expect(ltText()).not.toContain('LG2020');
    expect(ltText()).toContain('Completely unrelated');
    expect(r.chroma).toBe('skipped');
  });

  it('counts summary inputs that are no longer held', async () => {
    const rwr = mk();
    const lt = join(dir, 'lt.jsonl');
    const summary = { ...entry('s1', '[reflection] Target fact MI5050. Lost fact text'), derivedFrom: ['t', 'gone'] };
    appendFileSync(lt, JSON.stringify(entry('t', 'Target fact MI5050')) + '\n' + JSON.stringify(summary) + '\n');
    const r = await rwr.forget('t');
    expect(r.summariesDropped).toBe(1);
    expect(r.summariesRebuilt).toBe(0);
    expect(r.inputsMissing).toBe(1);
    expect(r.notes.join(' ')).toContain('no longer held');
  });

  it('flags legacy summaries it cannot check when no raw copy is held', async () => {
    const rwr = mk();
    appendFileSync(join(dir, 'lt.jsonl'), JSON.stringify(entry('s-legacy', '[reflection] Something that may quote the target')) + '\n');
    const r = await rwr.forget('never-held');
    expect(r.legacyUnchecked).toBe(1);
    expect(r.notes.join(' ')).toContain('could not be checked');
  });

  it('is idempotent', async () => {
    const rwr = mk();
    await rwr.writeAsync(entry('only', 'Single entry KK1111.'));
    await rwr.forget('only');
    const r = await rwr.forget('only');
    expect(r).toMatchObject({ shortTerm: 0, longTermRaw: 0, summariesDropped: 0, complete: true });
  });
});

describe('IndexManager lookup by record id', () => {
  async function seed() {
    const svc = new MemoryService({ memoryDir: memDir, indexFile: 'MEMORY.md' });
    const rec = await promoted(svc, 'Lookup canary LK6060 fact.', 'Lookup Note');
    return { svc, rec, im: new IndexManager({ memoryDir: memDir, indexFile: 'MEMORY.md' }) };
  }

  it('get, has and remove find a record whose name differs from its id', async () => {
    const { rec, im } = await seed();
    expect(await im.has(rec.id)).toBe(true);
    expect((await im.get(rec.id))?.id).toBe(rec.id);
    expect(await im.remove(rec.id)).toBe(true);
    expect(await im.has(rec.id)).toBe(false);
    expect(readFileSync(join(memDir, 'MEMORY.md'), 'utf8')).not.toContain('Lookup Note');
    expect(mdFiles().some((f) => readFileSync(join(memDir, f), 'utf8').includes('LK6060'))).toBe(true); // remove() demotes, keeps files
  });

  it('still accepts a filename stem for a file with no id', async () => {
    const im = new IndexManager({ memoryDir: memDir, indexFile: 'MEMORY.md' });
    writeFileSync(join(memDir, 'plain-note.md'), '---\nname: plain\n---\nbody');
    writeFileSync(join(memDir, 'MEMORY.md'), '# Memory\n- [plain](plain-note.md) — p\n');
    expect(await im.has('plain-note')).toBe(true);
    expect(await im.remove('plain-note')).toBe(true);
  });

  it('never takes a look-alike file named after the id but declaring another id', async () => {
    const im = new IndexManager({ memoryDir: memDir, indexFile: 'MEMORY.md' });
    writeFileSync(join(memDir, 'abc.md'), '---\nname: "x"\nid: zzz\n---\nbody');
    writeFileSync(join(memDir, 'MEMORY.md'), '# Memory\n- [x](abc.md) — x\n');
    expect(await im.has('abc')).toBe(false);
    expect(await im.get('abc')).toBeNull();
    expect(await im.remove('abc')).toBe(false);
    expect(await im.has('zzz')).toBe(true);
  });

  it('MemoryService.demote removes the index entry by record id', async () => {
    const { svc, rec, im } = await seed();
    await svc.demote(rec.id, 200 as never);
    expect(await im.has(rec.id)).toBe(false);
  });
});
