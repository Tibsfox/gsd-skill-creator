/**
 * ea2612 finding k02-lessons-1: a SkillIndex built over an existing index file
 * must still see skills added, changed or removed since that file was written.
 *
 * Spec: SkillIndex.getAll() "calls refresh first", and refresh() is documented
 * as "Refresh stale entries without full rebuild": it checks entries whose
 * SKILL.md mtime changed and adds skills not in the index. listAllScopes()
 * builds a new SkillIndex per call, so this must hold on the first call of a
 * fresh instance, not only on a second call.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { SkillStore } from './skill-store.js';
import { SkillIndex } from './skill-index.js';

function writeSkill(skillsDir: string, name: string, description = 'A test skill'): void {
  const dir = path.join(skillsDir, name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'SKILL.md'),
    `---\nname: ${name}\ndescription: ${description}\n---\n\n# ${name}\n`,
    'utf8',
  );
}

let tempDir: string;
let skillsDir: string;

beforeEach(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-index-ea2612-'));
  skillsDir = path.join(tempDir, 'skills');
  fs.mkdirSync(skillsDir, { recursive: true });
});

afterEach(() => {
  fs.rmSync(tempDir, { recursive: true, force: true });
});

async function freshIndexNames(): Promise<string[]> {
  const index = new SkillIndex(new SkillStore(skillsDir), skillsDir);
  return (await index.getAll()).map((e) => e.name).sort();
}

describe('SkillIndex on a fresh instance over an existing index file (ea2612)', () => {
  it('getAll() includes a skill added after the index file was written', async () => {
    writeSkill(skillsDir, 'alpha');
    expect(await freshIndexNames()).toEqual(['alpha']);
    expect(fs.existsSync(path.join(skillsDir, '.skill-index.json'))).toBe(true);

    writeSkill(skillsDir, 'beta');

    expect(await freshIndexNames()).toEqual(['alpha', 'beta']);
  });

  it('getAll() reflects a SKILL.md edited after the index file was written', async () => {
    writeSkill(skillsDir, 'alpha', 'Old description');
    await freshIndexNames();

    writeSkill(skillsDir, 'alpha', 'New description');
    const future = new Date(Date.now() + 60_000);
    fs.utimesSync(path.join(skillsDir, 'alpha', 'SKILL.md'), future, future);

    const index = new SkillIndex(new SkillStore(skillsDir), skillsDir);
    const entry = (await index.getAll()).find((e) => e.name === 'alpha');
    expect(entry?.description).toBe('New description');
  });

  it('getAll() drops a skill removed after the index file was written', async () => {
    writeSkill(skillsDir, 'alpha');
    writeSkill(skillsDir, 'beta');
    expect(await freshIndexNames()).toEqual(['alpha', 'beta']);

    fs.rmSync(path.join(skillsDir, 'beta'), { recursive: true, force: true });

    expect(await freshIndexNames()).toEqual(['alpha']);
  });
});
