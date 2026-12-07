/**
 * a01-cli-9: `simulate --json` must print JSON alone on stdout, so that
 * `skill-creator simulate "x" --json | jq .` parses. @clack/prompts writes its
 * spinner and log lines to process.stdout, so none may run in --json mode.
 * Spec: the help text (`--json  Output results as JSON`) and the lessons
 * register entry "clack's p.log pollutes --json output".
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SkillStore } from '../../storage/skill-store.js';
import { ActivationSimulator, BatchSimulator } from '../../simulation/index.js';
import type { SimulationResult, BatchResult } from '../../simulation/index.js';
import { simulateCommand } from './simulate.js';

const singleResult = {
  prompt: 'commit my changes',
  winner: null,
  challengers: [],
  allPredictions: [],
  explanation: 'none',
  method: 'heuristic',
} as unknown as SimulationResult;

const batchResult = {
  results: [],
  stats: { total: 1, activations: 0, noActivations: 1, closeCompetitions: 0 },
  duration: 1,
} as unknown as BatchResult;

describe('simulate --json writes only JSON to stdout (a01-cli-9)', () => {
  let out: string[];
  let tmp: string;

  beforeEach(async () => {
    tmp = await mkdtemp(join(tmpdir(), 'simulate-json-'));
    out = [];
    vi.spyOn(process.stdout, 'write').mockImplementation(((chunk: unknown) => {
      out.push(String(chunk));
      return true;
    }) as typeof process.stdout.write);
    vi.spyOn(console, 'log').mockImplementation((...a: unknown[]) => {
      out.push(a.map(String).join(' ') + '\n');
    });
    vi.spyOn(SkillStore.prototype, 'list').mockResolvedValue(['git-commit']);
    vi.spyOn(SkillStore.prototype, 'read').mockResolvedValue({
      metadata: { name: 'git-commit', description: 'Use when committing.' },
    } as never);
    vi.spyOn(ActivationSimulator.prototype, 'simulate').mockResolvedValue(singleResult);
    // Only the inner run is stubbed: runTestSuiteWithProgress keeps its spinner.
    vi.spyOn(BatchSimulator.prototype, 'runTestSuite').mockResolvedValue(batchResult);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(tmp, { recursive: true, force: true });
  });

  it('single prompt: the whole stdout parses as JSON', async () => {
    await simulateCommand(['commit', 'my', 'changes'], { scope: 'project', verbose: false, json: true });
    const stdout = out.join('');
    expect(() => JSON.parse(stdout)).not.toThrow();
    expect(JSON.parse(stdout)).toMatchObject({ prompt: 'commit my changes' });
  });

  it('batch: the whole stdout parses as JSON', async () => {
    const promptsFile = join(tmp, 'prompts.txt');
    await writeFile(promptsFile, 'commit my changes\n');
    await simulateCommand([], { scope: 'project', verbose: false, json: true, batch: promptsFile });
    const stdout = out.join('');
    expect(() => JSON.parse(stdout)).not.toThrow();
    expect(JSON.parse(stdout)).toMatchObject({ stats: { total: 1 } });
  });

  // With no skills there is no result to print; the warning must not reach stdout.
  it('single prompt with no skills: stdout stays empty', async () => {
    vi.spyOn(SkillStore.prototype, 'list').mockResolvedValue([]);
    vi.spyOn(process.stderr, 'write').mockImplementation((() => true) as typeof process.stderr.write);
    await simulateCommand(['commit'], { scope: 'project', verbose: false, json: true });
    expect(out.join('')).toBe('');
  });

  it('batch with no skills: stdout stays empty', async () => {
    vi.spyOn(SkillStore.prototype, 'list').mockResolvedValue([]);
    vi.spyOn(process.stderr, 'write').mockImplementation((() => true) as typeof process.stderr.write);
    const promptsFile = join(tmp, 'prompts.txt');
    await writeFile(promptsFile, 'commit my changes\n');
    await simulateCommand([], { scope: 'project', verbose: false, json: true, batch: promptsFile });
    expect(out.join('')).toBe('');
  });
});
