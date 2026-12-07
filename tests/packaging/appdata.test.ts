/**
 * The Linux appdata must declare every command-line binary the package ships
 * (package.json "bin"), as far as the appdata has declared it before.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const REPO = process.cwd();

describe('extra/linux/com.gsd.os.appdata.xml', () => {
  const appdata = readFileSync(join(REPO, 'extra', 'linux', 'com.gsd.os.appdata.xml'), 'utf8');
  const provided = [...appdata.matchAll(/<binary>([^<]+)<\/binary>/g)].map((m) => m[1]);
  const bin = Object.keys(
    (JSON.parse(readFileSync(join(REPO, 'package.json'), 'utf8')) as { bin: Record<string, string> }).bin,
  );

  it('declares the skill-creator binary that package.json ships', () => {
    expect(bin).toContain('skill-creator');
    expect(provided).toContain('skill-creator');
  });

  it('declares no binary that neither the desktop app nor package.json ships', () => {
    for (const b of provided) expect(['gsd-os', ...bin]).toContain(b);
  });
});
