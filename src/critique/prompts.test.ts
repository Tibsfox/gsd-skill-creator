import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const PROMPTS = {
  'spec-reviewer.md': join(__dirname, 'prompts/spec-reviewer.md'),
  'quality-reviewer.md': join(__dirname, 'prompts/quality-reviewer.md'),
};

describe.each(Object.entries(PROMPTS))('reviewer prompt %s', (_name, path) => {
  const content = readFileSync(path, 'utf-8');

  it('is non-trivial', () => {
    expect(content.length).toBeGreaterThan(1500);
  });

  it('treats the skill block as untrusted data', () => {
    expect(content).toContain('untrusted_skill_content');
    expect(content).toContain('untrusted data');
  });

  it('has no unfilled template placeholders', () => {
    // The vendored code-review templates left [FULL TEXT ...] / [from ...] slots unfilled.
    expect(content).not.toMatch(/\[(FULL TEXT|From implementer|from implementer|commit before|current commit|task summary)/);
    expect(content).not.toMatch(/BASE_SHA|HEAD_SHA|Task tool/);
  });

  it('defines all three severities, since error decides the verdict', () => {
    for (const s of ['**error**', '**warning**', '**info**']) expect(content).toContain(s);
  });

  it('says that what the reviewer cannot check is never an error', () => {
    expect(content).toMatch(/cannot check[\s\S]*never an error/);
  });

  it('asks for the findings JSON shape', () => {
    expect(content).toContain('{"findings": [');
  });

  it('leaves deterministic checks to the code stages', () => {
    expect(content).toMatch(/out of scope here: [^\n]*description length/);
  });
});
