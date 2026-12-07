/**
 * ea2612 / a06-integration-7 — `git work --worktree` must work in the built ESM CLI.
 *
 * Spec: package.json sets "type": "module" and tsconfig emits NodeNext ESM, so
 * src/git/core/branch-manager.ts runs as an ES module in dist/. In an ES module
 * `__filename` and `__dirname` are not defined; the worktree path must be
 * derived some other way (e.g. fileURLToPath(import.meta.url)). Vitest injects
 * `__filename` into transformed modules, so an in-process test cannot see the
 * defect; this test transpiles the module and runs it under plain Node ESM in a
 * temp directory instead.
 *
 * Second half: if the module still shells out to worktree-setup.sh, the build
 * (scripts/postbuild.mjs) must copy src/git/scripts/*.sh into dist/git/scripts
 * with the executable bit, or the script is missing at runtime.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execFileSync } from 'node:child_process';
import {
  mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, copyFileSync,
  existsSync, statSync, chmodSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..');
const branchManagerSrc = join(here, 'branch-manager.ts');
const postbuildSrc = join(repoRoot, 'scripts', 'postbuild.mjs');

const FAKE_SCRIPT = [
  '#!/bin/sh',
  '# fake worktree-setup.sh: report success for <repo> <branch> <worktree>',
  'printf \'{"success":true,"path":"%s","branch":"%s"}\\n\' "$3" "$2"',
  '',
].join('\n');

let tmp: string;

beforeAll(() => {
  tmp = mkdtempSync(join(tmpdir(), 'ea2612-git-esm-'));
});

afterAll(() => {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
});

describe.skipIf(process.platform === 'win32')('a06-integration-7: worktree creation under real ESM', () => {
  it('createBranch(..., { worktree: true }) does not hit an undefined __filename/__dirname', () => {
    const root = join(tmp, 'esm');
    mkdirSync(join(root, 'src', 'git', 'core'), { recursive: true });
    mkdirSync(join(root, 'src', 'git', 'scripts'), { recursive: true });
    mkdirSync(join(root, 'src', 'security'), { recursive: true });
    mkdirSync(join(root, 'repo'), { recursive: true });
    writeFileSync(join(root, 'package.json'), JSON.stringify({ type: 'module' }));

    // The real module, transpiled to ESM exactly as tsc (module NodeNext) would emit it.
    const source = readFileSync(branchManagerSrc, 'utf8');
    const out = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      },
      fileName: 'branch-manager.ts',
    });
    writeFileSync(join(root, 'src', 'git', 'core', 'branch-manager.js'), out.outputText);

    // Minimal stand-ins for its local dependencies.
    writeFileSync(
      join(root, 'src', 'git', 'core', 'state-machine.js'),
      'export async function assertClean() {}\nexport async function detectState() { return { state: "CLEAN" }; }\n',
    );
    writeFileSync(
      join(root, 'src', 'git', 'core', 'repo-manager.js'),
      'export async function loadConfig() { return { worktreeRoot: ' +
        JSON.stringify(join(root, 'worktrees')) +
        ', devBranch: "dev" }; }\n',
    );
    writeFileSync(join(root, 'src', 'git', 'types.js'), 'export {};\n');
    writeFileSync(
      join(root, 'src', 'security', 'process-context.js'),
      'export function ensureProcessAllowed() {}\n',
    );
    const script = join(root, 'src', 'git', 'scripts', 'worktree-setup.sh');
    writeFileSync(script, FAKE_SCRIPT);
    chmodSync(script, 0o755);

    const driver = join(root, 'driver.mjs');
    writeFileSync(
      driver,
      [
        "import { createBranch } from './src/git/core/branch-manager.js';",
        'try {',
        '  const r = await createBranch(' + JSON.stringify(join(root, 'repo')) + ", 'demo', { worktree: true });",
        '  console.log(JSON.stringify({ ok: true, result: r }));',
        '} catch (e) {',
        '  console.log(JSON.stringify({ ok: false, name: e && e.name, message: String(e && e.message) }));',
        '}',
        '',
      ].join('\n'),
    );

    // GIT_CEILING_DIRECTORIES keeps any git call (e.g. an inlined
    // `git worktree add` fix) from walking up into an enclosing repository.
    const stdout = execFileSync(process.execPath, [driver], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, GIT_CEILING_DIRECTORIES: tmp },
    });
    const outcome = JSON.parse(stdout.trim().split('\n').pop() as string) as {
      ok: boolean;
      name?: string;
      message?: string;
    };

    // The defect: "ReferenceError: __filename is not defined".
    expect(outcome.message ?? '').not.toMatch(/__filename|__dirname/);
    expect(outcome.name).not.toBe('ReferenceError');
  });

  it('the build copies src/git/scripts/*.sh into dist/git/scripts, executable, when the module still uses the script', () => {
    const source = readFileSync(branchManagerSrc, 'utf8');
    if (!source.includes('worktree-setup.sh')) {
      // Fix took the "inline the git calls" route: no script to ship.
      return;
    }

    const root = join(tmp, 'build');
    mkdirSync(join(root, 'scripts'), { recursive: true });
    mkdirSync(join(root, 'src', 'git', 'scripts'), { recursive: true });
    copyFileSync(postbuildSrc, join(root, 'scripts', 'postbuild.mjs'));
    const script = join(root, 'src', 'git', 'scripts', 'worktree-setup.sh');
    writeFileSync(script, FAKE_SCRIPT);
    chmodSync(script, 0o755);

    // postbuild resolves its repo root from its own location, so it only
    // touches the temp tree.
    execFileSync(process.execPath, [join(root, 'scripts', 'postbuild.mjs')], {
      cwd: root,
      encoding: 'utf8',
    });

    const built = join(root, 'dist', 'git', 'scripts', 'worktree-setup.sh');
    expect(existsSync(built)).toBe(true);
    expect(statSync(built).mode & 0o111).not.toBe(0);
  });
});
