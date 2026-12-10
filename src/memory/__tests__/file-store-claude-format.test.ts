import { describe, it, expect } from 'vitest';
import { mkdtempSync, writeFileSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FileStore } from '../file-store.js';
import { MemoryService } from '../service.js';

// Claude Code's hand-written memory format: no id, type nested under metadata:, no timestamps.
const nested = (name: string, type: string, extra = '') => `---
name: ${name}
description: "a ${name} memory"
metadata:
  node_type: memory
  type: ${type}
  modified: 2026-11-01T10:00:00.000Z
${extra}---

Body of ${name}.
`;
const flat = (name: string, type: string) => `---
name: ${name}
description: a flat ${name}
type: ${type}
---

Flat body.
`;

function dir(): string {
  const d = mkdtempSync(join(tmpdir(), 'fs-claude-'));
  writeFileSync(join(d, 'MEMORY.md'), '# index\n- [a](feedback_a.md)\n');
  writeFileSync(join(d, 'feedback_a.md'), nested('feedback_a', 'feedback'));
  writeFileSync(join(d, 'project_b.md'), nested('project_b', 'project'));
  writeFileSync(join(d, 'user_c.md'), flat('user_c', 'user'));
  writeFileSync(join(d, 'secret_d.md'), nested('secret_d', 'project', 'private: true\n'));
  writeFileSync(join(d, 'odd_e.md'), flat('odd_e', 'not-a-type'));
  const old = new Date('2026-01-02T03:04:05Z');
  utimesSync(join(d, 'user_c.md'), old, old);
  return d;
}

describe('FileStore reads Claude Code memory files', () => {
  it('lists one record per file, the file name as id when frontmatter has none', async () => {
    const recs = await new FileStore(dir(), undefined, 'MEMORY.md').list();
    expect(recs.map((r) => r.id).sort()).toEqual(['feedback_a', 'odd_e', 'project_b', 'secret_d', 'user_c']);
  });
  it('reads type nested under metadata:, and an unknown type falls back to reference', async () => {
    const recs = await new FileStore(dir(), undefined, 'MEMORY.md').list();
    const by = Object.fromEntries(recs.map((r) => [r.id, r]));
    expect(by.feedback_a.type).toBe('feedback');
    expect(by.project_b.type).toBe('project');
    expect(by.user_c.type).toBe('user');
    expect(by.odd_e.type).toBe('reference');
  });
  it('dates come from metadata.modified, else the file mtime, never "now"', async () => {
    const recs = await new FileStore(dir(), undefined, 'MEMORY.md').list();
    const by = Object.fromEntries(recs.map((r) => [r.id, r]));
    expect(by.feedback_a.updatedAt.toISOString()).toBe('2026-11-01T10:00:00.000Z');
    expect(by.user_c.updatedAt.toISOString()).toBe('2026-01-02T03:04:05.000Z');
  });
  it('an explicit private marker makes the record private', async () => {
    const recs = await new FileStore(dir(), undefined, 'MEMORY.md').list();
    const by = Object.fromEntries(recs.map((r) => [r.id, r]));
    expect(by.secret_d.provenance.visibility).toBe('private');
    expect(by.feedback_a.provenance.visibility).toBe('internal');
  });
  it('MemoryService stats count every memory, by type', async () => {
    const svc = new MemoryService({ memoryDir: dir(), indexFile: 'MEMORY.md' });
    const s = await svc.getStats();
    expect(s.totalMemories).toBe(5);
    expect(s.typeCounts.feedback).toBe(1);
    expect(s.typeCounts.project).toBe(2);
    await svc.close();
  });
});
