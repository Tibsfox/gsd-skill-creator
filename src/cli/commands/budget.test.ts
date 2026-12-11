/**
 * Tests for `skill-creator budget` with the opt-in `--record-ceiling` path.
 *
 * Expected values come from the module contracts, not from output:
 * - token_budget.max_percent is a percent of the context window, so the
 *   reading is tokens / contextWindowSize * 100 (schema.ts, plan 4).
 * - runTokenBudgetCeilingCheck polarity: usagePercent < max_percent ->
 *   'under_budget'; usagePercent >= max_percent -> 'blocked'.
 * - Without the flag nothing is written; with it exactly one event is appended,
 *   tagged projected: true and reason 'budget-cli projection'.
 * - Review findings (2026-12-09): projections never count as calibration
 *   evidence; recording is idempotent; a failed or refused write exits 1 and is
 *   never reported as recorded; the plain line carries no breach verdict.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdtemp, rm, mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import matter from 'gray-matter';

const logMessages: string[] = [];

vi.mock('@clack/prompts', () => ({
  intro: vi.fn(),
  outro: vi.fn(),
  log: {
    message: vi.fn((msg: string) => { logMessages.push(msg); }),
    info: vi.fn((msg: string) => { logMessages.push(msg); }),
    error: vi.fn((msg: string) => { logMessages.push(msg); }),
    warn: vi.fn(),
    success: vi.fn(),
  },
}));

vi.mock('picocolors', () => {
  const id = (s: string) => s;
  return {
    default: { bgCyan: id, black: id, bold: id, dim: id, red: id, yellow: id, green: id, cyan: id, white: id },
  };
});

const appendSpy = vi.hoisted(() => vi.fn());
vi.mock('../../bounded-learning/token-budget-max-events.js', async (orig) => {
  const real = await orig<typeof import('../../bounded-learning/token-budget-max-events.js')>();
  return {
    ...real,
    appendTokenBudgetMaxEvent: (...args: Parameters<typeof real.appendTokenBudgetMaxEvent>) => {
      appendSpy(...args);
      return real.appendTokenBudgetMaxEvent(...args);
    },
  };
});

let tempDir: string;
let skillsDir: string;
let eventsPath: string;
let configPath: string;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), 'budget-ceiling-test-'));
  skillsDir = join(tempDir, 'skills');
  eventsPath = join(tempDir, 'events', 'token-budget-max-events.jsonl');
  configPath = join(tempDir, 'skill-creator.json');
  await mkdir(skillsDir, { recursive: true });
  logMessages.length = 0;
  appendSpy.mockClear();
});

afterEach(async () => {
  vi.restoreAllMocks();
  await rm(tempDir, { recursive: true, force: true });
});

async function createSkill(name: string, description: string, body: string): Promise<void> {
  const dir = join(skillsDir, name);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'SKILL.md'), matter.stringify(body, { name, description }), 'utf-8');
}

async function writeConfig(maxPercent: number): Promise<void> {
  await writeFile(configPath, JSON.stringify({ token_budget: { max_percent: maxPercent, warn_at_percent: 1 } }), 'utf-8');
}

async function readEvents(): Promise<Array<Record<string, unknown>>> {
  const raw = await readFile(eventsPath, 'utf8');
  return raw.split('\n').filter((l) => l.trim() !== '').map((l) => JSON.parse(l));
}

async function runBudget(options: Parameters<typeof import('./budget.js')['budgetCommand']>[0]) {
  const { budgetCommand } = await import('./budget.js');
  return budgetCommand(options);
}

describe('contextSharePercent', () => {
  it('is tokens over the context window, times 100', async () => {
    const { contextSharePercent } = await import('./budget-ceiling.js');
    expect(contextSharePercent(10_000, 200_000)).toBe(5);
    expect(contextSharePercent(1_000, 200_000)).toBe(0.5);
    expect(contextSharePercent(0, 200_000)).toBe(0);
    expect(contextSharePercent(200_000, 200_000)).toBe(100);
  });

  it('rejects a non-positive window', async () => {
    const { contextSharePercent } = await import('./budget-ceiling.js');
    expect(() => contextSharePercent(10, 0)).toThrow();
  });
});

describe('budgetCommand ceiling line', () => {
  it('without --record-ceiling writes no event file and adds one context-share line', async () => {
    await createSkill('skill-a', 'A skill', 'body content for skill a');
    await writeConfig(5);

    const code = await runBudget({ skillsDir, eventsPath, configPath });

    expect(code).toBe(0);
    expect(existsSync(eventsPath)).toBe(false);
    expect(appendSpy).not.toHaveBeenCalled();
    const shareLines = logMessages.filter((m) => m.startsWith('Projected load'));
    expect(shareLines).toHaveLength(1);
    expect(shareLines[0]).toContain('max_percent 5%');
    expect(shareLines[0]).not.toContain('[recorded');
    expect(shareLines[0]).not.toContain('at/over');
    // Existing output is still there.
    expect(logMessages).toContain('Character Budget');
    expect(logMessages.join('\n')).toContain('skill-a');
  });

  it('with --record-ceiling appends exactly one under_budget event when below max_percent', async () => {
    await createSkill('skill-a', 'A skill', 'body content for skill a');
    await writeConfig(50);

    const code = await runBudget({ skillsDir, eventsPath, configPath, recordCeiling: true });

    expect(code).toBe(0);
    const events = await readEvents();
    expect(events).toHaveLength(1);
    expect(events[0].kind).toBe('under_budget');
    expect(events[0].maxPercent).toBe(50);
    expect(events[0].reason).toBe('budget-cli projection');
    expect(events[0].projected).toBe(true);
    const pct = events[0].usagePercent as number;
    expect(pct).toBeGreaterThan(0);
    expect(pct).toBeLessThan(50);
  });

  it('with --record-ceiling records blocked when the share is at or above max_percent', async () => {
    // 100-token window: any loaded skill of >= 1 token is >= 1% (the schema minimum).
    await createSkill('tiny', 'Tiny skill', 'ok');
    await writeConfig(1);

    const code = await runBudget({
      skillsDir, eventsPath, configPath, recordCeiling: true, contextWindowSize: 100,
    });

    expect(code).toBe(0);
    const events = await readEvents();
    expect(events).toHaveLength(1);
    expect(events[0].kind).toBe('blocked');
    expect(events[0].maxPercent).toBe(1);
    expect(events[0].usagePercent as number).toBeGreaterThanOrEqual(1);
  });

  it('reports the share in context-window units, not the character-budget percent', async () => {
    await createSkill('skill-a', 'A skill', 'body content for skill a');
    const { projectContextShare, contextSharePercent } = await import('./budget-ceiling.js');

    const pr = await projectContextShare({ skillsDir });

    expect(pr.contextWindowSize).toBe(200_000);
    expect(pr.profileName).toBe('gsd-executor');
    expect(pr.loadedCount).toBe(1);
    expect(pr.loadedTokens).toBeGreaterThan(0);
    expect(pr.percent).toBe(contextSharePercent(pr.loadedTokens, 200_000));
  });

  it('a deferred skill does not count toward the share', async () => {
    // gsd-executor standard budget = 6% of a 100-token window = 6 tokens.
    await createSkill('big', 'Big skill', 'This body has far more than six tokens of content in it, by a wide margin.');
    const { projectContextShare } = await import('./budget-ceiling.js');

    const pr = await projectContextShare({ skillsDir, contextWindowSize: 100 });

    expect(pr.loadedCount).toBe(0);
    expect(pr.deferredCount).toBe(1);
    expect(pr.loadedTokens).toBe(0);
    expect(pr.percent).toBe(0);
  });
});

describe('budget --record-ceiling review fixes', () => {
  it('projected events never become calibration observations (finding: 10 projections moved the threshold)', async () => {
    const { loadObservationsForThreshold } = await import('../../bounded-learning/observation-sources.js');
    const line = JSON.stringify({ timestamp: '2026-12-09T00:00:00.000Z', kind: 'blocked', usagePercent: 5.9405, maxPercent: 5, reason: 'budget-cli projection' });
    await mkdir(join(tempDir, 'events'), { recursive: true });
    await writeFile(eventsPath, Array.from({ length: 10 }, () => line).join('\n') + '\n', 'utf8');
    const obs = await loadObservationsForThreshold('token_budget.max_percent', { tokenBudgetMaxEventsPath: eventsPath });
    expect(obs).toEqual([]);
  });

  it('events written by --record-ceiling are excluded from the loop', async () => {
    await createSkill('skill-a', 'A skill', 'body content for skill a');
    await writeConfig(1);
    expect(await runBudget({ skillsDir, eventsPath, configPath, recordCeiling: true, contextWindowSize: 100 })).toBe(0);
    const { loadObservationsForThreshold } = await import('../../bounded-learning/observation-sources.js');
    expect((await readEvents())).toHaveLength(1);
    const obs = await loadObservationsForThreshold('token_budget.max_percent', { tokenBudgetMaxEventsPath: eventsPath });
    expect(obs).toHaveLength(0);
  });

  it('three identical runs append one event; a changed max_percent appends a second', async () => {
    await createSkill('skill-a', 'A skill', 'body content for skill a');
    await writeConfig(5);
    for (let i = 0; i < 3; i++) {
      expect(await runBudget({ skillsDir, eventsPath, configPath, recordCeiling: true })).toBe(0);
    }
    expect(await readEvents()).toHaveLength(1);
    expect(logMessages.some((m) => m.includes('already recorded'))).toBe(true);

    await writeConfig(6);
    expect(await runBudget({ skillsDir, eventsPath, configPath, recordCeiling: true })).toBe(0);
    const events = await readEvents();
    expect(events).toHaveLength(2);
    expect(events[1].maxPercent).toBe(6);
  });

  it('an identical projection outside the dedup window is recorded again', async () => {
    await createSkill('skill-a', 'A skill', 'body content for skill a');
    await writeConfig(5);
    const { runBudgetCeiling, PROJECTION_DEDUP_WINDOW_MS } = await import('./budget-ceiling.js');
    const t0 = new Date('2026-12-09T00:00:00.000Z');
    const a = await runBudgetCeiling({ skillsDir, eventsPath, configPath, recordCeiling: true, now: t0 });
    const b = await runBudgetCeiling({ skillsDir, eventsPath, configPath, recordCeiling: true, now: new Date(t0.getTime() + 1000) });
    const c = await runBudgetCeiling({ skillsDir, eventsPath, configPath, recordCeiling: true, now: new Date(t0.getTime() + PROJECTION_DEDUP_WINDOW_MS + 1) });
    expect([a.record.status, b.record.status, c.record.status]).toEqual(['recorded', 'duplicate', 'recorded']);
    expect([a.recorded, b.recorded, c.recorded]).toEqual([true, false, true]);
    expect(await readEvents()).toHaveLength(2);
  });

  it('a failed append exits 1, says record failed, and never claims [recorded', async () => {
    await createSkill('skill-a', 'A skill', 'body content for skill a');
    await writeConfig(5);
    const blocker = join(tempDir, 'not-a-dir');
    await writeFile(blocker, '', 'utf8');
    const badPath = join(blocker, 'e.jsonl');

    const code = await runBudget({ skillsDir, eventsPath: badPath, configPath, recordCeiling: true });

    expect(code).toBe(1);
    const all = logMessages.join('\n');
    expect(all).toContain('record failed');
    expect(all).not.toContain('[recorded');
    expect(existsSync(badPath)).toBe(false);
  });

  it('a projection error exits 1 with --record-ceiling and 0 without', async () => {
    await createSkill('skill-a', 'A skill', 'body content for skill a');
    // A config that exists and cannot be parsed. (A path under a regular file
    // reads as "no config" on Windows, which reports it as a missing file.)
    const badConfig = join(tempDir, 'bad-skill-creator.json');
    await writeFile(badConfig, '{ not json', 'utf8');

    expect(await runBudget({ skillsDir, eventsPath, configPath: badConfig, recordCeiling: true })).toBe(1);
    expect(logMessages.join('\n')).toContain('--record-ceiling failed');
    logMessages.length = 0;
    expect(await runBudget({ skillsDir, eventsPath, configPath: badConfig })).toBe(0);
    expect(logMessages.join('\n')).toContain('Projected load: unavailable');
    expect(existsSync(eventsPath)).toBe(false);
  });

  it('refuses to create .planning/ in a project root that has none', async () => {
    await createSkill('skill-a', 'A skill', 'body content for skill a');
    await writeConfig(5);
    const root = join(tempDir, 'scratch');
    await mkdir(root, { recursive: true });

    const code = await runBudget({ skillsDir, configPath, projectRoot: root, recordCeiling: true });

    expect(code).toBe(1);
    expect(logMessages.join('\n')).toContain('no .planning/ directory');
    expect(existsSync(join(root, '.planning'))).toBe(false);
    expect(appendSpy).not.toHaveBeenCalled();
  });

  it('records under <projectRoot>/.planning/patterns when .planning/ exists, and names the path', async () => {
    await createSkill('skill-a', 'A skill', 'body content for skill a');
    await writeConfig(5);
    const root = join(tempDir, 'proj');
    await mkdir(join(root, '.planning'), { recursive: true });

    const code = await runBudget({ skillsDir, configPath, projectRoot: root, recordCeiling: true });

    expect(code).toBe(0);
    const target = join(root, '.planning', 'patterns', 'token-budget-max-events.jsonl');
    expect(existsSync(target)).toBe(true);
    expect(logMessages.join('\n')).toContain(target);
  });
});
