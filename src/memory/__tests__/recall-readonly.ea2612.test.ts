/**
 * a13-memory-rag-1: a recall must not destroy memory data.
 *
 * Spec: MemoryService.query() is a read. Its D-4 access accrual may update a
 * record's access metadata, but it must not empty a memory file's body, must
 * not rewrite the MEMORY.md index (LOD 200 is the always-loaded index, owned
 * by its author), and must not clone the index file into a new memory file.
 * The fixture uses the index format of Claude Code's own auto memory: a
 * MEMORY.md with headings and index links next to the topic files.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { MemoryService } from '../service.js';

const BODY_MARKER = 'Always run the linter before committing (ea2612 body marker).';

const INDEX_CONTENT = [
  '# Memory',
  '',
  '## Feedback',
  'Notes for future sessions; keep this heading.',
  '- [Foo](feedback_foo.md) — hook about foo',
  '',
].join('\n');

const TOPIC_CONTENT = [
  '---',
  'id: ea2612-foo-id',
  'type: feedback',
  'name: foo',
  'description: "lint habit"',
  '---',
  '',
  BODY_MARKER,
  '',
].join('\n');

describe('MemoryService recall is non-destructive (a13-memory-rag-1)', () => {
  let memoryDir: string;

  beforeEach(async () => {
    memoryDir = await mkdtemp(join(tmpdir(), 'ea2612-memory-recall-'));
    await writeFile(join(memoryDir, 'MEMORY.md'), INDEX_CONTENT, 'utf-8');
    await writeFile(join(memoryDir, 'feedback_foo.md'), TOPIC_CONTENT, 'utf-8');
  });

  afterEach(async () => {
    await rm(memoryDir, { recursive: true, force: true });
  });

  it('query("foo") leaves MEMORY.md intact, keeps the topic body and creates no new memory files', async () => {
    const before = (await readdir(memoryDir)).filter((f) => f.endsWith('.md')).sort();
    expect(before).toEqual(['MEMORY.md', 'feedback_foo.md']);

    const service = new MemoryService({ memoryDir, indexFile: 'MEMORY.md' });
    const response = await service.query('foo');

    // Precondition: the recall actually found something.
    expect(response.results.length).toBeGreaterThan(0);

    // The index file is not rewritten by a read.
    expect(await readFile(join(memoryDir, 'MEMORY.md'), 'utf-8')).toBe(INDEX_CONTENT);

    // The topic file keeps its body (access metadata may change, content may not).
    expect(await readFile(join(memoryDir, 'feedback_foo.md'), 'utf-8')).toContain(BODY_MARKER);

    // No new memory file appears (e.g. a reference_x<hash>.md clone of MEMORY.md).
    const after = (await readdir(memoryDir)).filter((f) => f.endsWith('.md')).sort();
    expect(after).toEqual(before);
  });

  it('a second query still returns the topic content (recall is repeatable)', async () => {
    const service = new MemoryService({ memoryDir, indexFile: 'MEMORY.md' });
    await service.query('foo');
    const second = await service.query('foo');
    expect(second.results.some((r) => r.record.content.includes(BODY_MARKER))).toBe(true);
  });
});
