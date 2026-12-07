/**
 * Finding k01b-open-items-1: GSD discovery probes only the pre-rename version
 * file, so it binds to a stale project-local legacy install.
 * 
 * Spec (gsd-core 1.24): the version lives at <configDir>/gsd-core/VERSION; the
 * legacy get-shit-done/VERSION is only a fallback. Scenario: a current global
 * install (gsd-core/VERSION, plus a leftover get-shit-done/ directory with no
 * VERSION) and an old project-local legacy copy (get-shit-done/VERSION = 1.0.0).
 * Discovery must report the current install, whichever scope order is chosen,
 * because the legacy layout is probed last.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { detectGsdInstallation, createDiscoveryService } from './discovery-service.js';

const SKILL_PLAN_PHASE = [
  '---',
  'name: gsd-plan-phase',
  'description: "Create detailed phase plan (PLAN.md) with verification loop"',
  'argument-hint: "[phase] [--auto] [--research]"',
  'allowed-tools:',
  '  - Read',
  '  - Write',
  '  - Bash',
  '---',
  '',
  '<arguments>$ARGUMENTS</arguments>',
].join('\n');

/** A gsd-core 1.24 install root: gsd-core/VERSION (no newline), the update.md marker and the manifest. */
async function writeGsdCoreInstall(
  configDir: string,
  opts: { version?: string; scope?: 'global' | 'local' } = {},
): Promise<void> {
  const version = opts.version ?? '1.24.0';
  const scope = opts.scope ?? 'global';
  await mkdir(join(configDir, 'gsd-core', 'workflows'), { recursive: true });
  await writeFile(join(configDir, 'gsd-core', 'VERSION'), version);
  await writeFile(join(configDir, 'gsd-core', 'workflows', 'update.md'), '# update workflow\n');
  await writeFile(
    join(configDir, 'gsd-file-manifest.json'),
    JSON.stringify(
      { manifestVersion: 2, version, timestamp: '2026-12-01T00:00:00.000Z', mode: 'full', runtime: 'claude', scope, files: {} },
      null,
      2,
    ),
  );
}

describe('current gsd-core install wins over a stale legacy copy (k01b-open-items-1)', () => {
  let root: string;
  let globalBase: string;
  let localBase: string;

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'ea2612-gsd-stale-'));
    globalBase = join(root, 'home', '.claude');
    localBase = join(root, 'project', '.claude');

    // Current global install, with a leftover legacy directory that has no VERSION.
    await writeGsdCoreInstall(globalBase, { version: '1.21.0', scope: 'global' });
    await mkdir(join(globalBase, 'get-shit-done'), { recursive: true });
    await mkdir(join(globalBase, 'skills', 'gsd-plan-phase'), { recursive: true });
    await writeFile(join(globalBase, 'skills', 'gsd-plan-phase', 'SKILL.md'), SKILL_PLAN_PHASE);

    // Stale project-local legacy copy.
    await mkdir(join(localBase, 'get-shit-done'), { recursive: true });
    await writeFile(join(localBase, 'get-shit-done', 'VERSION'), '1.0.0\n');

    vi.stubEnv('CLAUDE_CONFIG_DIR', '');
    delete process.env.CLAUDE_CONFIG_DIR;
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    await rm(root, { recursive: true, force: true });
  });

  it('detects the global gsd-core install, not the stale local legacy copy', async () => {
    const found = await detectGsdInstallation({ globalBase, localBase });
    expect(found).not.toBeNull();
    expect(found!.location).toBe('global');
    expect(found!.basePath).toBe(globalBase);
  });

  it('reports the gsd-core version, not 1.0.0', async () => {
    const service = await createDiscoveryService({ globalBase, localBase });
    expect(service).not.toBeNull();
    const result = await service!.discover();
    expect(result.version).toBe('1.21.0');
    expect(result.basePath).toBe(globalBase);
  });
});
