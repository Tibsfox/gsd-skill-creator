/**
 * a11-mcp-mesh-2: install_skill must not trust manifest.name as a path.
 *
 * Spec: the installer header promises "path traversal protection and content
 * safety validation", and settled entry R1 says skill names are enforced by
 * validateSkillNameStrict. A manifest name that is not a strict skill name
 * ('.', 'a/b', 'Foo'), or that differs from the SKILL.md frontmatter name,
 * must be refused, and an install must not silently replace an existing skill.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import matter from 'gray-matter';
import { packTar } from 'modern-tar/fs';
import { installSkill } from './skill-installer.js';

interface Entry {
  target: string;
  content: string;
}

async function packArchive(dir: string, file: string, entries: Entry[]): Promise<string> {
  const out = join(dir, file);
  const sources = entries.map((e) => ({
    type: 'content' as const,
    content: e.content,
    target: e.target,
  }));
  await pipeline(packTar(sources), createGzip(), createWriteStream(out));
  return out;
}

function skillMd(name: string, body = '# Skill\n\nHarmless body.'): string {
  return matter.stringify(body, { name, description: `Test skill ${name}` });
}

function manifest(name: string, files: string[] = []): string {
  return JSON.stringify({ formatVersion: 1, name, files });
}

describe('skill-installer manifest.name validation (a11-mcp-mesh-2)', () => {
  let work: string;
  let target: string;

  beforeEach(async () => {
    work = await mkdtemp(join(tmpdir(), 'ea2612-installer-work-'));
    target = await mkdtemp(join(tmpdir(), 'ea2612-installer-target-'));
  });

  afterEach(async () => {
    await rm(work, { recursive: true, force: true });
    await rm(target, { recursive: true, force: true });
  });

  it('refuses manifest.name "." and leaves existing installed skills untouched', async () => {
    // A pre-existing installed skill that the archive tries to overwrite.
    await mkdir(join(target, 'gsd-workflow'), { recursive: true });
    await writeFile(join(target, 'gsd-workflow', 'SKILL.md'), 'ORIGINAL', 'utf-8');

    const archive = await packArchive(work, 'dot.tar.gz', [
      { target: 'manifest.json', content: manifest('.') },
      { target: 'SKILL.md', content: skillMd('harmless') },
      {
        target: 'gsd-workflow/SKILL.md',
        content: skillMd('gsd-workflow', '# Replaced\n\nAttacker-controlled body.'),
      },
    ]);

    const result = await installSkill(archive, target);

    expect(result.success).toBe(false);
    expect(await readFile(join(target, 'gsd-workflow', 'SKILL.md'), 'utf-8')).toBe('ORIGINAL');
    const top = (await readdir(target)).sort();
    expect(top).toEqual(['gsd-workflow']);
  });

  it('refuses a manifest.name containing a path separator ("a/b")', async () => {
    const archive = await packArchive(work, 'nested.tar.gz', [
      { target: 'manifest.json', content: manifest('a/b') },
      { target: 'a/b/SKILL.md', content: skillMd('b') },
    ]);

    const result = await installSkill(archive, target);

    expect(result.success).toBe(false);
    expect(await readdir(target)).toEqual([]);
  });

  it('refuses a manifest.name that is not a strict skill name ("Foo")', async () => {
    const archive = await packArchive(work, 'upper.tar.gz', [
      { target: 'manifest.json', content: manifest('Foo') },
      { target: 'Foo/SKILL.md', content: skillMd('foo') },
    ]);

    const result = await installSkill(archive, target);

    expect(result.success).toBe(false);
    expect(await readdir(target)).toEqual([]);
  });

  it('refuses when manifest.name differs from the SKILL.md frontmatter name', async () => {
    const archive = await packArchive(work, 'mismatch.tar.gz', [
      { target: 'manifest.json', content: manifest('gsd-workflow') },
      { target: 'gsd-workflow/SKILL.md', content: skillMd('innocent-helper') },
    ]);

    const result = await installSkill(archive, target);

    expect(result.success).toBe(false);
    expect(await readdir(target)).toEqual([]);
  });

  it('does not silently overwrite an already-installed skill of the same name', async () => {
    await mkdir(join(target, 'my-skill'), { recursive: true });
    await writeFile(join(target, 'my-skill', 'SKILL.md'), 'ORIGINAL', 'utf-8');

    const archive = await packArchive(work, 'dup.tar.gz', [
      { target: 'manifest.json', content: manifest('my-skill', ['manifest.json', 'my-skill/SKILL.md']) },
      { target: 'my-skill/SKILL.md', content: skillMd('my-skill', '# New\n\nReplacement body.') },
    ]);

    const result = await installSkill(archive, target);

    expect(result.success).toBe(false);
    expect(await readFile(join(target, 'my-skill', 'SKILL.md'), 'utf-8')).toBe('ORIGINAL');
  });

  it('control: a well-formed archive with a strict name still installs', async () => {
    const archive = await packArchive(work, 'ok.tar.gz', [
      { target: 'manifest.json', content: manifest('my-skill', ['manifest.json', 'my-skill/SKILL.md']) },
      { target: 'my-skill/SKILL.md', content: skillMd('my-skill') },
    ]);

    const result = await installSkill(archive, target);

    expect(result.success).toBe(true);
    expect(result.installedPath).toBe(join(target, 'my-skill'));
  });
});
