/**
 * a01-cli-1 (ea2612): pic2html and retro must not hand an argv-derived value to
 * a shell. The expected behaviour is the finding's contract: each external
 * program is spawned in argv form (no shell), the user value travels as one
 * argv element, and retro rejects a --since that is not a ref before any
 * `git log` runs.
 *
 * child_process is mocked, so nothing is executed. Both module specifiers are
 * mocked because pic2html imports 'child_process' dynamically and retro imports
 * 'node:child_process' statically.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const cp = vi.hoisted(() => {
  // A ref containing ';' is not a valid git ref: any git query that validates
  // it (rev-parse, cat-file, ...) fails, as real git would. log and diff calls
  // and everything else "succeed" with empty output.
  const looksLikeInvalidRevParse = (parts: unknown[]): boolean => {
    const flat = parts.map((x) => (Array.isArray(x) ? x.join(' ') : String(x ?? ''))).join(' ');
    if (!flat.includes(';')) return false;
    return !/\b(log|diff)\b/.test(flat);
  };
  return {
    execSync: vi.fn((cmd: unknown, _opts?: unknown) => {
      if (looksLikeInvalidRevParse([cmd])) throw new Error('fatal: not a valid ref');
      return '';
    }),
    execFileSync: vi.fn((file: unknown, args?: unknown, _opts?: unknown) => {
      if (looksLikeInvalidRevParse([file, args])) throw new Error('fatal: not a valid ref');
      return '';
    }),
    spawnSync: vi.fn((file: unknown, args?: unknown, _opts?: unknown) => {
      const bad = looksLikeInvalidRevParse([file, args]);
      return { pid: 0, status: bad ? 128 : 0, signal: null, stdout: '', stderr: '', output: [null, '', ''] };
    }),
  };
});

vi.mock('node:child_process', async (importOriginal) => {
  const orig = (await importOriginal()) as Record<string, unknown>;
  const over = { execSync: cp.execSync, execFileSync: cp.execFileSync, spawnSync: cp.spawnSync };
  return { ...orig, ...over, default: { ...(orig.default as object), ...over } };
});
vi.mock('child_process', async (importOriginal) => {
  const orig = (await importOriginal()) as Record<string, unknown>;
  const over = { execSync: cp.execSync, execFileSync: cp.execFileSync, spawnSync: cp.spawnSync };
  return { ...orig, ...over, default: { ...(orig.default as object), ...over } };
});

vi.mock('@clack/prompts', () => {
  const spinner = () => ({ start: vi.fn(), stop: vi.fn(), message: vi.fn() });
  const log = { error: vi.fn(), warn: vi.fn(), info: vi.fn(), message: vi.fn(), success: vi.fn(), step: vi.fn() };
  return { intro: vi.fn(), outro: vi.fn(), cancel: vi.fn(), note: vi.fn(), spinner, log };
});

import { pic2html } from './pic2html.js';
import { collectGitMetrics, retroCommand } from './retro.js';

interface SpawnRecord {
  kind: 'shell' | 'argv';
  file: string;
  argv: string[];
  opts: Record<string, unknown> | undefined;
}

function spawnRecords(): SpawnRecord[] {
  const out: SpawnRecord[] = [];
  for (const c of cp.execSync.mock.calls) {
    out.push({ kind: 'shell', file: String(c[0]), argv: [], opts: c[1] as Record<string, unknown> | undefined });
  }
  for (const fn of [cp.execFileSync, cp.spawnSync]) {
    for (const c of fn.mock.calls) {
      const argv = Array.isArray(c[1]) ? (c[1] as unknown[]).map(String) : [];
      const opts = (Array.isArray(c[1]) ? c[2] : c[1]) as Record<string, unknown> | undefined;
      out.push({ kind: 'argv', file: String(c[0]), argv, opts });
    }
  }
  return out;
}

function expectNoShellCarrying(value: string): void {
  for (const rec of spawnRecords()) {
    if (rec.kind === 'shell') {
      expect(rec.file.includes(value), `shell command string carries the value: ${rec.file}`).toBe(false);
    } else {
      expect(Boolean(rec.opts && rec.opts.shell), `argv spawn of ${rec.file} with shell:true`).toBe(false);
    }
  }
}

const IMG_OPTS = { size: 8, grayscale: false, levels: 16, bg: 'white' };

describe('a01-cli-1: no shell interpolation of argv-derived values', () => {
  let tmpRoot: string;

  beforeEach(() => {
    tmpRoot = mkdtempSync(join(tmpdir(), 'ea2612-shell-argv-'));
    cp.execSync.mockClear();
    cp.execFileSync.mockClear();
    cp.spawnSync.mockClear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(process, 'exit').mockImplementation((() => {
      throw new Error('process.exit called');
    }) as never);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    rmSync(tmpRoot, { recursive: true, force: true });
  });

  async function runPic2html(imagePath: string): Promise<void> {
    writeFileSync(imagePath, Buffer.from([0x89, 0x50, 0x4e, 0x47]));
    // No pixel file is ever produced under the mock, so the call rejects
    // whatever the implementation; only the recorded spawns matter here.
    await pic2html(imagePath, { ...IMG_OPTS, output: join(tmpRoot, 'out.html') }).catch(() => undefined);
  }

  it('control: pic2html spawns a decoder for an ordinary .png path', async () => {
    const imagePath = join(tmpRoot, 'plain.png');
    await runPic2html(imagePath);
    const mentions = spawnRecords().some(
      (r) => r.file.includes('plain.png') || r.argv.some((a) => a.includes('plain.png')),
    );
    expect(mentions).toBe(true);
  });

  it('pic2html passes an image path containing $( ) and a backtick as one argv element, never through a shell', async () => {
    const name = 'a$(touch pwned)\`id\`.png';
    const imagePath = join(tmpRoot, name);
    await runPic2html(imagePath);

    expectNoShellCarrying(name);
    const argvHit = spawnRecords().some(
      (r) => r.kind === 'argv' && r.argv.some((a) => a === imagePath || a === resolve(imagePath)),
    );
    expect(argvHit, 'expected an argv-form spawn holding the image path as one element').toBe(true);
  });

  it('control: collectGitMetrics runs git for an ordinary --since', () => {
    collectGitMetrics({ since: 'abc123', name: 'n', version: 'v' });
    const mentions = spawnRecords().some(
      (r) => r.file.includes('abc123') || r.argv.some((a) => a.includes('abc123')),
    );
    expect(mentions).toBe(true);
  });

  it('collectGitMetrics never hands a --since containing ";" to a shell', () => {
    const since = 'HEAD~1; touch pwned #';
    try {
      collectGitMetrics({ since, name: 'n', version: 'v' });
    } catch {
      // Rejecting an invalid ref is an acceptable outcome.
    }
    expectNoShellCarrying(since);
    // Any git log that did run must carry the range as exactly one element.
    for (const r of spawnRecords()) {
      if (r.kind === 'argv' && r.file === 'git' && r.argv.includes('log')) {
        const holders = r.argv.filter((a) => a.includes(since));
        expect(holders.length).toBe(1);
      }
    }
  });

  it('retro milestone with a --since that is not a ref exits non-zero before any git log', async () => {
    const code = await retroCommand([
      'milestone',
      '--since',
      'HEAD; touch pwned #',
      '--out',
      join(tmpRoot, 'RETROSPECTIVE.md'),
      '--sessions',
      join(tmpRoot, 'sessions.jsonl'),
      '--json',
    ]);
    expect(code).not.toBe(0);
    const gitLog = spawnRecords().some((r) =>
      r.kind === 'shell'
        ? /\bgit\s+log\b/.test(r.file)
        : r.file === 'git' && r.argv.includes('log'),
    );
    expect(gitLog, 'git log ran for an invalid --since').toBe(false);
  });
});
