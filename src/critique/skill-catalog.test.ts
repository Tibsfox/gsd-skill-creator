import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildSkillCatalog, formatSkillCatalog } from './skill-catalog.js';

describe('buildSkillCatalog', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'catalog-'));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  async function skill(folder: string, frontmatter: string): Promise<void> {
    await mkdir(join(dir, folder), { recursive: true });
    await writeFile(join(dir, folder, 'SKILL.md'), `---\n${frontmatter}\n---\nbody\n`);
  }

  it('lists each skill directory with its name and description, sorted by name', async () => {
    await skill('zeta', 'name: zeta\ndescription: Use when z.');
    await skill('alpha', 'name: alpha\ndescription: >\n  Use when a,\n  over two lines.');
    expect(await buildSkillCatalog(dir)).toEqual([
      { name: 'alpha', description: 'Use when a, over two lines.' },
      { name: 'zeta', description: 'Use when z.' },
    ]);
  });

  it('skips hidden entries, plain files and directories without SKILL.md', async () => {
    await skill('real', 'name: real\ndescription: d');
    await skill('.archive', 'name: hidden\ndescription: d');
    await mkdir(join(dir, 'empty'));
    await writeFile(join(dir, 'README.md'), 'x');
    expect((await buildSkillCatalog(dir)).map((e) => e.name)).toEqual(['real']);
  });

  it('falls back to the directory name and an empty description', async () => {
    await skill('nameless', 'version: 1');
    expect(await buildSkillCatalog(dir)).toEqual([{ name: 'nameless', description: '' }]);
  });

  it('returns an empty list for a missing directory', async () => {
    expect(await buildSkillCatalog(join(dir, 'nope'))).toEqual([]);
  });
});

describe('formatSkillCatalog', () => {
  it('writes one line per skill', () => {
    expect(formatSkillCatalog([{ name: 'a', description: 'Use when a.' }, { name: 'b', description: '' }])).toBe(
      '- a: Use when a.\n- b: (no description)',
    );
  });
});
