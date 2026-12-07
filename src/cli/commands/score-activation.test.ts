import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scoreActivationCommand } from './score-activation.js';
import { LLMActivationAnalyzer } from '../../activation/index.js';
import { ProcessContextDenied } from '../../security/process-context.js';
import { EgressContextDenied } from '../../security/egress-context.js';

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

// A ProcessContext/EgressContext denial is a policy decision (the analyzer
// rethrows it on purpose); the command must report it as a denial with a
// non-zero exit, not as a failure to read the skill.
describe('scoreActivationCommand --llm under a denying chokepoint', () => {
  let skillsDir: string;
  let root: string;
  let logs: string[];

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'score-activation-deny-'));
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
    vi.stubEnv('SC_LLM_BACKEND', 'claude-cli');
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    await rm(root, { recursive: true, force: true });
  });

  it('reports a ProcessContextDenied as a denial and exits non-zero', async () => {
    vi.spyOn(LLMActivationAnalyzer.prototype, 'analyze').mockRejectedValue(
      new ProcessContextDenied('activation/llm-activation-analyzer', 'spawn', 'claude', []),
    );
    const code = await scoreActivationCommand('demo-skill', { skillsDir, json: true, llm: true });
    expect(code).not.toBe(0);
    const out = logs.join('\n');
    expect(out).toMatch(/ProcessContext denied/);
    expect(out).not.toMatch(/Could not read skill/);
  });

  it('reports an EgressContextDenied as a denial and exits non-zero', async () => {
    vi.spyOn(LLMActivationAnalyzer.prototype, 'analyze').mockRejectedValue(
      new EgressContextDenied('activation/llm-activation-analyzer', 'fetch', 'https://api.anthropic.com/'),
    );
    const code = await scoreActivationCommand('demo-skill', { skillsDir, json: true, llm: true });
    expect(code).not.toBe(0);
    const out = logs.join('\n');
    expect(out).toMatch(/EgressContext denied/);
    expect(out).not.toMatch(/Could not read skill/);
  });
});
