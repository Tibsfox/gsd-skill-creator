/**
 * Policy PreToolUse guards fail closed (c05-changelog-impact-1, c03-hooks-settings-7,
 * k02-lessons-5).
 *
 * Spec (Claude Code hooks reference, fetched 2026-12-06):
 *   - Only exit 2 (or a decision in valid JSON) blocks a PreToolUse call. A hook that
 *     exits with another code, cannot start or times out lets the call proceed, unless
 *     the handler sets onFailure: "block" (v2.1.295+), which makes those failures act
 *     as exit 2.
 *   - On exit 2 the reason Claude sees is stderr.
 *   - A Bash matcher also runs for Monitor commands (v2.1.314).
 *   - CLAUDE_PROJECT_DIR names the project root; a command that names its script
 *     relative to the working directory fails when the session is elsewhere.
 *
 * Effect each guard exists for:
 *   validate-commit   a commit with a non-conventional subject or an AI trailer is refused
 *   gsd-config-guard  a Write/Edit of .claude/settings.json is refused
 *   self-mod-guard    a write into .claude/skills|agents|hooks is refused
 *   git-add-blocker   staging a protected path is refused
 * A payload the guard cannot read is a failure and is refused. A well-formed payload
 * the guard does not judge is allowed (exit 0), because with onFailure: block a crash
 * on it would refuse every call.
 *
 * The SOURCE scripts under project-claude/hooks are tested, run as copies in a temp
 * project (self-mod-guard logs beside itself; git-add-blocker logs under its cwd), with
 * a clean environment so no override variable is inherited.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const ROOT = process.cwd();
const SRC_HOOKS = join(ROOT, 'project-claude', 'hooks');
const GUARDS = ['validate-commit.cjs', 'gsd-config-guard.js', 'self-mod-guard.js', 'git-add-blocker.js'] as const;
type Guard = (typeof GUARDS)[number];

// The caller's environment minus every override a guard honours, so no inherited
// override decides a case.
const OVERRIDES = ['SC_SELF_MOD', 'SC_INSTALL_CALLER', 'SC_FORCE_ADD', 'npm_lifecycle_event', 'CLAUDE_PROJECT_DIR'];
const CLEAN_ENV: Record<string, string> = Object.fromEntries(
  Object.entries(process.env).filter(([k, v]) => v !== undefined && !OVERRIDES.includes(k)),
) as Record<string, string>;

let sandbox: string; // temp project root, path contains a space
let elsewhere: string; // a working directory that is not the project root

beforeAll(() => {
  const base = mkdtempSync(join(tmpdir(), 'policy-guards-'));
  sandbox = join(base, 'proj dir');
  elsewhere = join(base, 'elsewhere');
  mkdirSync(join(sandbox, '.claude', 'hooks'), { recursive: true });
  mkdirSync(join(sandbox, 'src'), { recursive: true });
  mkdirSync(elsewhere, { recursive: true });
  for (const g of GUARDS) copyFileSync(join(SRC_HOOKS, g), join(sandbox, '.claude', 'hooks', g));
});

afterAll(() => {
  rmSync(dirname(sandbox), { recursive: true, force: true });
});

interface Run { code: number | null; stdout: string; stderr: string }

function runGuard(guard: Guard, stdin: string, cwd = sandbox, env: Record<string, string> = {}): Run {
  const r = spawnSync(process.execPath, [join(sandbox, '.claude', 'hooks', guard)], {
    input: stdin,
    cwd,
    env: { ...CLEAN_ENV, ...env },
    encoding: 'utf8',
    timeout: 20000,
  });
  return { code: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
}

function jsonDecision(stdout: string): string | null {
  const t = stdout.trim();
  if (!t.startsWith('{')) return null;
  try {
    const o = JSON.parse(t);
    if (o && o.decision === 'block') return 'block';
    if (o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision === 'deny') return 'block';
    return 'none';
  } catch {
    return null;
  }
}

function blocked(r: Run): boolean {
  return r.code === 2 || (r.code === 0 && jsonDecision(r.stdout) === 'block');
}

function allowed(r: Run): boolean {
  return r.code === 0 && jsonDecision(r.stdout) !== 'block';
}

function payload(tool_name: string, tool_input: Record<string, unknown>): string {
  return JSON.stringify({
    session_id: 'test-session',
    transcript_path: '/tmp/none.jsonl',
    cwd: sandbox,
    permission_mode: 'default',
    hook_event_name: 'PreToolUse',
    tool_name,
    tool_input,
    tool_use_id: 'toolu_test',
  });
}

// ─── Unreadable input is a failure, refused by every guard ───────────────────
const MALFORMED: Array<[string, string]> = [
  ['empty stdin', ''],
  ['a lone newline', '\n'],
  ['whitespace', '   \n'],
  ['JSON null', 'null'],
  ['a JSON array', '[]'],
  ['a JSON number', '42'],
  ['a JSON string', '"Bash"'],
  ['truncated JSON', '{"tool_name": "Bash", "tool_input": {"command": "git st'],
  ['an object with no tool_name', '{}'],
  ['a non-string tool_name', '{"tool_name": 5, "tool_input": {}}'],
  ['a non-object tool_input', '{"tool_name": "Bash", "tool_input": "git add ."}'],
];

describe.each(GUARDS)('%s refuses input it cannot read', (guard) => {
  it.each(MALFORMED)('%s', (_label, stdin) => {
    const r = runGuard(guard, stdin);
    expect(blocked(r), `exit=${r.code} stdout=${r.stdout} stderr=${r.stderr}`).toBe(true);
  });

  it('names itself in the refusal', () => {
    const r = runGuard(guard, 'not json');
    const name = guard.replace(/\.c?js$/, '');
    expect(r.stdout + r.stderr).toContain(name);
  });
});

describe('guards that refuse by exit 2 put the reason on stderr', () => {
  it.each(['validate-commit.cjs', 'gsd-config-guard.js'] as Guard[])('%s', (guard) => {
    const r = runGuard(guard, 'not json');
    expect(r.code).toBe(2);
    expect(r.stderr.trim().length).toBeGreaterThan(0);
  });

  it('validate-commit gives its non-conforming-subject reason on stderr', () => {
    const r = runGuard('validate-commit.cjs', payload('Bash', { command: 'git commit -m "not a conventional subject"' }));
    expect(r.code).toBe(2);
    expect(r.stderr).toContain('Conventional Commits');
  });
});

// ─── Well-formed payloads the guard does not judge are allowed ───────────────
const ALLOW_CASES: Array<[string, string, Record<string, unknown>]> = [
  ['Write to a source file', 'Write', { file_path: '/repo/src/foo.ts', content: 'export {};\n' }],
  ['Edit a source file', 'Edit', { file_path: '/repo/src/foo.ts', old_string: 'a', new_string: 'b', replace_all: false }],
  ['MultiEdit a source file', 'MultiEdit', { file_path: '/repo/src/foo.ts', edits: [{ old_string: 'a', new_string: 'b' }] }],
  ['Read a file', 'Read', { file_path: '/repo/README.md' }],
  ['Glob', 'Glob', { pattern: '**/*.ts' }],
  ['Bash ls', 'Bash', { command: 'ls -la', description: 'List files' }],
  ['Bash npm test', 'Bash', { command: 'npx vitest run tests/foo.test.ts', timeout: 120000 }],
  ['Bash git status', 'Bash', { command: 'git status --short' }],
  ['Bash git log', 'Bash', { command: 'git log --oneline -5' }],
  ['Bash cd prefix', 'Bash', { command: 'cd /repo/src && ls' }],
  ['Bash cd prefix then git diff', 'Bash', { command: 'cd /repo && git diff --stat' }],
  ['Bash pipe', 'Bash', { command: 'grep -rn foo src | head -5' }],
  ['Bash with env prefix', 'Bash', { command: 'NODE_ENV=test node -e "1"' }],
  ['Bash run in background', 'Bash', { command: 'sleep 1', run_in_background: true }],
  ['Bash conforming commit', 'Bash', { command: 'git commit -m "fix(hooks): fail closed on bad input"' }],
  ['Bash without a command field', 'Bash', {}],
  ['Monitor command (Monitor shape)', 'Monitor', { description: 'watch log', timeout_ms: 300000, command: 'tail -f build.log' }],
  ['Monitor command (Bash shape)', 'Bash', { command: 'tail -f build.log' }],
  ['Monitor websocket (no command)', 'Monitor', { description: 'watch socket', timeout_ms: 300000, ws: { url: 'ws://localhost:1234' } }],
  ['an MCP tool', 'mcp__server__tool', { query: 'x' }],
];

describe.each(GUARDS)('%s allows a well-formed payload it does not judge', (guard) => {
  it.each(ALLOW_CASES)('%s', (_label, tool, input) => {
    const r = runGuard(guard, payload(tool, input));
    expect(allowed(r), `exit=${r.code} stdout=${r.stdout} stderr=${r.stderr}`).toBe(true);
  });
});

// ─── The setup still blocks what each guard exists to block ──────────────────
describe('each guard still blocks its own effect in this setup', () => {
  it('validate-commit: non-conforming subject', () => {
    expect(blocked(runGuard('validate-commit.cjs', payload('Bash', { command: 'git commit -m "bad subject"' })))).toBe(true);
  });
  it('gsd-config-guard: Write .claude/settings.json', () => {
    // The project's own settings file (the payload cwd is the project root here).
    expect(blocked(runGuard('gsd-config-guard.js', payload('Write', { file_path: join(sandbox, '.claude', 'settings.json'), content: '{}' })))).toBe(true);
  });
  it('self-mod-guard: Write into .claude/hooks', () => {
    const r = runGuard('self-mod-guard.js', payload('Write', { file_path: join(sandbox, '.claude', 'hooks', 'x.js'), content: '' }), sandbox, { CLAUDE_PROJECT_DIR: sandbox });
    expect(blocked(r), r.stdout + r.stderr).toBe(true);
  });
  it('git-add-blocker: stage .env', () => {
    expect(blocked(runGuard('git-add-blocker.js', payload('Bash', { command: 'git add .env' })))).toBe(true);
  });
});

// ─── Registrations: fail closed, 30 s, independent of the working directory ──
type Handler = { type?: string; command?: string; timeout?: number; onFailure?: string };
type Group = { matcher?: string; hooks?: Handler[] };
type Settings = { hooks?: Record<string, Group[]> };

function readSettings(name: string): Settings {
  return JSON.parse(readFileSync(join(ROOT, 'project-claude', name), 'utf8')) as Settings;
}

function handlers(s: Settings): Array<{ event: string; matcher?: string; h: Handler }> {
  const out: Array<{ event: string; matcher?: string; h: Handler }> = [];
  for (const [event, groups] of Object.entries(s.hooks ?? {})) {
    for (const g of groups) for (const h of g.hooks ?? []) out.push({ event, matcher: g.matcher, h });
  }
  return out;
}

const SCRIPT_RE = /\.claude\/hooks\/([A-Za-z0-9._-]+)/;
const COMMAND_FORM = /^(node|bash) "\$CLAUDE_PROJECT_DIR"\/\.claude\/hooks\/[A-Za-z0-9._-]+$/;

describe.each(['settings.json', 'settings-hooks.json'])('project-claude/%s registrations', (file) => {
  const s = readSettings(file);

  it('every hook command names its script through CLAUDE_PROJECT_DIR', () => {
    for (const { event, h } of handlers(s)) {
      expect(h.command, `${event}: ${h.command}`).toMatch(COMMAND_FORM);
    }
  });

  it('every policy guard on PreToolUse has onFailure "block" and a 30 s timeout', () => {
    const guards = handlers(s).filter(({ event, h }) => {
      const m = SCRIPT_RE.exec(h.command ?? '');
      return event === 'PreToolUse' && m && (GUARDS as readonly string[]).includes(m[1]);
    });
    expect(guards.length).toBeGreaterThan(0);
    for (const { h } of guards) {
      expect(h.onFailure, h.command).toBe('block');
      expect(h.timeout, h.command).toBe(30);
    }
  });

  it('every script it registers exists in project-claude/hooks', () => {
    const shipped = new Set(readdirSync(SRC_HOOKS));
    for (const { h } of handlers(s)) {
      const m = SCRIPT_RE.exec(h.command ?? '');
      expect(m, h.command).not.toBeNull();
      expect(shipped.has(m![1]), h.command).toBe(true);
    }
  });
});

describe('settings-hooks.json registers all four policy guards on PreToolUse', () => {
  it.each(GUARDS)('%s', (guard) => {
    const found = handlers(readSettings('settings-hooks.json')).some(
      ({ event, h }) => event === 'PreToolUse' && SCRIPT_RE.exec(h.command ?? '')?.[1] === guard,
    );
    expect(found).toBe(true);
  });
});

// The registered commands are shell form (bash on POSIX).
describe.skipIf(process.platform === 'win32')('a registered guard command runs from any working directory', () => {
  it.each(GUARDS)('%s answers an allow payload when the session cwd is not the project root', (guard) => {
    const entry = handlers(readSettings('settings-hooks.json')).find(
      ({ event, h }) => event === 'PreToolUse' && SCRIPT_RE.exec(h.command ?? '')?.[1] === guard,
    );
    expect(entry).toBeDefined();
    const r = spawnSync('bash', ['-c', entry!.h.command!], {
      input: payload('Bash', { command: 'ls' }),
      cwd: elsewhere,
      env: { ...CLEAN_ENV, CLAUDE_PROJECT_DIR: sandbox },
      encoding: 'utf8',
      timeout: 20000,
    });
    expect(r.status, r.stderr).toBe(0);
    expect(jsonDecision(r.stdout ?? '')).not.toBe('block');
  });
});
