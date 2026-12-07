/**
 * ea2612 / e02-packs-infra-1 — every committed vitest file runs in some lane.
 *
 * Spec (finding e02-packs-infra-1): a test file that no runner includes is never
 * executed, and its state is unknown. packs/README.md describes packs/ as
 * "runnable, self-contained bundles with their own tests", yet when the
 * electronics pack moved from src/ to packs/electronics (af8e121df) its 38 test
 * files dropped out of every vitest project. packs/heritage-skills (50 files) and
 * data/cartridges/space-between/integration.test.ts are in the same position.
 *
 * Lanes considered: every project in vitest.config.ts (include globs, resolved
 * against the project's root when it has one) plus the desktop lane
 * (desktop/vitest.config.ts, run in CI by `npm --prefix desktop run test`).
 * The tools lane (vitest.tools.config.mjs) only carries *.test.mjs files and is
 * guarded by its own drift test.
 *
 * The general guard matches on include globs only: excludes in the root project
 * depend on the machine (the www/ harness is absent in CI), and a deliberate
 * exclusion is a separate decision from "no lane names this file at all".
 */
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { posix, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));

interface Lane {
  name: string;
  include: string[];
  exclude: string[];
}

function prefixed(root: string | undefined, pattern: string): string {
  if (!root) return pattern;
  const r = root.replace(/^\.\//, '').replace(/\/$/, '');
  return r ? posix.join(r, pattern) : pattern;
}

function loadVitestProjects(): Lane[] {
  // Import the real config in a child node process (Node 22 strips the TS types),
  // so the guard reads exactly what `vitest run` reads.
  const program =
    'const m = await import(process.argv[1]);' +
    'const ps = (m.default.test?.projects ?? []).map((p) => ({' +
    '  name: p.test?.name ?? "(unnamed)", root: p.test?.root,' +
    '  include: p.test?.include ?? [], exclude: p.test?.exclude ?? [] }));' +
    'process.stdout.write(JSON.stringify(ps));';
  const out = execFileSync(
    process.execPath,
    ['--input-type=module', '-e', program, pathToFileURL(join(REPO, 'vitest.config.ts')).href],
    { cwd: REPO, encoding: 'utf8', env: { ...process.env, VITEST_INCLUDE_PERF: '' } },
  );
  const raw = JSON.parse(out) as Array<{ name: string; root?: string; include: string[]; exclude: string[] }>;
  return raw.map((p) => ({
    name: p.name,
    include: p.include.map((g) => prefixed(p.root, g)),
    exclude: p.exclude.map((g) => prefixed(p.root, g)),
  }));
}

function loadDesktopLane(): Lane {
  const text = readFileSync(join(REPO, 'desktop/vitest.config.ts'), 'utf8');
  const m = text.match(/include\s*:\s*\[([^\]]*)\]/);
  if (!m) throw new Error('could not read the include list of desktop/vitest.config.ts');
  const globs = [...m[1].matchAll(/["'`]([^"'`]+)["'`]/g)].map((x) => x[1]);
  return { name: 'desktop', include: globs.map((g) => posix.join('desktop', g)), exclude: [] };
}

function trackedTestFiles(): string[] {
  return execFileSync('git', ['ls-files', '-z', '--', '*.test.ts', '*.test.tsx'], {
    cwd: REPO,
    encoding: 'utf8',
  })
    .split('\0')
    .filter(Boolean);
}

const matches = (file: string, globs: string[]) => globs.some((g) => posix.matchesGlob(file, g));

describe('e02-packs-infra-1: every committed vitest file runs in some lane', () => {
  const lanes = [...loadVitestProjects(), loadDesktopLane()];
  const files = trackedTestFiles();

  it('finds the tracked test files and the lanes (harness sanity)', () => {
    expect(files.length).toBeGreaterThan(1000);
    expect(lanes.some((l) => l.name === 'root')).toBe(true);
    // A file every lane already covers must be seen as covered.
    expect(lanes.some((l) => matches('src/index.test.ts', l.include))).toBe(true);
  });

  it('includes every packs/ and data/ test file in a vitest project (and does not exclude it)', () => {
    const inScope = files.filter((f) => f.startsWith('packs/') || f.startsWith('data/'));
    expect(inScope.length).toBeGreaterThan(0);
    const notRun = inScope.filter(
      (f) => !lanes.some((l) => matches(f, l.include) && !matches(f, l.exclude)),
    );
    expect(notRun, `${notRun.length} packs/ or data/ test files run in no lane`).toEqual([]);
  });

  it('leaves no tracked *.test.ts / *.test.tsx file outside every lane', () => {
    const orphans = files.filter((f) => !lanes.some((l) => matches(f, l.include)));
    expect(orphans, `${orphans.length} committed test files are included by no lane`).toEqual([]);
  });
});
