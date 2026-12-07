/**
 * a01-cli-5 (ea2612): the simulate help documents space-separated
 * `--batch <file>` and `--threshold <n>` (src/cli/help.ts and simulateHelp in
 * src/cli/commands/simulate.ts). The examples there are the spec:
 *
 *   skill-creator simulate --batch prompts.txt --json
 *   skill-creator simulate "test" --scope project --threshold 0.8
 *
 * The dispatch handler must hand simulateCommand the value of each documented
 * flag and must not leave a consumed flag value in the prompt words.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { simulateCommandMock } = vi.hoisted(() => ({
  simulateCommandMock: vi.fn(async (_args: string[], _opts: Record<string, unknown>) => {}),
}));

vi.mock('./commands/simulate.js', () => ({
  simulateCommand: simulateCommandMock,
  simulateHelp: () => 'simulate help',
}));

import { lookup } from './dispatch.js';
import { parseScope } from '../types/scope.js';

async function runSimulate(args: string[]): Promise<{ prompt: string[]; opts: Record<string, unknown> }> {
  const handler = lookup('simulate');
  expect(handler).toBeDefined();
  await handler!({ args, parseScope } as never);
  expect(simulateCommandMock).toHaveBeenCalledTimes(1);
  const [prompt, opts] = simulateCommandMock.mock.calls[0]!;
  return { prompt, opts };
}

describe('simulate dispatch parses the documented flag forms (a01-cli-5)', () => {
  beforeEach(() => {
    simulateCommandMock.mockClear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('control: --batch=<file> and --threshold=<n> reach simulateCommand', async () => {
    const { prompt, opts } = await runSimulate(['simulate', '--batch=prompts.txt', '--threshold=0.8', '--json']);
    expect(opts.batch).toBe('prompts.txt');
    expect(opts.threshold).toBe(0.8);
    expect(opts.json).toBe(true);
    expect(prompt).toEqual([]);
  });

  it('documented "--batch prompts.txt --json" sets batch and leaves no prompt words', async () => {
    const { prompt, opts } = await runSimulate(['simulate', '--batch', 'prompts.txt', '--json']);
    expect(opts.batch).toBe('prompts.txt');
    expect(opts.json).toBe(true);
    expect(prompt).toEqual([]);
  });

  it('"--threshold 0.8" sets the threshold and is not part of the prompt', async () => {
    const { prompt, opts } = await runSimulate(['simulate', 'test', '--threshold', '0.8']);
    expect(opts.threshold).toBe(0.8);
    expect(prompt).toEqual(['test']);
  });

  // Pins the "accept --scope" branch of the finding's action. If the fix instead
  // documents --project and drops --scope from the help, replace this case.
  it('documented "test --scope project --threshold 0.8" simulates "test" in project scope at 0.8', async () => {
    const { prompt, opts } = await runSimulate(['simulate', 'test', '--scope', 'project', '--threshold', '0.8']);
    expect(prompt).toEqual(['test']);
    expect(opts.scope).toBe('project');
    expect(opts.threshold).toBe(0.8);
  });
});
