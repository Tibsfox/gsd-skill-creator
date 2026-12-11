import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync, readdirSync, symlinkSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

const HOOK = join(__dirname, 'cue-memory-inject.cjs');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const lib = require(HOOK);

let dir: string;
let cues: string;
let n = 0;

function run(payload: Record<string, unknown>, raw?: string, extraEnv: Record<string, string> = {}) {
  // SC_CUE_LOG is cleared so that a developer's own setting never sends test lines to a real log.
  const env: Record<string, string | undefined> = { ...process.env, SC_CUES_FILE: cues, CLAUDE_PROJECT_DIR: dir, SC_CUE_STATE_DIR: join(dir, 'state'), ...extraEnv };
  if (!('SC_CUE_LOG' in extraEnv)) delete env.SC_CUE_LOG;
  const r = spawnSync(process.execPath, [HOOK], {
    input: raw ?? JSON.stringify(payload),
    env,
    encoding: 'utf8',
    timeout: 10000,
  });
  return { code: r.status, out: r.stdout, ctx: r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext as string : '' };
}

const pre = (tool: string, tool_input: Record<string, unknown>, session_id = 'sess' + n) =>
  ({ hook_event_name: 'PreToolUse', tool_name: tool, tool_input, session_id, cwd: dir });

const LOADER = {
  id: 'loader-context',
  cue: [{ kind: 'path', when: 'src/**/*store*.ts' }, { kind: 'symbol', when: 'node:fs' }],
  fact: 'Call ensureAllowed() before fs access.',
  why: 'the audit test fails otherwise',
  delivery: 'inject',
};
const INSTALL = { id: 'install-force', cue: [{ kind: 'symbol', when: 'install.cjs --force' }], fact: 'Run npm run render:claude-md after.', delivery: 'inject' };

beforeEach(() => {
  n++;
  dir = mkdtempSync(join(tmpdir(), 'cue-hook-'));
  cues = join(dir, 'cues.json');
  writeFileSync(cues, JSON.stringify([LOADER, INSTALL]));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('cue-memory-inject hook', () => {
  it('passes a syntax check', () => {
    expect(spawnSync(process.execPath, ['--check', HOOK]).status).toBe(0);
  });

  it('fires when every condition of a record matches (path AND symbol)', () => {
    const r = run(pre('Edit', { file_path: join(dir, 'src/memory/file-store.ts'), old_string: 'a', new_string: "import fs from 'node:fs';" }));
    expect(r.code).toBe(0);
    expect(r.ctx).toContain('[loader-context] Call ensureAllowed() before fs access. (why: the audit test fails otherwise)');
    expect(JSON.parse(r.out).hookSpecificOutput.hookEventName).toBe('PreToolUse');
  });

  it('stays silent when only one of the AND conditions matches', () => {
    expect(run(pre('Edit', { file_path: 'src/memory/file-store.ts', new_string: 'x' })).out).toBe('');
    expect(run(pre('Edit', { file_path: 'src/other.ts', new_string: 'node:fs' })).out).toBe('');
  });

  it('fires a symbol cue from a Bash command', () => {
    expect(run(pre('Bash', { command: 'node project-claude/install.cjs --force' })).ctx).toContain('[install-force]');
  });

  it('matches a path cue against path tokens in a Bash command', () => {
    writeFileSync(cues, JSON.stringify([{ id: 'p', cue: [{ kind: 'path', when: 'docs/*.md' }], fact: 'f', delivery: 'inject' }]));
    expect(run(pre('Bash', { command: 'cat ./docs/dream.md | head' })).ctx).toContain('[p] f');
  });

  it('delivers a record once per session and re-arms on SessionStart', () => {
    const p = pre('Bash', { command: 'node install.cjs --force' }, 'once-' + n);
    expect(run(p).ctx).toContain('[install-force]');
    expect(run(p).out).toBe('');
    expect(run({ ...p, tool_input: { command: 'x' }, hook_event_name: 'SessionStart', source: 'compact' }).out).toBe('');
    expect(run(p).ctx).toContain('[install-force]');
  });

  it('fires event cues on SessionStart only', () => {
    writeFileSync(cues, JSON.stringify([{ id: 'ev', cue: [{ kind: 'event', when: 'SessionStart' }], fact: 'hello', delivery: 'inject' }]));
    const r = run({ hook_event_name: 'SessionStart', session_id: 'ev' + n, cwd: dir });
    expect(r.ctx).toContain('[ev] hello');
    expect(JSON.parse(r.out).hookSpecificOutput.hookEventName).toBe('SessionStart');
    expect(run(pre('Bash', { command: 'ls' })).out).toBe('');
  });

  it('ignores records that are not delivery inject, disabled, expired or malformed', () => {
    writeFileSync(cues, JSON.stringify([
      { ...INSTALL, id: 'a', delivery: 'index-line' },
      { ...INSTALL, id: 'b', enabled: false },
      { ...INSTALL, id: 'c', expires: '2000-01-01' },
      { ...INSTALL, id: 'bad id!' },
      { ...INSTALL, id: 'd', cue: [] },
      { ...INSTALL, id: 'e', cue: [{ kind: 'semantic', when: 'x' }] },
      { ...INSTALL, id: 'f', fact: '' },
    ]));
    expect(run(pre('Bash', { command: 'install.cjs --force' })).out).toBe('');
  });

  it('accepts the { cues: [...] } form', () => {
    writeFileSync(cues, JSON.stringify({ cues: [INSTALL] }));
    expect(run(pre('Bash', { command: 'install.cjs --force' })).ctx).toContain('[install-force]');
  });

  it('exits 0 silently on a missing or malformed registry or bad stdin', () => {
    rmSync(cues);
    expect(run(pre('Bash', { command: 'install.cjs --force' }))).toMatchObject({ code: 0, out: '' });
    writeFileSync(cues, '{not json');
    expect(run(pre('Bash', { command: 'install.cjs --force' }))).toMatchObject({ code: 0, out: '' });
    expect(run({}, 'garbage')).toMatchObject({ code: 0, out: '' });
    expect(run({}, '')).toMatchObject({ code: 0, out: '' });
  });

  it('caps per-call deliveries and fact length, and strips control characters', () => {
    const many = Array.from({ length: 6 }, (_, i) => ({ id: 'm' + i, cue: [{ kind: 'symbol', when: 'go' }], fact: 'x'.repeat(500) + '\u0007\u202e', delivery: 'inject' }));
    writeFileSync(cues, JSON.stringify(many));
    const ctx = run(pre('Bash', { command: 'go' })).ctx;
    expect(ctx.split('\n').filter((l) => l.startsWith('- [')).length).toBe(3);
    expect(ctx).not.toMatch(/[\u0007\u202e]/);
    expect(ctx.split('\n')[1].length).toBeLessThan(330);
  });

  it('reads the default registry from ~/.claude/projects/<slug>/memory/cues.json', () => {
    const home = join(dir, 'home');
    const proj = join(dir, 'my proj');
    mkdirSync(proj, { recursive: true });
    const slug = proj.replace(/[^A-Za-z0-9]/g, '-');
    const mem = join(home, '.claude', 'projects', slug, 'memory');
    mkdirSync(mem, { recursive: true });
    writeFileSync(join(mem, 'cues.json'), JSON.stringify([INSTALL]));
    const env: Record<string, string | undefined> = { ...process.env, HOME: home, USERPROFILE: home, CLAUDE_PROJECT_DIR: proj, SC_CUE_STATE_DIR: join(dir, 'state') };
    delete env.SC_CUES_FILE;
    const r = spawnSync(process.execPath, [HOOK], {
      input: JSON.stringify({ ...pre('Bash', { command: 'install.cjs --force' }), cwd: proj }),
      env: env as NodeJS.ProcessEnv, encoding: 'utf8', timeout: 10000,
    });
    expect(r.stdout).toContain('[install-force]');
  });

  it('honours unless globs and pipe-separated event cues', () => {
    writeFileSync(cues, JSON.stringify([{ id: 'u', cue: [
      { kind: 'event', when: 'PreToolUse:Edit|PreToolUse:Write' },
      { kind: 'path', when: 'src/**/*store*.ts', unless: ['**/*.test.ts'] },
    ], fact: 'f', delivery: 'inject' }]));
    expect(run(pre('Edit', { file_path: 'src/a/x-store.test.ts' })).out).toBe('');
    expect(run(pre('Bash', { command: 'cat src/a/x-store.ts' })).out).toBe('');
    expect(run(pre('Write', { file_path: 'src/a/x-store.ts', content: '' })).ctx).toContain('[u] f');
  });

  it('keeps a separate delivered set per sub-agent', () => {
    const p = pre('Bash', { command: 'install.cjs --force' }, 'agents-' + n);
    expect(run(p).ctx).toContain('[install-force]');
    expect(run({ ...p, agent_id: 'sub1' }).ctx).toContain('[install-force]');
    expect(run({ ...p, agent_id: 'sub1' }).out).toBe('');
  });

  it('globs: ** spans directories, * stays in one segment, bare names match basenames', () => {
    expect(lib.globMatcher('src/**/*.ts').test('src/a/b/c.ts')).toBe(true);
    expect(lib.globMatcher('src/**/*.ts').test('src/c.ts')).toBe(true);
    expect(lib.globMatcher('src/*.ts').test('src/a/c.ts')).toBe(false);
    const alt = lib.globMatcher('src/**/*{loader,store}*.ts');
    expect(alt.test('src/memory/file-store.ts')).toBe(true);
    expect(alt.test('src/x/skill-loader.ts')).toBe(true);
    expect(alt.test('src/x/other.ts')).toBe(false);
    expect(lib.globMatcher('src/{a').test('src/{a')).toBe(false);
    expect(lib.cueFires({ kind: 'path', when: '*.md' }, 'PreToolUse', 'Read', { paths: ['docs/x.md'], text: '' })).toBe(true);
  });

  // Bounds on one match: a very long candidate is skipped and a glob with more than 8 wildcards never matches.
  it('bounds glob matching: long candidates and wildcard-heavy globs do not match', () => {
    const long = 'src/' + 'a'.repeat(600) + '.md';
    expect(lib.cueFires({ kind: 'path', when: '**/*.md' }, 'PreToolUse', 'Read', { paths: [long], text: '' })).toBe(false);
    expect(lib.cueFires({ kind: 'path', when: '**/*.md' }, 'PreToolUse', 'Read', { paths: ['src/' + 'a'.repeat(100) + '.md'], text: '' })).toBe(true);
    // A glob that made the earlier regular expression take 20 seconds (four wildcards on 512 characters)
    // is answered at once: the matcher does not backtrack.
    const run512 = 'a'.repeat(511) + 'c';
    const t0 = Date.now();
    expect(lib.globMatcher('*a*a*a*a*a*a*a*a*b').test(run512)).toBe(false);
    expect(lib.globMatcher('**a**a**a**a**a**a**b').test(run512)).toBe(false);
    expect(lib.globMatcher('*a*a*a*a*a*a*a*a*c').test(run512)).toBe(true);
    expect(Date.now() - t0).toBeLessThan(5000);
    expect(lib.globMatcher('a'.repeat(301)).test('a'.repeat(301))).toBe(false); // glob over the length cap
    expect(lib.globMatcher('{' + Array(70).fill('a').join(',') + '}').test('a')).toBe(false); // too many alternatives
  });

  it('matches like an anchored pattern: zero-width wildcards, **/ at any depth, nested braces', () => {
    expect(lib.globMatcher('**/x.md').test('x.md')).toBe(true);
    expect(lib.globMatcher('**/x.md').test('a/b/x.md')).toBe(true);
    expect(lib.globMatcher('**/x.md').test('ax.md')).toBe(false);
    expect(lib.globMatcher('a/**').test('a/')).toBe(true);
    expect(lib.globMatcher('a/**').test('a')).toBe(false);
    expect(lib.globMatcher('a?c').test('a/c')).toBe(false);
    expect(lib.globMatcher('a*c').test('ac')).toBe(true);
    expect(lib.globMatcher('{a,b{c,d}}.ts').test('bd.ts')).toBe(true);
    expect(lib.globMatcher('{a,b{c,d}}.ts').test('b.ts')).toBe(false);
    expect(lib.globMatcher('x}y').test('x}y')).toBe(true);
    expect(lib.globMatcher('a.b').test('axb')).toBe(false);
  });

  it.skipIf(process.platform === 'win32')('does not read or write delivered state through a symlinked state directory', () => {
    const real = join(dir, 'elsewhere');
    mkdirSync(real, { recursive: true });
    const link = join(dir, 'state-link');
    symlinkSync(real, link);
    const p = pre('Bash', { command: 'install.cjs --force' }, 'symlink-' + n);
    expect(run(p, undefined, { SC_CUE_STATE_DIR: link }).ctx).toContain('[install-force]');
    expect(readdirSync(real)).toEqual([]);
    // With no usable state the fact is delivered again: the hook errs toward injecting.
    expect(run(p, undefined, { SC_CUE_STATE_DIR: link }).ctx).toContain('[install-force]');
  });

  // Spec: the hook header ("Injection log"). One line per injection, ids and counts only.
  describe('injection log', () => {
    const lines = (f: string) => readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l));

    it('appends one line per injection with ids and counts, never the fact text', () => {
      writeFileSync(cues, JSON.stringify([INSTALL]));
      const log = join(dir, 'log', 'cue.jsonl');
      const r = run(pre('Bash', { command: 'node project-claude/install.cjs --force' }, 'log-' + n), undefined, { SC_CUE_LOG: log });
      expect(r.ctx).toContain('[install-force]');
      const got = lines(log);
      expect(got).toHaveLength(1);
      expect(got[0]).toMatchObject({ event: 'PreToolUse', tool: 'Bash', session: 'log-' + n, agent: false, ids: ['install-force'], chars: r.ctx.length });
      expect(Number.isNaN(Date.parse(got[0].t))).toBe(false);
      expect(readFileSync(log, 'utf8')).not.toContain('render:claude-md');
    });

    it('writes nothing when no cue fires or the record was already delivered', () => {
      writeFileSync(cues, JSON.stringify([INSTALL]));
      const log = join(dir, 'cue.jsonl');
      expect(run(pre('Bash', { command: 'ls' }, 'quiet-' + n), undefined, { SC_CUE_LOG: log }).out).toBe('');
      expect(existsSync(log)).toBe(false);
      const p = pre('Bash', { command: 'install.cjs --force' }, 'twice-' + n);
      run(p, undefined, { SC_CUE_LOG: log });
      run(p, undefined, { SC_CUE_LOG: log });
      expect(lines(log)).toHaveLength(1);
    });

    it('uses <project>/.planning/memory by default, and only where .planning exists', () => {
      writeFileSync(cues, JSON.stringify([INSTALL]));
      const p = pre('Bash', { command: 'install.cjs --force' }, 'default-' + n);
      expect(run(p).ctx).toContain('[install-force]');
      expect(existsSync(join(dir, '.planning'))).toBe(false);
      mkdirSync(join(dir, '.planning'));
      expect(run({ ...p, session_id: 'default2-' + n }).ctx).toContain('[install-force]');
      expect(lines(join(dir, '.planning', 'memory', 'cue-inject.jsonl'))).toHaveLength(1);
      expect(lib.logPath({ cwd: dir })).toBe(join(dir, '.planning', 'memory', 'cue-inject.jsonl'));
    });

    it('still injects when the log cannot be written', () => {
      writeFileSync(cues, JSON.stringify([INSTALL]));
      const blocker = join(dir, 'a-file');
      writeFileSync(blocker, 'x');
      const r = run(pre('Bash', { command: 'install.cjs --force' }, 'blocked-' + n), undefined, { SC_CUE_LOG: join(blocker, 'sub', 'cue.jsonl') });
      expect(r.code).toBe(0);
      expect(r.ctx).toContain('[install-force]');
    });
  });
});
