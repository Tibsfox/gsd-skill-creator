/**
 * Finding a02-orchestration-1: GSD install detection probes only the legacy
 * layout, so a current gsd-core install is invisible, and the probe order is the
 * reverse of upstream.
 * 
 * Spec (gsd-core 1.24): the installed version is read from
 * <configDir>/gsd-core/VERSION, project dir first, then global; the legacy
 * get-shit-done layout is the last resort. A global install registers its
 * commands as skills/gsd-<cmd>/SKILL.md.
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

const norm = (name: string): string => name.replace(/^gsd[:-]/, 'gsd-');

describe('gsd-core probe order and end-to-end discovery (a02-orchestration-1)', () => {
  let root: string;
  let globalBase: string;
  let localBase: string;

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'ea2612-gsd-order-'));
    globalBase = join(root, 'home', '.claude');
    localBase = join(root, 'project', '.claude');
    await mkdir(globalBase, { recursive: true });
    await mkdir(localBase, { recursive: true });
    vi.stubEnv('CLAUDE_CONFIG_DIR', '');
    delete process.env.CLAUDE_CONFIG_DIR;
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    await rm(root, { recursive: true, force: true });
  });

  it('a global config dir holding only a 1.24 install with skills/gsd-plan-phase is detected and its command discovered', async () => {
    await writeGsdCoreInstall(globalBase, { version: '1.24.0', scope: 'global' });
    await mkdir(join(globalBase, 'skills', 'gsd-plan-phase'), { recursive: true });
    await writeFile(join(globalBase, 'skills', 'gsd-plan-phase', 'SKILL.md'), SKILL_PLAN_PHASE);

    const found = await detectGsdInstallation({ globalBase, localBase });
    expect(found).not.toBeNull();

    const service = await createDiscoveryService({ globalBase, localBase });
    expect(service).not.toBeNull();
    const result = await service!.discover();
    expect(result.version).toBe('1.24.0');
    expect(result.commands.map((c) => norm(c.name))).toContain('gsd-plan-phase');
  });

  it('prefers the project install over the global one when both have the gsd-core layout', async () => {
    await writeGsdCoreInstall(globalBase, { version: '1.24.0', scope: 'global' });
    await writeGsdCoreInstall(localBase, { version: '1.23.0', scope: 'local' });

    const found = await detectGsdInstallation({ globalBase, localBase });
    expect(found).not.toBeNull();
    expect(found!.location).toBe('local');
    expect(found!.basePath).toBe(localBase);
  });
});
