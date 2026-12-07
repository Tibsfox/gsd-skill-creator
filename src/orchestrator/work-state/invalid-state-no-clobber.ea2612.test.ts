/**
 * a02-orchestration-7 (ea2612): a work-state file that fails schema validation
 * in one field must not be silently replaced by a fresh state.
 *
 * Contract (no data loss): a read-modify-write mutation (QueueManager.add,
 * WorkflowRunner.start) on an existing but invalid current-work.yaml rejects,
 * reporting the problem, and leaves the file bytes unchanged. A missing file
 * is still created fresh.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { QueueManager } from './queue-manager.js';
import { WorkStateReader } from './work-state-reader.js';
import { WorkStateWriter } from './work-state-writer.js';
import { WorkflowRunner } from '../../skill-workflows/workflow-runner.js';
import type { WorkflowRunnerDeps } from '../../skill-workflows/workflow-runner.js';
import type { WorkflowDefinition } from '../../skill-workflows/types.js';

function stateYaml(priority: string): string {
  return [
    'version: 1',
    'session_id: "sess-1"',
    'saved_at: "2026-12-01T00:00:00.000Z"',
    'active_task: "finish the thing"',
    'checkpoint:',
    '  phase: 3',
    '  plan: "03-01"',
    '  step: "execute"',
    '  status: "in-progress"',
    '  timestamp: "2026-12-01T00:00:00.000Z"',
    'loaded_skills: []',
    'queued_tasks:',
    '  - id: "t1"',
    '    description: "keep me"',
    '    skills_needed: []',
    `    priority: "${priority}"`,
    '    created_at: "2026-12-01T00:00:00.000Z"',
    'workflow: null',
    '',
  ].join('\n');
}

const WORKFLOW: WorkflowDefinition = {
  name: 'deploy-flow',
  version: 1,
  extends: null,
  steps: [{ id: 'lint', skill: 'linter', needs: [] }],
} as WorkflowDefinition;

function makeRunner(filePath: string): WorkflowRunner {
  const deps: WorkflowRunnerDeps = {
    runStore: {
      append: vi.fn().mockResolvedValue(undefined),
      readAll: vi.fn().mockResolvedValue([]),
      getRunEntries: vi.fn().mockResolvedValue([]),
      getLatestRun: vi.fn().mockResolvedValue(null),
      getCompletedSteps: vi.fn().mockResolvedValue([]),
    } as never,
    workStateReader: new WorkStateReader(filePath),
    workStateWriter: new WorkStateWriter(filePath),
    skillExists: vi.fn().mockResolvedValue(true),
    loadWorkflow: vi.fn().mockResolvedValue(WORKFLOW),
  };
  return new WorkflowRunner(deps);
}

describe('a02-orchestration-7: invalid work-state is not clobbered', () => {
  let dir: string;
  let filePath: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'ea2612-work-state-'));
    mkdirSync(join(dir, 'hooks'), { recursive: true });
    filePath = join(dir, 'hooks', 'current-work.yaml');
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('control: the same file with a valid priority is read and preserved by add()', async () => {
    writeFileSync(filePath, stateYaml('high'));
    expect(await new WorkStateReader(filePath).read()).not.toBeNull();
    await new QueueManager(filePath).add({ description: 'x' });
    const after = await new WorkStateReader(filePath).read();
    expect(after?.active_task).toBe('finish the thing');
    expect(after?.queued_tasks.map((t) => t.id)).toContain('t1');
    expect(after?.queued_tasks).toHaveLength(2);
  });

  it('control: add() on a missing file creates a fresh state', async () => {
    await new QueueManager(filePath).add({ description: 'x' });
    const after = await new WorkStateReader(filePath).read();
    expect(after?.queued_tasks).toHaveLength(1);
  });

  it('control: WorkflowRunner.start() keeps queued tasks of a valid file', async () => {
    writeFileSync(filePath, stateYaml('medium'));
    await makeRunner(filePath).start('deploy-flow');
    const after = await new WorkStateReader(filePath).read();
    expect(after?.queued_tasks.map((t) => t.id)).toEqual(['t1']);
    expect(after?.active_task).toBe('finish the thing');
  });

  it('QueueManager.add() rejects on a file with priority "urgent" and leaves its bytes unchanged', async () => {
    const original = stateYaml('urgent');
    writeFileSync(filePath, original);
    await expect(new QueueManager(filePath).add({ description: 'x' })).rejects.toThrow();
    expect(readFileSync(filePath, 'utf-8')).toBe(original);
  });

  it('WorkflowRunner.start() rejects on a file with priority "urgent" and leaves its bytes unchanged', async () => {
    const original = stateYaml('urgent');
    writeFileSync(filePath, original);
    await expect(makeRunner(filePath).start('deploy-flow')).rejects.toThrow();
    expect(readFileSync(filePath, 'utf-8')).toBe(original);
  });
});
