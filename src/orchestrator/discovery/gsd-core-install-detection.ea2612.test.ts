/**
 * Finding b01-gsd-core-1: GSD install detection keys on get-shit-done/VERSION,
 * a path gsd-core 1.24 never writes.
 * 
 * Spec (gsd-core 1.24 installer): every install, global or local, writes
 * <configDir>/gsd-core/VERSION (plain text, the package version) and
 * gsd-file-manifest.json (manifestVersion 2, version, runtime, scope). The
 * global config dir is ~/.claude, or CLAUDE_CONFIG_DIR when set. The legacy
 * get-shit-done/VERSION layout must keep working as a fallback.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { detectGsdInstallation, createDiscoveryService } from './discovery-service.js';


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

describe('gsd-core 1.24 install detection (b01-gsd-core-1)', () => {
  let root: string;
  let globalBase: string;
  let localBase: string;

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'ea2612-gsd-detect-'));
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

  it('detects a 1.24 global install that has gsd-core/VERSION and gsd-core/workflows/update.md', async () => {
    await writeGsdCoreInstall(globalBase);

    const found = await detectGsdInstallation({ globalBase, localBase });
    expect(found).not.toBeNull();
    expect(found!.location).toBe('global');
    expect(found!.basePath).toBe(globalBase);
  });

  it('reads the version of a 1.24 install from gsd-core/VERSION', async () => {
    await writeGsdCoreInstall(globalBase, { version: '1.24.0' });

    const service = await createDiscoveryService({ globalBase, localBase });
    expect(service).not.toBeNull();
    const result = await service!.discover();
    expect(result.version).toBe('1.24.0');
    expect(result.basePath).toBe(globalBase);
  });

  it('detects an install known only by gsd-file-manifest.json and takes its version from the manifest', async () => {
    await writeFile(
      join(globalBase, 'gsd-file-manifest.json'),
      JSON.stringify({ manifestVersion: 2, version: '1.24.0', runtime: 'claude', scope: 'global', files: {} }, null, 2),
    );

    const found = await detectGsdInstallation({ globalBase, localBase });
    expect(found).not.toBeNull();
    expect(found!.basePath).toBe(globalBase);

    const service = await createDiscoveryService({ globalBase, localBase });
    const result = await service!.discover();
    expect(result.version).toBe('1.24.0');
  });

  it('honours CLAUDE_CONFIG_DIR as the global config dir when no globalBase override is given', async () => {
    const configDir = join(root, 'custom-config');
    const emptyHome = join(root, 'empty-home');
    await mkdir(configDir, { recursive: true });
    await mkdir(emptyHome, { recursive: true });
    await writeGsdCoreInstall(configDir);
    vi.stubEnv('HOME', emptyHome);
    vi.stubEnv('USERPROFILE', emptyHome);
    vi.stubEnv('CLAUDE_CONFIG_DIR', configDir);

    const found = await detectGsdInstallation({ localBase });
    expect(found).not.toBeNull();
    expect(found!.location).toBe('global');
    expect(found!.basePath).toBe(configDir);
  });

  it('still detects a legacy install (get-shit-done/VERSION) and reads its version', async () => {
    await mkdir(join(globalBase, 'get-shit-done'), { recursive: true });
    await writeFile(join(globalBase, 'get-shit-done', 'VERSION'), '1.12.1\n');

    const found = await detectGsdInstallation({ globalBase, localBase });
    expect(found).not.toBeNull();
    expect(found!.basePath).toBe(globalBase);
    const result = await (await createDiscoveryService({ globalBase, localBase }))!.discover();
    expect(result.version).toBe('1.12.1');
  });
});
