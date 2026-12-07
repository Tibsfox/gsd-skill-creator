import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scoreActivationCommand } from './score-activation.js';

describe('scoreActivationCommand with an invalid SC_LLM_BACKEND', () => {
  let skillsDir: string;
  let root: string;
  let logs: string[];

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'score-activation-'));
    skillsDir = join(root, 'skills');
    await mkdir(join(skillsDir, 'demo-skill'), { recursive: true });
    await writeFile(
      join(skillsDir, 'demo-skill', 'SKILL.md'),
      '---\nname: demo-skill\ndescription: Use when formatting TypeScript files with prettier before a commit.\n---\n\n# Demo\n',
    );
    logs = [];
    vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
      logs.push(args.map(String).join(' '));
    });
    vi.stubEnv('SC_LLM_BACKEND', 'cli');
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    await rm(root, { recursive: true, force: true });
  });

  it('scores the skill without --llm (the variable is only read for LLM analysis)', async () => {
    const code = await scoreActivationCommand('demo-skill', { skillsDir, json: true });
    expect(code).toBe(0);
    expect(logs.join('\n')).not.toMatch(/Could not read skill/);
  });

  it('with --llm reports the bad SC_LLM_BACKEND value, not a skill read failure', async () => {
    const code = await scoreActivationCommand('demo-skill', { skillsDir, json: true, llm: true });
    expect(code).toBe(1);
    const out = logs.join('\n');
    expect(out).toMatch(/SC_LLM_BACKEND/);
    expect(out).not.toMatch(/Could not read skill/);
  });
});
