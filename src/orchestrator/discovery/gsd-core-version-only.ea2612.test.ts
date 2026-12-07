/**
 * Finding k01a-july-backlog-1: GSD install detection probes only the
 * pre-rename get-shit-done/VERSION.
 * 
 * Spec (gsd-core 1.24 installer): "Absent VERSION = fresh install; present
 * VERSION = upgrade/re-install", where VERSION is <configDir>/gsd-core/VERSION.
 * A config dir that holds gsd-core/VERSION is therefore an installation, in
 * either scope. (Upstream only trusts the version string when
 * gsd-core/workflows/update.md is also present; this test asserts presence,
 * not the version.)
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { detectGsdInstallation } from './discovery-service.js';

describe('gsd-core/VERSION marks an installation (k01a-july-backlog-1)', () => {
  let root: string;
  let emptyBase: string;

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'ea2612-gsd-version-'));
    emptyBase = join(root, 'empty', '.claude');
    await mkdir(emptyBase, { recursive: true });
    vi.stubEnv('CLAUDE_CONFIG_DIR', '');
    delete process.env.CLAUDE_CONFIG_DIR;
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    await rm(root, { recursive: true, force: true });
  });

  it('a global base holding only gsd-core/VERSION is detected', async () => {
    const globalBase = join(root, 'home', '.claude');
    await mkdir(join(globalBase, 'gsd-core'), { recursive: true });
    await writeFile(join(globalBase, 'gsd-core', 'VERSION'), '1.24.0');

    const found = await detectGsdInstallation({ globalBase, localBase: emptyBase });
    expect(found).not.toBeNull();
    expect(found!.basePath).toBe(globalBase);
    expect(found!.location).toBe('global');
  });

  it('a project base holding only gsd-core/VERSION is detected as local', async () => {
    const localBase = join(root, 'project', '.claude');
    await mkdir(join(localBase, 'gsd-core'), { recursive: true });
    await writeFile(join(localBase, 'gsd-core', 'VERSION'), '1.24.0');

    const found = await detectGsdInstallation({ globalBase: emptyBase, localBase });
    expect(found).not.toBeNull();
    expect(found!.basePath).toBe(localBase);
    expect(found!.location).toBe('local');
  });
});
