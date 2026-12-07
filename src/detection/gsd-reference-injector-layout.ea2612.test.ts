/**
 * Finding a06-integration-3: GSD install detection in the reference injector
 * probes .claude/commands/gsd/, which gsd-core 1.24 removes, and the injected
 * references use the deprecated /gsd:<name> colon form, including a command
 * (research-phase) that 1.24 does not ship.
 * 
 * Spec (gsd-core 1.24 installer and changelog): a local install writes flat
 * .claude/commands/gsd-<cmd>.md and removes the legacy commands/gsd/ directory;
 * commands are also installed as skills/gsd-<cmd>/SKILL.md; Claude Code
 * registers them as /gsd-<cmd>, and /gsd:<name> is the deprecated colon form.
 * The command list below is the set of command stems 1.24 ships.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import {
  GSD_COMMAND_MAP,
  injectGsdReferences,
  checkGsdInstalled,
} from './gsd-reference-injector.js';

/** Command stems shipped by gsd-core 1.24.0 (commands/gsd/<stem>.md in the package). */
const SHIPPED_1_24 = new Set([
  'add-tests',
  'ai-integration-phase',
  'audit-fix',
  'audit-milestone',
  'audit-uat',
  'autonomous',
  'capture',
  'cleanup',
  'code-review',
  'complete-milestone',
  'config',
  'debug',
  'discuss-phase',
  'docs-update',
  'eval-review',
  'execute-phase',
  'explore',
  'extract-learnings',
  'fast',
  'forensics',
  'graphify',
  'health',
  'help',
  'import',
  'inbox',
  'ingest-docs',
  'manager',
  'map-codebase',
  'mempalace-capture',
  'mempalace-recall',
  'milestone-summary',
  'mvp-phase',
  'new-milestone',
  'new-project',
  'next',
  'ns-context',
  'ns-ideate',
  'ns-manage',
  'ns-project',
  'ns-review',
  'ns-workflow',
  'onboard',
  'pause-work',
  'phase',
  'plan-phase',
  'plan-review-convergence',
  'pr-branch',
  'profile-user',
  'progress',
  'quick-batch',
  'quick',
  'resume-work',
  'review-backlog',
  'review',
  'secure-phase',
  'settings',
  'ship',
  'sketch',
  'spec-phase',
  'spike',
  'stats',
  'surface',
  'thread',
  'ui-phase',
  'ui-review',
  'ultraplan-phase',
  'undo',
  'update',
  'validate-phase',
  'verify-work',
  'workspace',
  'workstreams',
]);

describe('checkGsdInstalled recognises gsd-core 1.24 layouts (a06-integration-3)', () => {
  let root: string;

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'ea2612-gsd-inject-'));
  });

  afterEach(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it('is true for a 1.24 local install with flat .claude/commands/gsd-<cmd>.md', async () => {
    await mkdir(join(root, '.claude', 'commands'), { recursive: true });
    await writeFile(join(root, '.claude', 'commands', 'gsd-plan-phase.md'), '---\nname: gsd-plan-phase\ndescription: x\n---\n');
    expect(await checkGsdInstalled(root)).toBe(true);
  });

  it('is true when GSD commands are installed as .claude/skills/gsd-<cmd>/SKILL.md', async () => {
    await mkdir(join(root, '.claude', 'skills', 'gsd-plan-phase'), { recursive: true });
    await writeFile(join(root, '.claude', 'skills', 'gsd-plan-phase', 'SKILL.md'), '---\nname: gsd-plan-phase\ndescription: x\n---\n');
    expect(await checkGsdInstalled(root)).toBe(true);
  });

  it('is still true for the legacy .claude/commands/gsd/ directory', async () => {
    await mkdir(join(root, '.claude', 'commands', 'gsd'), { recursive: true });
    await writeFile(join(root, '.claude', 'commands', 'gsd', 'plan-phase.md'), '---\nname: gsd:plan-phase\ndescription: x\n---\n');
    expect(await checkGsdInstalled(root)).toBe(true);
  });

  it('is false when only non-gsd commands and skills exist', async () => {
    await mkdir(join(root, '.claude', 'commands'), { recursive: true });
    await writeFile(join(root, '.claude', 'commands', 'my-command.md'), '---\nname: my-command\ndescription: x\n---\n');
    await mkdir(join(root, '.claude', 'skills', 'my-skill'), { recursive: true });
    await writeFile(join(root, '.claude', 'skills', 'my-skill', 'SKILL.md'), '---\nname: my-skill\ndescription: x\n---\n');
    expect(await checkGsdInstalled(root)).toBe(false);
  });
});

describe('injected GSD references use the registered /gsd-<name> form (a06-integration-3)', () => {
  it('every map entry uses /gsd-<name>, never the deprecated /gsd:<name>', () => {
    for (const entries of Object.values(GSD_COMMAND_MAP)) {
      for (const entry of entries) {
        expect(entry.command).toMatch(/^\/gsd-[a-z0-9-]+$/);
      }
    }
  });

  it('every map entry names a command that gsd-core 1.24 ships', () => {
    for (const entries of Object.values(GSD_COMMAND_MAP)) {
      for (const entry of entries) {
        const stem = entry.command.replace(/^\/gsd[:-]/, '');
        expect(SHIPPED_1_24.has(stem), `${entry.command} is not a 1.24 command`).toBe(true);
      }
    }
  });

  it('the injected section contains /gsd-plan-phase and no /gsd: reference', () => {
    const out = injectGsdReferences('Plan the work, then debug and verify it.', 'planning helper', true);
    expect(out).toContain('/gsd-plan-phase');
    expect(out).not.toContain('/gsd:');
  });
});
