// === ea2612 c01-skills-format-5: every shipped triggering fixture meets the contract ===
//
// Spec: src/validation/triggering-validation.ts REQUIRED_SECTIONS and
// MIN_RATIONALIZATION_ROWS define the triggering.test.md contract that the
// publish gate, test-triggering and the critique triggering-structure stage
// all enforce. Every fixture shipped under project-claude/skills/ must pass it,
// otherwise the documented forge loop rejects the skill as committed.

import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { validateTriggeringTestExists } from '../../src/validation/triggering-validation.js';

const SKILLS_DIR = join(process.cwd(), 'project-claude', 'skills');

const skillDirs = readdirSync(SKILLS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .filter((name) => existsSync(join(SKILLS_DIR, name, 'triggering.test.md')))
  .sort();

// The five fixtures named by the finding; pinned so the sweep cannot go vacuous.
const NAMED = [
  'goal-ambiguity-gate',
  'memory-hubness-gate',
  'memory-use-warrant',
  'semantic-merge-adjudicator',
  'skill-coverage-gate',
];

describe('project-claude triggering.test.md fixtures', () => {
  it('includes the five fixtures named by the finding', () => {
    for (const name of NAMED) expect(skillDirs).toContain(name);
  });

  it.each(skillDirs)('%s/triggering.test.md passes validateTriggeringTestExists', async (name) => {
    const r = await validateTriggeringTestExists(join(SKILLS_DIR, name));
    expect(r.errors).toEqual([]);
    expect(r.valid).toBe(true);
  });
});
