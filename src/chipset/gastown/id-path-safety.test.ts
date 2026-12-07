/**
 * a04-cartridge-chipset-8: Gastown state files are named from agent, bead,
 * convoy and checkpoint ids. path-safety.ts is the guard "used by all storage
 * layers": an id that is not a filesystem-safe name (traversal, separators)
 * must be refused before any file is written, read or removed, so it can never
 * reach a path outside the state directory.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createBudget, saveBudget, loadBudget, deleteBudget } from './token-budget.js';
import { saveCheckpoint, loadCheckpoints, type CompactionDigest } from './transcript-compactor.js';
import { StateManager } from './state-manager.js';

let root: string;
let stateDir: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'gastown-ids-'));
  stateDir = join(root, 'project', '.chipset', 'state');
  await mkdir(stateDir, { recursive: true });
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

const BAD_IDS = ['../escape', '../../../escape', 'a/b', 'a\\b', '..', ''];

describe('token-budget refuses unsafe convoy ids', () => {
  it.each(BAD_IDS)('saveBudget rejects convoyId %j and writes nothing outside', async (id) => {
    const budgetDir = join(stateDir, 'budgets');
    await expect(saveBudget(createBudget(id), budgetDir)).rejects.toThrow();
    expect(existsSync(join(stateDir, 'escape.json'))).toBe(false);
    expect(existsSync(join(root, 'project', 'escape.json'))).toBe(false);
  });

  it('deleteBudget rejects a traversal id and leaves the target file in place', async () => {
    const budgetDir = join(stateDir, 'budgets');
    await mkdir(budgetDir, { recursive: true });
    const victim = join(root, 'project', 'package.json');
    await writeFile(victim, '{}', 'utf8');
    await expect(deleteBudget('../../../package', budgetDir)).rejects.toThrow();
    expect(existsSync(victim)).toBe(true);
  });

  it('loadBudget rejects a traversal id', async () => {
    await expect(loadBudget('../../../package', join(stateDir, 'budgets'))).rejects.toThrow();
  });

  it('still saves and loads a safe id', async () => {
    const budgetDir = join(stateDir, 'budgets');
    await saveBudget(createBudget('convoy-ok'), budgetDir);
    expect((await loadBudget('convoy-ok', budgetDir))?.convoyId).toBe('convoy-ok');
  });
});

describe('transcript-compactor refuses unsafe convoy and checkpoint ids', () => {
  const digest = (convoyId: string, checkpointId: string): CompactionDigest => ({
    checkpointId,
    convoyId,
    itemsCompacted: 1,
    originalTokens: 10,
    compactedTokens: 5,
    compressionRatio: 0.5,
    digest: 'x',
    decisions: [],
    errors: [],
    currentState: 'ok',
    createdAt: '2026-04-04T12:00:00Z',
  });

  it('saveCheckpoint rejects a traversal checkpointId', async () => {
    await expect(saveCheckpoint(stateDir, digest('convoy-a', '../../../escape'))).rejects.toThrow();
    expect(existsSync(join(root, 'project', 'escape.json'))).toBe(false);
  });

  it('saveCheckpoint rejects a traversal convoyId', async () => {
    await expect(saveCheckpoint(stateDir, digest('../../..', 'escape'))).rejects.toThrow();
    expect(existsSync(join(root, 'project', 'escape.json'))).toBe(false);
  });

  it('loadCheckpoints rejects a traversal convoyId', async () => {
    await expect(loadCheckpoints(stateDir, '../..')).rejects.toThrow();
  });
});

describe('StateManager refuses unsafe ids', () => {
  it('getAgent, getWorkItem, getHook and getConvoy reject traversal ids', async () => {
    const manager = new StateManager({ stateDir });
    await expect(manager.getAgent('../../escape')).rejects.toThrow();
    await expect(manager.getWorkItem('../../escape')).rejects.toThrow();
    await expect(manager.getHook('../../escape')).rejects.toThrow();
    await expect(manager.getConvoy('../../escape')).rejects.toThrow();
  });
});
