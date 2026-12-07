/**
 * a09-dashboard-1: `dashboard clean` must remove only what the generator
 * produced, never hand-authored pages that share the output directory.
 *
 * Spec: the command is documented as "Remove generated HTML files and build
 * manifest". The default output dir (dashboard/) holds tracked pages
 * (atlas.html, intelligence.html, adoption.html) that generate() never writes,
 * so clean must leave them in place. Generated pages are those recorded in
 * .dashboard-manifest.json (a subset of the generator's fixed page names).
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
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

const MANIFEST = '.dashboard-manifest.json';

describe('dashboard clean (a09-dashboard-1)', () => {
  let outDir: string;

  beforeEach(async () => {
    vi.clearAllMocks();
    outDir = await mkdtemp(join(tmpdir(), 'ea2612-dash-clean-'));
    // Generated pages, recorded in the manifest.
    await writeFile(join(outDir, 'index.html'), '<html>generated index</html>');
    await writeFile(join(outDir, 'requirements.html'), '<html>generated reqs</html>');
    await writeFile(
      join(outDir, MANIFEST),
      JSON.stringify({
        pages: {
          'index.html': { hash: 'a'.repeat(64), generatedAt: '2026-01-01T00:00:00Z' },
          'requirements.html': { hash: 'b'.repeat(64), generatedAt: '2026-01-01T00:00:00Z' },
        },
      }),
    );
    // Hand-authored pages the generator never writes.
    await writeFile(join(outDir, 'atlas.html'), '<html>hand-authored atlas</html>');
    await writeFile(join(outDir, 'intelligence.html'), '<html>hand-authored intelligence</html>');
    await writeFile(join(outDir, 'adoption.html'), '<html>hand-authored adoption</html>');
  });

  afterEach(async () => {
    await rm(outDir, { recursive: true, force: true }).catch(() => {});
  });

  it('keeps hand-authored pages the generator does not produce', async () => {
    const { dashboardCommand } = await import('./dashboard.js');
    const code = await dashboardCommand(['clean', '-o', outDir]);
    expect(code).toBe(0);

    expect(existsSync(join(outDir, 'atlas.html'))).toBe(true);
    expect(existsSync(join(outDir, 'intelligence.html'))).toBe(true);
    expect(existsSync(join(outDir, 'adoption.html'))).toBe(true);
  });

  it('still removes the generated pages and the manifest', async () => {
    const { dashboardCommand } = await import('./dashboard.js');
    const code = await dashboardCommand(['clean', '-o', outDir]);
    expect(code).toBe(0);

    expect(existsSync(join(outDir, 'index.html'))).toBe(false);
    expect(existsSync(join(outDir, 'requirements.html'))).toBe(false);
    expect(existsSync(join(outDir, MANIFEST))).toBe(false);
  });
});
