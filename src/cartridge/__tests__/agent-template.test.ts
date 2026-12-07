/**
 * The cartridge agent template must scaffold an agent file that the repo's
 * own agent validator accepts (a04-cartridge-chipset-11): the validator wants
 * `tools` as a comma-separated string, not a YAML list.
 */

import { describe, it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import matter from 'gray-matter';
import { validateAgentFrontmatter } from '../../validation/agent-validation.js';

describe('cartridge agent.md.tmpl', () => {
  it('has frontmatter the agent validator accepts', async () => {
    const raw = await readFile(join(__dirname, '..', 'templates', 'agent.md.tmpl'), 'utf-8');
    const filled = raw.replaceAll('{{name}}', 'demo-cartridge');
    const { data } = matter(filled);
    const result = validateAgentFrontmatter(data);
    expect(result.errors ?? []).toEqual([]);
    expect(result.valid).toBe(true);
  });
});
