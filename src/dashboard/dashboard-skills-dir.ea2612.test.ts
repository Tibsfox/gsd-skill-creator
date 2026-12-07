/**
 * a09-dashboard-5: the budget gauge and the topology "skills" must read the
 * installed skills in .claude/skills/<name>/SKILL.md, not the legacy
 * .claude/commands/*.md command files.
 *
 * Spec: Claude Code skills live at .claude/skills/<name>/SKILL.md;
 * .claude/commands/ is the older command format. BudgetValidator.checkCumulative
 * only counts <dir>/<name>/SKILL.md, so pointing it at .claude/commands always
 * yields zero skills and an empty gauge.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

vi.mock('./metrics/integration.js', () => ({
  collectAndRenderMetrics: vi.fn().mockResolvedValue({ html: '' }),
}));

vi.mock('./collectors/topology-collector.js', () => ({
  collectTopologyData: vi.fn().mockResolvedValue({
    agents: [],
    skills: [],
    teams: [],
    activeAgentIds: [],
    activeSkillIds: [],
  }),
}));

vi.mock('./collectors/activity-collector.js', () => ({
  collectActivityFeed: vi.fn().mockResolvedValue([]),
}));

vi.mock('./budget-silicon-collector.js', () => ({
  collectBudgetSiliconData: vi.fn().mockResolvedValue({
    gauge: { segments: [], totalUsed: 0, label: 'Token Budget' },
    silicon: { enabled: null, adapters: [], vram: { segments: [], totalUsed: 0 } },
  }),
}));

vi.mock('./collectors/staging-collector.js', () => ({
  collectStagingQueue: vi.fn().mockResolvedValue({ entries: [], dependencies: [] }),
}));

vi.mock('./collectors/console-collector.js', () => ({
  collectConsoleData: vi.fn().mockResolvedValue({
    status: null,
    questions: [],
    helperUrl: '/api/console/message',
    config: null,
    activityEntries: [],
  }),
}));

const PROJECT_MD = `# Skills Dir Project

## What This Is

A fixture project for the dashboard skills-directory wiring.
`;

/** Normalise a path to forward slashes and drop a trailing slash. */
function norm(p: string): string {
  return p.replace(/\\/g, '/').replace(/\/+$/, '');
}

/** True when the value is exactly <projectRoot>/.claude/skills. */
function isProjectSkillsDir(value: unknown, projectRoot: string): boolean {
  return (
    typeof value === 'string' &&
    norm(resolve(value)) === norm(resolve(join(projectRoot, '.claude', 'skills')))
  );
}

async function writeSkill(root: string, name: string, description: string): Promise<void> {
  const dir = join(root, '.claude', 'skills', name);
  await mkdir(dir, { recursive: true });
  await writeFile(
    join(dir, 'SKILL.md'),
    `---\nname: ${name}\ndescription: ${description}\n---\n\n# ${name}\n\nBody text for ${name}.\n`,
  );
}

describe('dashboard skills source (a09-dashboard-5)', () => {
  let projectRoot: string;

  beforeEach(async () => {
    vi.clearAllMocks();
    projectRoot = await mkdtemp(join(tmpdir(), 'ea2612-dash-skills-'));
    await mkdir(join(projectRoot, '.planning'), { recursive: true });
    await writeFile(join(projectRoot, '.planning', 'PROJECT.md'), PROJECT_MD);
    await writeSkill(projectRoot, 'alpha-skill', 'Reviews code for quality and correctness');
  });

  afterEach(async () => {
    await rm(projectRoot, { recursive: true, force: true }).catch(() => {});
  });

  it('generate() points the budget collector at .claude/skills', async () => {
    const { generate } = await import('./generator.js');
    const { collectBudgetSiliconData } = await import('./budget-silicon-collector.js');

    await generate({
      planningDir: join(projectRoot, '.planning'),
      outputDir: join(projectRoot, 'dashboard'),
      force: true,
    });

    expect(collectBudgetSiliconData).toHaveBeenCalledTimes(1);
    const opts = (vi.mocked(collectBudgetSiliconData).mock.calls[0][0] ?? {}) as Record<string, unknown>;
    expect(isProjectSkillsDir(opts.skillsDir, projectRoot)).toBe(true);
  });

  it('generate() points the topology skills source at .claude/skills', async () => {
    const { generate } = await import('./generator.js');
    const { collectTopologyData } = await import('./collectors/topology-collector.js');

    await generate({
      planningDir: join(projectRoot, '.planning'),
      outputDir: join(projectRoot, 'dashboard'),
      force: true,
    });

    expect(collectTopologyData).toHaveBeenCalledTimes(1);
    const opts = (vi.mocked(collectTopologyData).mock.calls[0][0] ?? {}) as Record<string, unknown>;
    expect(Object.values(opts).some((v) => isProjectSkillsDir(v, projectRoot))).toBe(true);
  });

  it('collectTopologyData lists installed .claude/skills/<name>/SKILL.md skills', async () => {
    const actual = await vi.importActual<typeof import('./collectors/topology-collector.js')>(
      './collectors/topology-collector.js',
    );

    const result = await actual.collectTopologyData({ cwd: projectRoot });

    expect(result.skills.map((s) => s.name)).toContain('alpha-skill');
  });
});
