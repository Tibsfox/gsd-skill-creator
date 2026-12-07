/**
 * Finding a01-cli-6: GSD install detection and its CLI messages still name the
 * legacy get-shit-done/ and commands/gsd/ layout.
 * 
 * Spec (gsd-core 1.24 installer and changelog): an install writes
 * <configDir>/gsd-core/VERSION; commands register as /gsd-<name>, and
 * /gsd:<name> is the deprecated colon form. So `orchestrator discover
 * --gsd-base <dir>` on a 1.24 install must succeed, and the help text must point
 * at gsd-core and use the /gsd-<name> form.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { orchestratorCommand } from './orchestrator.js';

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

describe('orchestrator CLI on a gsd-core 1.24 install (a01-cli-6)', () => {
  let root: string;
  let logSpy: ReturnType<typeof vi.spyOn>;

  const output = (): string => logSpy.mock.calls.map((c: unknown[]) => c.map(String).join(' ')).join('\n');

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'ea2612-gsd-cli-'));
    const emptyHome = join(root, 'empty-home');
    const emptyConfig = join(root, 'empty-config');
    await mkdir(emptyHome, { recursive: true });
    await mkdir(emptyConfig, { recursive: true });
    vi.stubEnv('HOME', emptyHome);
    vi.stubEnv('USERPROFILE', emptyHome);
    vi.stubEnv('CLAUDE_CONFIG_DIR', emptyConfig);
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(async () => {
    logSpy.mockRestore();
    vi.unstubAllEnvs();
    await rm(root, { recursive: true, force: true });
  });

  it('discover --gsd-base=<1.24 install> exits 0 and reports the install', async () => {
    const base = join(root, 'install');
    await writeGsdCoreInstall(base, { version: '1.24.0', scope: 'global' });
    await mkdir(join(base, 'skills', 'gsd-plan-phase'), { recursive: true });
    await writeFile(join(base, 'skills', 'gsd-plan-phase', 'SKILL.md'), SKILL_PLAN_PHASE);

    const code = await orchestratorCommand(['discover', `--gsd-base=${base}`]);
    expect(code).toBe(0);
    const parsed = JSON.parse(output());
    expect(parsed.version).toBe('1.24.0');
    expect(parsed.basePath).toBe(base);
    expect(parsed.commands.length).toBe(1);
  });

  it('the not-detected help for discover points at the gsd-core install', async () => {
    const empty = join(root, 'nothing');
    await mkdir(empty, { recursive: true });

    const code = await orchestratorCommand(['discover', `--gsd-base=${empty}`]);
    expect(code).toBe(1);
    const parsed = JSON.parse(output());
    expect(parsed.error).toBe('GSD installation not detected');
    expect(parsed.help).toContain('gsd-core');
  });

  it('the not-detected help for classify points at the gsd-core install', async () => {
    const empty = join(root, 'nothing');
    await mkdir(empty, { recursive: true });

    const code = await orchestratorCommand(['classify', `--gsd-base=${empty}`, 'plan the next phase']);
    expect(code).toBe(1);
    const parsed = JSON.parse(output());
    expect(parsed.help).toContain('gsd-core');
  });

  it('the classify usage example does not use the deprecated /gsd: colon form', async () => {
    const code = await orchestratorCommand(['classify']);
    expect(code).toBe(1);
    const parsed = JSON.parse(output());
    expect(parsed.error).toBe('No input text provided');
    expect(parsed.help).not.toContain('/gsd:');
  });
});
