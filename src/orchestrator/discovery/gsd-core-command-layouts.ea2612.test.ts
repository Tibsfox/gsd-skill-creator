/**
 * Finding b01-gsd-core-2: discovery enumerates commands only from
 * commands/gsd/*.md; a gsd-core 1.24 install has no such directory.
 * 
 * Spec (gsd-core 1.24 installer): a global install writes skills/gsd-<cmd>/SKILL.md;
 * a local install writes flat commands/gsd-<cmd>.md (the legacy commands/gsd/
 * directory is removed) and keeps command bodies under gsd-core/commands/gsd/
 * as workflow delegation targets, which are not registered commands. Only
 * gsd- prefixed entries belong to GSD. Legacy commands/gsd/*.md stays a fallback.
 * Names are compared with the separator normalised, so both the hyphen form
 * and the legacy colon form are accepted.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { GsdDiscoveryService } from './discovery-service.js';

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

const SKILL_EXECUTE_PHASE = [
  '---',
  'name: gsd-execute-phase',
  'description: "Execute all plans in a phase with wave-based parallelization"',
  'argument-hint: "[phase]"',
  '---',
  '',
  '<arguments>$ARGUMENTS</arguments>',
].join('\n');

const USER_SKILL = [
  '---',
  'name: my-own-skill',
  'description: A user skill that is not part of GSD',
  '---',
  '',
  'Body.',
].join('\n');

const norm = (name: string): string => name.replace(/^gsd[:-]/, 'gsd-');

describe('command discovery across gsd-core layouts (b01-gsd-core-2)', () => {
  let root: string;

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'ea2612-gsd-cmds-'));
  });

  afterEach(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it('enumerates skills/gsd-*/SKILL.md in a 1.24 global install and ignores non-gsd skills', async () => {
    const base = join(root, 'global');
    await writeGsdCoreInstall(base, { scope: 'global' });
    for (const [dir, body] of [
      ['gsd-plan-phase', SKILL_PLAN_PHASE],
      ['gsd-execute-phase', SKILL_EXECUTE_PHASE],
      ['my-own-skill', USER_SKILL],
    ] as const) {
      await mkdir(join(base, 'skills', dir), { recursive: true });
      await writeFile(join(base, 'skills', dir, 'SKILL.md'), body);
    }

    const result = await new GsdDiscoveryService(base, 'global').discover();
    const names = result.commands.map((c) => norm(c.name)).sort();
    expect(names).toEqual(['gsd-execute-phase', 'gsd-plan-phase']);
  });

  it('enumerates flat commands/gsd-*.md in a 1.24 local install, once each, ignoring gsd-core/commands/gsd bodies', async () => {
    const base = join(root, 'local');
    await writeGsdCoreInstall(base, { scope: 'local' });
    await mkdir(join(base, 'commands'), { recursive: true });
    await writeFile(join(base, 'commands', 'gsd-plan-phase.md'), SKILL_PLAN_PHASE);
    await writeFile(join(base, 'commands', 'my-command.md'), USER_SKILL);
    // Command bodies the local installer keeps as delegation targets.
    await mkdir(join(base, 'gsd-core', 'commands', 'gsd'), { recursive: true });
    await writeFile(
      join(base, 'gsd-core', 'commands', 'gsd', 'plan-phase.md'),
      SKILL_PLAN_PHASE.replace('name: gsd-plan-phase', 'name: gsd:plan-phase'),
    );

    const result = await new GsdDiscoveryService(base, 'local').discover();
    const names = result.commands.map((c) => norm(c.name));
    expect(names).toEqual(['gsd-plan-phase']);
  });

  it('still enumerates the legacy commands/gsd/*.md layout', async () => {
    const base = join(root, 'legacy');
    await mkdir(join(base, 'get-shit-done'), { recursive: true });
    await writeFile(join(base, 'get-shit-done', 'VERSION'), '1.12.1');
    await mkdir(join(base, 'commands', 'gsd'), { recursive: true });
    await writeFile(
      join(base, 'commands', 'gsd', 'plan-phase.md'),
      SKILL_PLAN_PHASE.replace('name: gsd-plan-phase', 'name: gsd:plan-phase'),
    );

    const result = await new GsdDiscoveryService(base, 'global').discover();
    expect(result.commands.map((c) => norm(c.name))).toEqual(['gsd-plan-phase']);
  });
});
