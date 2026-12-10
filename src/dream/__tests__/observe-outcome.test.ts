/**
 * Item 15 of .planning/dream-wiki/notes/improvements-2026-12-10.md:
 * `observe.mjs end [success|failure|neutral|auto]` records an outcome in the
 * final meta. Runs the script in temp dirs only (OBSERVE_SESSIONS_DIR and
 * OBSERVE_REPO_ROOT), never against the real .planning/sessions.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { spawnSync, execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, readdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const SCRIPT = resolve(__dirname, '../../../tools/session-retro/observe.mjs');
const dirs: string[] = [];
afterEach(() => { for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true }); });

function tmp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  dirs.push(d);
  return d;
}

function gitRepo(): string {
  const repo = tmp('observe-repo-');
  const g = (...a: string[]) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...a], { cwd: repo, stdio: 'ignore' });
  g('init', '-q');
  writeFileSync(join(repo, 'a.txt'), 'a\n');
  g('add', 'a.txt');
  g('commit', '-q', '-m', 'first');
  return repo;
}

function commit(repo: string, file: string): void {
  writeFileSync(join(repo, file), file + '\n');
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', 'add', file], { cwd: repo, stdio: 'ignore' });
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', 'add ' + file], { cwd: repo, stdio: 'ignore' });
}

function run(sessions: string, repo: string, ...args: string[]) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { env: { ...process.env, OBSERVE_SESSIONS_DIR: sessions, OBSERVE_REPO_ROOT: repo }, encoding: 'utf8' });
}

function finalMeta(sessions: string): Record<string, unknown> {
  const f = readdirSync(sessions).filter((n) => n.endsWith('.meta.json') && n !== 'current.meta.json');
  expect(f).toHaveLength(1);
  return JSON.parse(readFileSync(join(sessions, f[0]), 'utf8'));
}

describe('observe.mjs end outcome', () => {
  it('auto: commits landed since started_commit -> success, with the evidence', () => {
    const repo = gitRepo(), sessions = tmp('observe-s-');
    expect(run(sessions, repo, 'start', 'm').status).toBe(0);
    commit(repo, 'b.txt');
    writeFileSync(join(repo, 'a.txt'), 'changed\n');
    expect(run(sessions, repo, 'end', 'auto').status).toBe(0);
    const m = finalMeta(sessions);
    expect(m.outcome).toBe('success');
    expect(m.outcome_source).toBe('auto');
    expect(m.outcome_evidence).toEqual({ commits: 1, uncommitted_changes: true });
  });

  it('auto: nothing landed -> neutral', () => {
    const repo = gitRepo(), sessions = tmp('observe-s-');
    run(sessions, repo, 'start', 'm');
    expect(run(sessions, repo, 'end', 'auto').status).toBe(0);
    const m = finalMeta(sessions);
    expect(m.outcome).toBe('neutral');
    expect(m.outcome_evidence).toEqual({ commits: 0, uncommitted_changes: false });
  });

  it('auto without git writes no outcome', () => {
    const notRepo = tmp('observe-nogit-'), sessions = tmp('observe-s-');
    run(sessions, notRepo, 'start', 'm');
    expect(run(sessions, notRepo, 'end', 'auto').status).toBe(0);
    expect(finalMeta(sessions)).not.toHaveProperty('outcome');
  });

  it('an explicit outcome is recorded as the operator\'s; omitted records none', () => {
    const repo = gitRepo();
    const s1 = tmp('observe-s-');
    run(s1, repo, 'start', 'm');
    expect(run(s1, repo, 'end', 'failure').status).toBe(0);
    expect(finalMeta(s1)).toMatchObject({ outcome: 'failure', outcome_source: 'operator' });
    const s2 = tmp('observe-s-');
    run(s2, repo, 'start', 'm');
    expect(run(s2, repo, 'end').status).toBe(0);
    const m = finalMeta(s2);
    expect(m).not.toHaveProperty('outcome');
    expect(m).not.toHaveProperty('outcome_source');
  });

  it('rejects an unknown outcome before archiving anything', () => {
    const repo = gitRepo(), sessions = tmp('observe-s-');
    run(sessions, repo, 'start', 'm');
    const r = run(sessions, repo, 'end', 'great');
    expect(r.status).not.toBe(0);
    expect(existsSync(join(sessions, 'current.jsonl'))).toBe(true);
    expect(existsSync(join(sessions, 'current.meta.json'))).toBe(true);
  });
});
