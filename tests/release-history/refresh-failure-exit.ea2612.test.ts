/**
 * ea2612 / g01-tools-release-4 — a failed release-history pipeline must not be
 * reported (or published) as a success.
 *
 * Spec:
 *  - tools/release-history/refresh.mjs: every required step must succeed; only
 *    the documented advisory exits (isAdvisoryExit: scan 2, drift-check 1) are
 *    non-fatal, and "any non-advisory step failure aborts the pipeline" with
 *    overall FAIL and exit 1. A step that did not exit 0 because it was killed
 *    (spawnSync timeout or a signal: status null) did not succeed.
 *  - scripts/release-history-refresh.sh: since refresh.mjs filters advisories
 *    itself, its exit 1 means a required step failed. The wrapper must then
 *    report failure (non-zero exit) and must not publish chapters.
 *
 * Both are exercised black-box on copies inside a temp directory, with every
 * pipeline step replaced by a stub, so no real pipeline step, database or
 * publish ever runs. (The wrapper hard-codes /tmp/publish-output.log for the
 * publish step's log; only the stub publish writes there.)
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const RH_DIR = join(REPO, 'tools/release-history');
const REFRESH = join(RH_DIR, 'refresh.mjs');
const WRAPPER = join(REPO, 'scripts/release-history-refresh.sh');

const OK_STUB = 'process.exit(0);\n';
// Dies by its own SIGTERM, which is what a spawnSync timeout kill looks like to
// the parent: status null, signal 'SIGTERM'.
const KILLED_STUB = "process.kill(process.pid, 'SIGTERM');\nsetTimeout(() => {}, 10000);\n";

/** Step scripts refresh.mjs runs (parsed from its STEPS table) plus publish.mjs. */
function stepScripts(): string[] {
  const src = readFileSync(REFRESH, 'utf8');
  const names = [...src.matchAll(/script:\s*'([^']+\.mjs)'/g)].map((m) => m[1]);
  return [...new Set([...names, 'publish.mjs'])];
}

/** Copy tools/release-history/*.mjs into <root>/tools/release-history, then stub every step. */
function stageRefresh(root: string, killed: string | null): string {
  const dest = join(root, 'tools/release-history');
  mkdirSync(dest, { recursive: true });
  for (const f of readdirSync(RH_DIR)) {
    if (f.endsWith('.mjs') && statSync(join(RH_DIR, f)).isFile()) copyFileSync(join(RH_DIR, f), join(dest, f));
  }
  for (const s of stepScripts()) writeFileSync(join(dest, s), s === killed ? KILLED_STUB : OK_STUB);
  if (existsSync(join(REPO, 'node_modules'))) symlinkSync(join(REPO, 'node_modules'), join(root, 'node_modules'), 'dir');
  return join(dest, 'refresh.mjs');
}

function runRefresh(script: string, cwd: string) {
  const r = spawnSync(process.execPath, [script, '--quiet'], { cwd, encoding: 'utf8', timeout: 120_000 });
  let report: { overall?: string; steps?: Record<string, { ok?: boolean }> } = {};
  try {
    report = JSON.parse(r.stdout);
  } catch {
    /* leave empty; the assertions below show stdout */
  }
  return { ...r, report };
}

/** Copy the wrapper into <root>/scripts and stub the three node tools it calls. */
function stageWrapper(root: string, refreshExit: number): { script: string; publishMarker: string } {
  mkdirSync(join(root, 'scripts'), { recursive: true });
  const rh = join(root, 'tools/release-history');
  mkdirSync(rh, { recursive: true });
  const script = join(root, 'scripts/release-history-refresh.sh');
  copyFileSync(WRAPPER, script);
  const publishMarker = join(root, 'publish-was-called');
  writeFileSync(join(rh, 'refresh.mjs'), `process.exit(${refreshExit});\n`);
  writeFileSync(
    join(rh, 'publish.mjs'),
    `import { writeFileSync } from 'node:fs';\nwriteFileSync(${JSON.stringify(publishMarker)}, 'x');\n`,
  );
  writeFileSync(join(rh, 'regen-history-md.mjs'), OK_STUB);
  return { script, publishMarker };
}

function runWrapper(script: string, cwd: string) {
  return spawnSync('bash', [script], {
    cwd,
    encoding: 'utf8',
    timeout: 60_000,
    env: {
      ...process.env,
      RH_POSTGRES_URL: 'postgresql://stub:stub@127.0.0.1:1/stub',
      RH_ENV_FALLBACK: '',
    },
  });
}

describe.skipIf(process.platform === 'win32')('g01-tools-release-4: refresh failure reporting', () => {
  let root: string;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'ea2612-rh-refresh-'));
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  describe('refresh.mjs', () => {
    it('control: every step exits 0 -> overall PASS, exit 0', () => {
      const r = runRefresh(stageRefresh(root, null), root);
      expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
      expect(r.report.overall).toBe('PASS');
    });

    it('runs when invoked through a symlinked path (macOS tmpdir lives behind /var -> /private/var)', () => {
      const script = stageRefresh(root, null);
      const link = `${root}-link`;
      symlinkSync(root, link, 'dir');
      try {
        const r = runRefresh(join(link, 'tools/release-history/refresh.mjs'), link);
        expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
        expect(r.report.overall, r.stdout).toBe('PASS');
      } finally {
        rmSync(link, { force: true });
      }
      expect(existsSync(script)).toBe(true);
    });

    it('a required step killed by a signal (status null) fails the pipeline', () => {
      const r = runRefresh(stageRefresh(root, 'ingest.mjs'), root);
      expect(r.report.overall, r.stdout).toBe('FAIL');
      expect(r.report.steps?.ingest?.ok).toBe(false);
      expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
    });
  });

  describe('scripts/release-history-refresh.sh', () => {
    it('control: refresh.mjs exit 0 -> wrapper exit 0 and chapters are published', () => {
      const { script, publishMarker } = stageWrapper(root, 0);
      const r = runWrapper(script, root);
      expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
      expect(existsSync(publishMarker)).toBe(true);
    });

    it('refresh.mjs exit 1 (a required step failed) -> wrapper fails and does not publish', () => {
      const { script, publishMarker } = stageWrapper(root, 1);
      const r = runWrapper(script, root);
      expect(r.status, `${r.stdout}\n${r.stderr}`).not.toBe(0);
      expect(existsSync(publishMarker)).toBe(false);
    });
  });
});
