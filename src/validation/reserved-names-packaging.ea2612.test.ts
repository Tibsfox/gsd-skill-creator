/**
 * ea2612 finding q01-tests-ci-3: a file ReservedNameValidator reads at
 * runtime must ship in the npm package, or SkillStore.create/update and
 * `skill-creator create` throw in an installed copy.
 *
 * Spec: package.json "files" decides what an installed copy holds (npm pack).
 * The test records every path load() reads, maps it from the source module
 * directory (src/validation) to the installed one (dist/validation), and
 * requires each mapped path to be in the `npm pack --dry-run` file list.
 * Fix-agnostic: listing config/reserved-names.json in "files" passes, and so
 * does embedding the config so that load() reads no file at all.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { execSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const readPaths = vi.hoisted(() => [] as string[]);

vi.mock('fs/promises', async (importOriginal) => {
  const actual = await importOriginal<typeof import('fs/promises')>();
  const readFile = ((p: unknown, ...rest: unknown[]) => {
    readPaths.push(String(p));
    return (actual.readFile as (...a: unknown[]) => unknown)(p, ...rest);
  }) as typeof actual.readFile;
  return { ...actual, default: { ...actual, readFile }, readFile };
});

vi.mock('node:fs/promises', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs/promises')>();
  const readFile = ((p: unknown, ...rest: unknown[]) => {
    readPaths.push(String(p));
    return (actual.readFile as (...a: unknown[]) => unknown)(p, ...rest);
  }) as typeof actual.readFile;
  return { ...actual, default: { ...actual, readFile }, readFile };
});

const HERE = dirname(fileURLToPath(import.meta.url)); // src/validation
const REPO_ROOT = resolve(HERE, '..', '..');

/** Package-relative paths npm would publish, read from `npm pack --dry-run --json`. */
function packedFiles(): Set<string> {
  const cache = mkdtempSync(join(tmpdir(), 'ea2612-npm-cache-'));
  try {
    const out = execSync('npm pack --dry-run --json --ignore-scripts', {
      cwd: REPO_ROOT,
      env: { ...process.env, npm_config_cache: cache, npm_config_loglevel: 'silent' },
      encoding: 'utf-8',
      maxBuffer: 256 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const json = JSON.parse(out.slice(out.indexOf('['))) as Array<{ files: Array<{ path: string }> }>;
    return new Set(json[0].files.map((f) => f.path.replace(/\\/g, '/')));
  } finally {
    rmSync(cache, { recursive: true, force: true });
  }
}

/** Where a path read relative to src/validation sits in an installed copy (dist/validation). */
function installedPath(readPath: string): string {
  const rel = relative(HERE, readPath).split(/[\\/]/).join('/');
  return posix.normalize(posix.join('dist/validation', rel));
}

describe('q01: reserved-names config ships in the package', () => {
  afterEach(() => {
    readPaths.length = 0;
  });

  it('every file ReservedNameValidator.load() reads at runtime is in the npm pack list', async () => {
    const { ReservedNameValidator } = await import('./reserved-names.js');

    // Positive control: the read spy must see an explicit-path load, so an
    // empty record below means "no runtime file read", not "spy missed it".
    const scratch = mkdtempSync(join(tmpdir(), 'ea2612-reserved-'));
    try {
      const copy = join(scratch, 'reserved-names.json');
      copyFileSync(join(REPO_ROOT, 'config', 'reserved-names.json'), copy);
      readPaths.length = 0;
      await ReservedNameValidator.load(copy);
      expect(readPaths).toContain(copy);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
    readPaths.length = 0;

    const validator = await ReservedNameValidator.load();
    expect(validator.isReserved('help')).toBeDefined();

    const needed = readPaths.map(installedPath);
    const packed = packedFiles();
    const missing = needed.filter((p) => !packed.has(p));

    expect(missing).toEqual([]);
  }, 180_000);
});
