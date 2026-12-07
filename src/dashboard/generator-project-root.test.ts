/**
 * Every collector reads from the project that owns --planning, not from the
 * process working directory: `dashboard --planning ../other/.planning` must
 * not mix this checkout's commits, sessions or terminal config into the pages.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const seen = vi.hoisted(() => ({
  metrics: [] as Array<{ cwd: string; planningDir: string }>,
  activity: [] as Array<{ cwd?: string; sessionsPath?: string }>,
  terminal: [] as Array<string | undefined>,
}));

vi.mock('./metrics/integration.js', () => ({
  collectAndRenderMetrics: vi.fn(async (o: { cwd: string; planningDir: string }) => {
    seen.metrics.push({ cwd: o.cwd, planningDir: o.planningDir });
    return { html: '', sectionCount: 0, collectionDurationMs: 0 };
  }),
}));
vi.mock('./collectors/activity-collector.js', () => ({
  collectActivityFeed: vi.fn(async (o: { cwd?: string; sessionsPath?: string }) => {
    seen.activity.push({ cwd: o.cwd, sessionsPath: o.sessionsPath });
    return [];
  }),
}));
vi.mock('./terminal-integration.js', () => ({
  buildTerminalHtml: vi.fn(async (configPath?: string) => {
    seen.terminal.push(configPath);
    return { html: '', styles: '' };
  }),
}));

describe('generate: project root comes from --planning', () => {
  let base: string;
  let projectRoot: string;
  let planningDir: string;
  let outputDir: string;

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'gsd-gen-root-'));
    projectRoot = join(base, 'other');
    planningDir = join(projectRoot, '.planning');
    outputDir = join(base, 'out');
    await mkdir(planningDir, { recursive: true });
    await writeFile(join(planningDir, 'PROJECT.md'), '# Other\n\n## What This Is\n\nAnother project.\n');
    seen.metrics.length = 0;
    seen.activity.length = 0;
    seen.terminal.length = 0;
  });

  afterEach(async () => {
    await rm(base, { recursive: true, force: true }).catch(() => {});
  });

  it('passes the --planning project root to git, session and terminal collectors', async () => {
    const { generate } = await import('./generator.js');
    await generate({ planningDir, outputDir, force: true });

    expect(seen.metrics).toHaveLength(1);
    expect(seen.metrics[0]!.cwd).toBe(join(planningDir, '..'));

    expect(seen.activity).toHaveLength(1);
    expect(seen.activity[0]!.cwd).toBe(join(planningDir, '..'));
    expect(seen.activity[0]!.sessionsPath).toBe(join(planningDir, 'patterns', 'sessions.jsonl'));

    expect(seen.terminal).toEqual([join(planningDir, 'skill-creator.json')]);
  });
});
