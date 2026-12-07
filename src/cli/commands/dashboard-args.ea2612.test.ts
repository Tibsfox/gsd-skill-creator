/**
 * a09-dashboard-6: flag values must not be taken as the subcommand.
 *
 * Spec: the command's own help text lists these as working invocations:
 *   skill-creator db -o <dir>                   Generate to custom dir
 *   skill-creator dashboard --planning .plan/   Use alternate planning dir
 * Both must run the default 'generate' subcommand with the given option
 * and exit 0, not report "Unknown subcommand" and exit 1.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

vi.mock('@clack/prompts', () => ({
  intro: vi.fn(),
  outro: vi.fn(),
  log: {
    message: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    success: vi.fn(),
  },
}));

vi.mock('picocolors', () => ({
  default: {
    bold: (s: string) => s,
    dim: (s: string) => s,
    red: (s: string) => s,
    yellow: (s: string) => s,
    green: (s: string) => s,
    cyan: (s: string) => s,
    blue: (s: string) => s,
    gray: (s: string) => s,
  },
}));

vi.mock('../../dashboard/generator.js', () => ({
  generate: vi.fn().mockResolvedValue({
    pages: ['index.html'],
    skipped: [],
    errors: [],
    duration: 1,
  }),
}));

describe('dashboard argument parsing (a09-dashboard-6)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('"-o <dir>" with no subcommand generates into <dir> and exits 0', async () => {
    const { dashboardCommand } = await import('./dashboard.js');
    const { generate } = await import('../../dashboard/generator.js');
    const p = await import('@clack/prompts');
    const outDir = join(tmpdir(), 'ea2612-dash-out');

    const code = await dashboardCommand(['-o', outDir]);

    expect(code).toBe(0);
    expect(p.log.error).not.toHaveBeenCalled();
    expect(generate).toHaveBeenCalledTimes(1);
    expect(vi.mocked(generate).mock.calls[0][0]).toMatchObject({ outputDir: outDir });
  });

  it('"--output <dir>" with no subcommand generates into <dir> and exits 0', async () => {
    const { dashboardCommand } = await import('./dashboard.js');
    const { generate } = await import('../../dashboard/generator.js');
    const outDir = join(tmpdir(), 'ea2612-dash-out-long');

    const code = await dashboardCommand(['--output', outDir]);

    expect(code).toBe(0);
    expect(generate).toHaveBeenCalledTimes(1);
    expect(vi.mocked(generate).mock.calls[0][0]).toMatchObject({ outputDir: outDir });
  });

  it('"--planning <dir>" with no subcommand uses that planning dir and exits 0', async () => {
    const { dashboardCommand } = await import('./dashboard.js');
    const { generate } = await import('../../dashboard/generator.js');
    const p = await import('@clack/prompts');

    const code = await dashboardCommand(['--planning', '.plan/']);

    expect(code).toBe(0);
    expect(p.log.error).not.toHaveBeenCalled();
    expect(generate).toHaveBeenCalledTimes(1);
    expect(vi.mocked(generate).mock.calls[0][0]).toMatchObject({ planningDir: '.plan/' });
  });
});
