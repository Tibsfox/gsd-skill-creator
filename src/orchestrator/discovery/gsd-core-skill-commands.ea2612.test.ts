/**
 * Finding k01a-july-backlog-2: command discovery reads only the legacy
 * commands/gsd/ layout.
 * 
 * Spec (gsd-core 1.24 installer): a global install converts each command to
 * skills/gsd-<cmd>/SKILL.md, so skills/gsd-phase/SKILL.md is the phase command
 * (registered as /gsd-phase; gsd:phase in the legacy colon form). Skills
 * without the gsd- prefix are not GSD commands. Names are compared with the
 * separator normalised.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { GsdDiscoveryService } from './discovery-service.js';

const SKILL_PHASE = [
  '---',
  'name: gsd-phase',
  'description: "CRUD for phases in ROADMAP.md"',
  'argument-hint: "[add|insert|remove|edit] [args]"',
  'allowed-tools:',
  '  - Read',
  '  - Write',
  '---',
  '',
  '<arguments>$ARGUMENTS</arguments>',
].join('\n');

const OTHER_SKILL = [
  '---',
  'name: other-skill',
  'description: A skill that does not belong to GSD',
  '---',
  '',
  'Body.',
].join('\n');

describe('skills/gsd-*/SKILL.md are discovered as commands (k01a-july-backlog-2)', () => {
  let base: string;

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'ea2612-gsd-skillcmd-'));
    await mkdir(join(base, 'gsd-core', 'workflows'), { recursive: true });
    await writeFile(join(base, 'gsd-core', 'VERSION'), '1.24.0');
    await writeFile(join(base, 'gsd-core', 'workflows', 'update.md'), '# update\n');
    await mkdir(join(base, 'skills', 'gsd-phase'), { recursive: true });
    await writeFile(join(base, 'skills', 'gsd-phase', 'SKILL.md'), SKILL_PHASE);
    await mkdir(join(base, 'skills', 'other-skill'), { recursive: true });
    await writeFile(join(base, 'skills', 'other-skill', 'SKILL.md'), OTHER_SKILL);
  });

  afterEach(async () => {
    await rm(base, { recursive: true, force: true });
  });

  it('yields exactly the gsd phase command', async () => {
    const result = await new GsdDiscoveryService(base, 'global').discover();
    expect(result.commands).toHaveLength(1);
    expect(result.commands[0].name.replace(/^gsd[:-]/, 'gsd:')).toBe('gsd:phase');
    expect(result.commands[0].filePath).toBe(join(base, 'skills', 'gsd-phase', 'SKILL.md'));
  });
});
