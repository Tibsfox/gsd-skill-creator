/**
 * test-triggering.test.ts — unit tests for the test-triggering CLI command.
 *
 * Uses _store and _client DI injection to avoid filesystem and API calls.
 * Tests cover all 12 cases from RESEARCH.md §8.3.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { testTriggeringCommand, extractSection, extractExpectedSkill, normalizeRouterAnswer } from './test-triggering.js';
import type { SubagentClient } from '../../critique/types.js';
import type { CritiqueFinding } from '../../critique/types.js';

// A structurally valid triggering.test.md with all 4 required sections + 3 data rows
const validTriggering = [
  '## Naive Prompt',
  'What should I do?',
  '',
  '## Expected Baseline Failure',
  'Agent guesses.',
  '',
  '## Expected Skill Activation',
  'foo-skill activates.',
  '',
  '## Rationalization Table',
  '| Rationalization | Counter |',
  '|---|---|',
  '| a | b |',
  '| c | d |',
  '| e | f |',
].join('\n');

function makeClient(rawResponse: string): SubagentClient {
  return {
    review: vi.fn(async (_prompt: string, _content: string): Promise<{ findings: CritiqueFinding[]; rawResponse?: string }> => ({
      findings: [],
      rawResponse,
    })),
  };
}

describe('testTriggeringCommand', () => {
  let tmp: string;
  let skillsDir: string;
  let originalCwd: string;

  beforeEach(async () => {
    originalCwd = process.cwd();
    tmp = await mkdtemp(join(tmpdir(), 'tt-'));
    skillsDir = join(tmp, 'skills');
    await mkdir(join(skillsDir, 'foo-skill'), { recursive: true });
    await writeFile(join(skillsDir, 'foo-skill', 'SKILL.md'), '---\nname: foo-skill\ndescription: Use when foo.\n---\nbody');
    // A second installed skill, so the router has a real choice to make.
    await mkdir(join(skillsDir, 'bar-skill'), { recursive: true });
    await writeFile(join(skillsDir, 'bar-skill', 'SKILL.md'), '---\nname: bar-skill\ndescription: Use when bar.\n---\nbody');
    // Set cwd to tmp so .local/triggering-logs lands inside the temp dir
    process.chdir(tmp);
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    await rm(tmp, { recursive: true, force: true });
  });

  it('returns 1 and shows help when skillName is undefined', async () => {
    const code = await testTriggeringCommand(undefined, { skillsDir });
    expect(code).toBe(1);
  });

  it('returns 1 when skill does not exist', async () => {
    const code = await testTriggeringCommand('nonexistent', {
      skillsDir,
      _store: { exists: async () => false },
    });
    expect(code).toBe(1);
  });

  it('returns 1 when triggering.test.md is missing', async () => {
    const code = await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
    });
    expect(code).toBe(1);
  });

  it('returns 1 when triggering.test.md has structural errors', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), '## Naive Prompt\nText only');
    const code = await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
    });
    expect(code).toBe(1);
  });

  it('returns 0 when the router answers the expected skill name', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const code = await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
      _client: makeClient('`foo-skill`.'),
    });
    expect(code).toBe(0);
  });

  it('returns 1 when the answer only mentions the skill inside a sentence', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const code = await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
      _client: makeClient('Either bar-skill or foo-skill would do.'),
    });
    expect(code).toBe(1);
  });

  it('returns 1 when the router answers none', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const code = await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
      _client: makeClient('none'),
    });
    expect(code).toBe(1);
  });

  it('sends the naive prompt and the catalog of installed skills to the router', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const client = makeClient('foo-skill');
    await testTriggeringCommand('foo-skill', { skillsDir, _store: { exists: async () => true }, _client: client });
    const [prompt, content] = (client.review as ReturnType<typeof vi.fn>).mock.calls[0] as [string, string];
    expect(prompt).toMatch(/or with none if no listed skill applies/);
    expect(content).toContain('- bar-skill: Use when bar.');
    expect(content).toContain('- foo-skill: Use when foo.');
    expect(content).toContain('## User message\nWhat should I do?');
  });

  it('fails closed with fewer than two installed skills, without calling the router', async () => {
    await rm(join(skillsDir, 'bar-skill'), { recursive: true, force: true });
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const client = makeClient('foo-skill');
    const code = await testTriggeringCommand('foo-skill', { skillsDir, _store: { exists: async () => true }, _client: client });
    expect(code).toBe(1);
    expect(client.review).not.toHaveBeenCalled();
  });

  it('fails closed on an empty naive prompt', async () => {
    await writeFile(
      join(skillsDir, 'foo-skill', 'triggering.test.md'),
      validTriggering.replace('What should I do?', ''),
    );
    const client = makeClient('foo-skill');
    const code = await testTriggeringCommand('foo-skill', { skillsDir, _store: { exists: async () => true }, _client: client });
    expect(code).toBe(1);
    expect(client.review).not.toHaveBeenCalled();
  });

  it('records the reason when the router call fails', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const client: SubagentClient = {
      review: vi.fn(async () => ({ findings: [{ stage: 'reviewer', severity: 'error' as const, message: 'Reviewer call timed out' }] })),
    };
    const code = await testTriggeringCommand('foo-skill', { skillsDir, _store: { exists: async () => true }, _client: client });
    expect(code).toBe(1);
    const status = JSON.parse(await readFile(join(skillsDir, 'foo-skill', '.triggering-status.json'), 'utf8')) as Record<string, unknown>;
    expect(status.actualResponse).toBe('Reviewer call timed out');
  });

  it('re-runs when SKILL.md changes after a cached pass', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const client = makeClient('foo-skill');
    await testTriggeringCommand('foo-skill', { skillsDir, _store: { exists: async () => true }, _client: client });
    await writeFile(join(skillsDir, 'foo-skill', 'SKILL.md'), '---\nname: foo-skill\ndescription: Use when foo, revised.\n---\nbody');
    await testTriggeringCommand('foo-skill', { skillsDir, _store: { exists: async () => true }, _client: client });
    expect((client.review as ReturnType<typeof vi.fn>).mock.calls.length).toBe(2);
  });

  it('re-runs when another installed skill changes after a cached pass', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const client = makeClient('foo-skill');
    await testTriggeringCommand('foo-skill', { skillsDir, _store: { exists: async () => true }, _client: client });
    await writeFile(join(skillsDir, 'bar-skill', 'SKILL.md'), '---\nname: bar-skill\ndescription: Use when foo or bar.\n---\nbody');
    await testTriggeringCommand('foo-skill', { skillsDir, _store: { exists: async () => true }, _client: client });
    expect((client.review as ReturnType<typeof vi.fn>).mock.calls.length).toBe(2);
  });

  it('returns 1 when scripted response does not contain expected skill name', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const code = await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
      _client: makeClient('bar-skill'),
    });
    expect(code).toBe(1);
  });

  it('writes .triggering-status.json on pass with all required fields', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
      _client: makeClient('foo-skill'),
    });
    const raw = await readFile(join(skillsDir, 'foo-skill', '.triggering-status.json'), 'utf8');
    const status = JSON.parse(raw) as Record<string, unknown>;
    expect(status.status).toBe('passed');
    expect(status.triggeringTestHash).toBeDefined();
    expect(typeof status.triggeringTestHash).toBe('string');
    expect(status.passed).toBe(true);
  });

  it('writes .triggering-status.json on fail with status=failed', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
      _client: makeClient('something else entirely'),
    });
    const raw = await readFile(join(skillsDir, 'foo-skill', '.triggering-status.json'), 'utf8');
    const status = JSON.parse(raw) as Record<string, unknown>;
    expect(status.status).toBe('failed');
    expect(status.passed).toBe(false);
  });

  it('writes log entry to .local/triggering-logs/', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
      _client: makeClient('foo-skill'),
    });
    const { readdir } = await import('node:fs/promises');
    const entries = await readdir(join(tmp, '.local', 'triggering-logs'));
    expect(entries.some((e) => e.startsWith('foo-skill-'))).toBe(true);
  });

  it('uses cache on second run with same triggering hash (no client call on second run)', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const client = makeClient('foo-skill');
    // First run — calls the client
    await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
      _client: client,
    });
    // Second run with same file — should hit cache
    await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
      _client: client,
    });
    // review() should only have been called once (second run was cached)
    expect((client.review as ReturnType<typeof vi.fn>).mock.calls.length).toBe(1);
  });

  it('bypasses cache when triggering content changes (different hash)', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const client = makeClient('foo-skill');
    await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
      _client: client,
    });
    // Change the file — different hash → cache miss
    await writeFile(
      join(skillsDir, 'foo-skill', 'triggering.test.md'),
      validTriggering + '\n\n## Notes\nAdded after first run.',
    );
    await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
      _client: client,
    });
    // review() should have been called twice
    expect((client.review as ReturnType<typeof vi.fn>).mock.calls.length).toBe(2);
  });

  // A mock run asks no router, so it is not evidence that the skill triggers:
  // it may report a dry-run pass, but it must leave nothing a later run or the
  // publish gate would read as a pass.
  it('records no status on a --mock run, so the next real run still asks the router', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const code = await testTriggeringCommand('foo-skill', { skillsDir, mock: true });
    expect(code).toBe(0);
    await expect(readFile(join(skillsDir, 'foo-skill', '.triggering-status.json'), 'utf8')).rejects.toThrow();

    const client = makeClient('bar-skill');
    const second = await testTriggeringCommand('foo-skill', { skillsDir, _client: client });
    expect((client.review as ReturnType<typeof vi.fn>).mock.calls.length).toBe(1);
    expect(second).toBe(1);
  });

  it('leaves a recorded real failure untouched on a later --mock run', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    await testTriggeringCommand('foo-skill', { skillsDir, _client: makeClient('bar-skill') });
    const before = await readFile(join(skillsDir, 'foo-skill', '.triggering-status.json'), 'utf8');
    expect((JSON.parse(before) as Record<string, unknown>).status).toBe('failed');
    // The dry run reports its scripted pass and must not turn the record into one.
    expect(await testTriggeringCommand('foo-skill', { skillsDir, mock: true })).toBe(0);
    expect(await readFile(join(skillsDir, 'foo-skill', '.triggering-status.json'), 'utf8')).toBe(before);
  });

  it('fails closed when the skill under test is not in the catalog, without calling the router', async () => {
    // The catalog lists a skill by its frontmatter name. A directory whose
    // frontmatter says another name is therefore not a choice the router has.
    await writeFile(join(skillsDir, 'foo-skill', 'SKILL.md'), '---\nname: other-name\ndescription: Use when foo.\n---\nbody');
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const client = makeClient('foo-skill');
    const code = await testTriggeringCommand('foo-skill', { skillsDir, _client: client });
    expect(code).toBe(1);
    expect(client.review).not.toHaveBeenCalled();
  });

  it('records override reason to overrides.log when --override-triggering is set', async () => {
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    const code = await testTriggeringCommand('foo-skill', {
      skillsDir,
      _store: { exists: async () => true },
      overrideTriggering: 'tests in CI override',
    });
    expect(code).toBe(0);
    const logPath = join(tmp, '.local', 'triggering-logs', 'overrides.log');
    const log = await readFile(logPath, 'utf8');
    expect(log).toContain('foo-skill');
    expect(log).toContain('tests in CI override');
  });
});

describe('extractSection', () => {
  const doc = ['intro', '## Naive Prompt', 'line one', 'line two', '', '### sub', 'kept', '## Next', 'other', '## Last', 'tail'].join('\n');

  it('returns the lines up to the next level-2 heading', () => {
    expect(extractSection(doc, 'Naive Prompt')).toBe('line one\nline two\n\n### sub\nkept');
  });

  it('returns the last section up to the end of the file', () => {
    expect(extractSection(doc, 'Last')).toBe('tail');
  });

  it('returns an empty string for a missing section', () => {
    expect(extractSection(doc, 'Absent')).toBe('');
  });

  it('handles CRLF line endings', () => {
    expect(extractSection('## A\r\nx\r\n## B\r\ny', 'A')).toBe('x');
  });

  it('does not end a section at a level-2 heading inside a fenced code block', () => {
    const fenced = ['## Naive Prompt', 'Write this file:', '```markdown', '## Heading', 'body', '```', 'then stop', '## Next', 'other'].join('\n');
    expect(extractSection(fenced, 'Naive Prompt')).toBe('Write this file:\n```markdown\n## Heading\nbody\n```\nthen stop');
  });

  it('does not match a heading inside a fence as the section start', () => {
    const fenced = ['~~~', '## Naive Prompt', 'not this', '~~~', '## Naive Prompt', 'this one'].join('\n');
    expect(extractSection(fenced, 'Naive Prompt')).toBe('this one');
  });

  // CommonMark: a backtick fence's info string cannot contain a backtick, so a
  // one-line ```code``` span opens no fence.
  it('does not treat a one-line ```code``` span as a fence opener', () => {
    const doc = ['## Naive Prompt', 'run ```npm test``` first', '```npm test```', '## Next', 'other'].join('\n');
    expect(extractSection(doc, 'Naive Prompt')).toBe('run ```npm test``` first\n```npm test```');
  });

  // A fence that is never closed must not swallow the rest of the file: the
  // section still ends at the next level-2 heading, as before fence tracking.
  it('ends a section at the next heading when a stray fence inside it is never closed', () => {
    const doc = ['## Naive Prompt', 'Write this:', '```', 'body', '## Expected Skill Activation', 'demo-skill'].join('\n');
    expect(extractSection(doc, 'Naive Prompt')).toBe('Write this:\n```\nbody');
    expect(extractSection(doc, 'Expected Skill Activation')).toBe('demo-skill');
  });

  it('finds a section that follows an unclosed stray fence', () => {
    const doc = ['## Intro', '~~~', 'stray', '## Naive Prompt', 'the prompt'].join('\n');
    expect(extractSection(doc, 'Naive Prompt')).toBe('the prompt');
  });

  it('keeps an earlier closed fence protected when a later fence is unclosed', () => {
    const doc = ['## Naive Prompt', '```', '## inside', '```', 'tail', '```', '## Next', 'x'].join('\n');
    expect(extractSection(doc, 'Naive Prompt')).toBe('```\n## inside\n```\ntail\n```');
  });
});

describe('extractExpectedSkill', () => {
  const names = new Set(['foo-skill', 'bar-skill']);

  it('returns the first catalog skill the section names', () => {
    expect(extractExpectedSkill('The bar-skill activates, not foo-skill.', 'foo-skill', names)).toBe('bar-skill');
  });

  it('ignores ordinary words and falls back to the skill under test', () => {
    expect(extractExpectedSkill('The skill activates because it should.', 'foo-skill', names)).toBe('foo-skill');
  });
});

describe('normalizeRouterAnswer', () => {
  it('strips quotes, backticks, emphasis and a full stop', () => {
    expect(normalizeRouterAnswer('  **`Foo-Skill`**.  ')).toBe('foo-skill');
    expect(normalizeRouterAnswer('"foo-skill"')).toBe('foo-skill');
  });

  it('reads the first non-empty line only', () => {
    expect(normalizeRouterAnswer('\nfoo-skill\nbecause it fits')).toBe('foo-skill');
  });
});
