/**
 * install.cjs settings hook merge replaces what the installer owns
 * (k01b-open-items-3, c03-hooks-settings-3).
 *
 * Spec (from the findings and the hooks reference):
 *   - A handler the installer owns is one whose command runs a hook script this
 *     installer ships under .claude/hooks AND that its settings sources register,
 *     in any command form ("node .claude/hooks/x", "node \"$CLAUDE_PROJECT_DIR\"/.claude/hooks/x",
 *     "\"/usr/bin/node\" \"$CLAUDE_PROJECT_DIR\"/.claude/hooks/x").
 *   - On install, owned handlers are replaced by the source registrations: a changed
 *     field (command form, matcher, timeout, onFailure) reaches the installed file,
 *     duplicates of an owned hook are removed, and owned handlers under an event the
 *     source does not register (the stale SubagentSpawn block) are removed.
 *   - Handlers the installer does not own (user hooks, gsd-core hooks) are never touched.
 *   - Both source files (settings.json and settings-hooks.json) target the same file;
 *     the pass for one must not prune what the other registers.
 *   - A second install leaves the file byte-identical.
 *   - Uninstall removes owned handlers in every command form, and removes statusLine
 *     only when it is the one the source installs.
 *
 * Runs install.cjs against a synthetic source via SC_INSTALL_SOURCE_DIR and a temp project.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const INSTALL_CJS = join(process.cwd(), 'project-claude', 'install.cjs');
const P = '"$CLAUDE_PROJECT_DIR"/.claude/hooks/';

const MANIFEST = {
  version: 2,
  files: {
    autoDiscover: [
      { kind: 'hook-scripts', source_dir: 'hooks', target_dir: '.claude/hooks', pattern: ['*.cjs', '*.sh'] },
    ],
    standalone: [
      { source: 'hooks/self-mod-guard.js', target: '.claude/hooks/self-mod-guard.js' },
      { source: 'hooks/git-add-blocker.js', target: '.claude/hooks/git-add-blocker.js' },
      { source: 'hooks/gsd-save-work-state.js', target: '.claude/hooks/gsd-save-work-state.js' },
      { source: 'hooks/gsd-inject-snapshot.js', target: '.claude/hooks/gsd-inject-snapshot.js' },
    ],
    settings: { source: 'settings.json', target: '.claude/settings.json' },
    settingsHooks: { source: 'settings-hooks.json', target: '.claude/settings.json' },
  },
};

const HOOK_FILES = [
  'self-mod-guard.js', 'git-add-blocker.js', 'gsd-save-work-state.js', 'gsd-inject-snapshot.js',
  'session-state.cjs', 'validate-commit.cjs', 'phase-boundary-check.cjs', 'tool-tracker.sh',
  'gsd-session-state.sh',
];

const guard = (file: string, matcher: string) => ({
  matcher,
  hooks: [{ type: 'command', command: `node ${P}${file}`, timeout: 30, onFailure: 'block' }],
});

const SRC_SETTINGS = {
  hooks: {
    SessionStart: [{ hooks: [{ type: 'command', command: `node ${P}session-state.cjs` }] }],
    SessionEnd: [{ hooks: [{ type: 'command', command: `node ${P}gsd-save-work-state.js` }] }],
    SubagentStart: [{ matcher: '*', hooks: [{ type: 'command', command: `bash ${P}tool-tracker.sh` }] }],
    PreToolUse: [guard('validate-commit.cjs', 'Bash')],
    PostToolUse: [{ matcher: 'Write|Edit', hooks: [{ type: 'command', command: `node ${P}phase-boundary-check.cjs` }] }],
  },
  statusLine: { type: 'command', command: 'node .claude/hooks/gsd-statusline.js' },
};

const SRC_SETTINGS_HOOKS = {
  hooks: {
    SessionStart: [{ matcher: '', hooks: [{ type: 'command', command: `node ${P}session-state.cjs` }] }],
    PreToolUse: [
      guard('validate-commit.cjs', 'Bash'),
      guard('self-mod-guard.js', 'Write|Edit|MultiEdit|Bash'),
      guard('git-add-blocker.js', 'Bash'),
    ],
  },
};

// What an upgraded host looks like today: old relative forms, doubled guards,
// a stale matcher, a stale event, gsd-core hooks and a user's own hooks.
const cmd = (command: string, extra: Record<string, unknown> = {}) => ({ type: 'command', command, ...extra });
const OLD_TARGET = {
  hooks: {
    SessionStart: [
      { hooks: [cmd('"/usr/bin/node" .claude/hooks/gsd-check-update.js')] },
      { hooks: [cmd('node .claude/hooks/gsd-inject-snapshot.js')] },
      { hooks: [cmd('node .claude/hooks/session-state.cjs')] },
      { hooks: [cmd('bash "$CLAUDE_PROJECT_DIR"/.claude/hooks/gsd-session-state.sh')] },
    ],
    SessionEnd: [{ hooks: [cmd('node .claude/hooks/gsd-save-work-state.js')] }],
    PreToolUse: [
      { matcher: 'Bash', hooks: [cmd('node .claude/hooks/validate-commit.cjs')] },
      { matcher: 'Write|Edit', hooks: [cmd('"/usr/bin/node" "$CLAUDE_PROJECT_DIR"/.claude/hooks/gsd-prompt-guard.js', { timeout: 5 })] },
      { matcher: 'Write|Edit|MultiEdit|Bash', hooks: [cmd('node "$CLAUDE_PROJECT_DIR"/.claude/hooks/self-mod-guard.js', { timeout: 5 })] },
      { matcher: 'Bash', hooks: [cmd('node "$CLAUDE_PROJECT_DIR"/.claude/hooks/git-add-blocker.js', { timeout: 5 })] },
      { matcher: 'Write|Edit|MultiEdit|Bash', hooks: [cmd('node .claude/hooks/self-mod-guard.js', { timeout: 5 })] },
      { matcher: 'Bash', hooks: [cmd('node .claude/hooks/git-add-blocker.js', { timeout: 5 })] },
      // A group the user extended: the owned handler goes, the user's stays.
      { matcher: 'Bash', hooks: [cmd('"/usr/bin/node" .claude/hooks/git-add-blocker.js'), cmd('node /opt/user/my-bash-guard.js')] },
      // An owned script registered under an event where the source does not register it.
      { matcher: 'Write', hooks: [cmd('node .claude/hooks/phase-boundary-check.cjs')] },
    ],
    PostToolUse: [
      { matcher: 'Write', hooks: [cmd('node .claude/hooks/phase-boundary-check.cjs')] },
      { matcher: 'Write|Edit', hooks: [cmd('bash "$CLAUDE_PROJECT_DIR"/.claude/hooks/gsd-phase-boundary.sh', { timeout: 5 })] },
    ],
    SubagentStart: [{ matcher: '*', hooks: [cmd('bash .claude/hooks/tool-tracker.sh')] }],
    SubagentSpawn: [{ matcher: '*', hooks: [cmd('bash .claude/hooks/tool-tracker.sh')] }],
    Notification: [{ matcher: '*', hooks: [cmd('bash ~/bin/notify.sh')] }],
  },
  statusLine: { type: 'command', command: 'node ~/my-statusline.js' },
  permissions: { allow: ['Bash(ls:*)'] },
};

const OWNED = new Set(['session-state.cjs', 'gsd-save-work-state.js', 'tool-tracker.sh', 'validate-commit.cjs',
  'phase-boundary-check.cjs', 'self-mod-guard.js', 'git-add-blocker.js']);

const dirs: string[] = [];

function makeSource(): string {
  const dir = mkdtempSync(join(tmpdir(), 'sc-merge-src-'));
  mkdirSync(join(dir, 'hooks'));
  for (const f of HOOK_FILES) writeFileSync(join(dir, 'hooks', f), `// ${f}\n`);
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify(MANIFEST, null, 2));
  writeFileSync(join(dir, 'settings.json'), JSON.stringify(SRC_SETTINGS, null, 2));
  writeFileSync(join(dir, 'settings-hooks.json'), JSON.stringify(SRC_SETTINGS_HOOKS, null, 2));
  dirs.push(dir);
  return dir;
}

function makeProject(settings?: unknown): string {
  const dir = mkdtempSync(join(tmpdir(), 'sc-merge-proj-'));
  mkdirSync(join(dir, '.claude'), { recursive: true });
  if (settings) writeFileSync(join(dir, '.claude', 'settings.json'), JSON.stringify(settings, null, 2) + '\n');
  dirs.push(dir);
  return dir;
}

function run(project: string, source: string, extra: string[] = []): void {
  spawnSync(process.execPath, [INSTALL_CJS, '--local', '--quiet', ...extra], {
    cwd: project,
    env: { ...process.env, SC_INSTALL_SOURCE_DIR: source },
    encoding: 'utf8',
  });
  // exit code not asserted: the synthetic manifest trips the hardcoded validation list.
}

const settingsText = (project: string) => readFileSync(join(project, '.claude', 'settings.json'), 'utf8');
const readSettings = (project: string) => JSON.parse(settingsText(project));

type Flat = { event: string; matcher: unknown; handler: Record<string, unknown> };
function flatten(settings: { hooks?: Record<string, Array<{ matcher?: unknown; hooks?: Array<Record<string, unknown>> }>> }): Flat[] {
  const out: Flat[] = [];
  for (const [event, groups] of Object.entries(settings.hooks ?? {})) {
    for (const g of groups) for (const h of g.hooks ?? []) out.push({ event, matcher: g.matcher ?? '', handler: h });
  }
  return out;
}
const scriptOf = (c: unknown) => /\.claude\/hooks\/([A-Za-z0-9._-]+)/.exec(String(c).replace(/["']/g, ''))?.[1];
const isOwned = (f: Flat) => OWNED.has(scriptOf(f.handler.command) ?? '');
const count = (flat: Flat[], file: string) => flat.filter((f) => scriptOf(f.handler.command) === file).length;

afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe('install.cjs settings merge on an upgraded host', () => {
  it('drops the stale SubagentSpawn block', () => {
    const project = makeProject(OLD_TARGET);
    run(project, makeSource());
    expect(readSettings(project).hooks.SubagentSpawn).toBeUndefined();
  });

  it('leaves exactly one registration of each owned hook per source registration', () => {
    const project = makeProject(OLD_TARGET);
    run(project, makeSource());
    const flat = flatten(readSettings(project));
    expect(count(flat, 'self-mod-guard.js')).toBe(1);
    expect(count(flat, 'git-add-blocker.js')).toBe(1);
    expect(count(flat, 'validate-commit.cjs')).toBe(1);
    expect(count(flat, 'session-state.cjs')).toBe(1);
    expect(count(flat, 'tool-tracker.sh')).toBe(1);
    expect(count(flat, 'phase-boundary-check.cjs')).toBe(1);
  });

  it('replaces owned handlers with the source registration (form, matcher, timeout, onFailure)', () => {
    const project = makeProject(OLD_TARGET);
    run(project, makeSource());
    const owned = flatten(readSettings(project)).filter(isOwned);
    const expected = [...flatten(SRC_SETTINGS), ...flatten(SRC_SETTINGS_HOOKS)];
    for (const f of owned) {
      expect(expected, JSON.stringify(f)).toContainEqual(f);
    }
    const guards = owned.filter((f) => f.event === 'PreToolUse');
    expect(guards).toHaveLength(3);
    for (const g of guards) {
      expect(g.handler.onFailure).toBe('block');
      expect(g.handler.timeout).toBe(30);
      expect(String(g.handler.command)).toMatch(/^node "\$CLAUDE_PROJECT_DIR"\/\.claude\/hooks\//);
    }
    const pb = owned.find((f) => scriptOf(f.handler.command) === 'phase-boundary-check.cjs');
    expect(pb).toEqual({ event: 'PostToolUse', matcher: 'Write|Edit', handler: SRC_SETTINGS.hooks.PostToolUse[0].hooks[0] });
  });

  it('keeps every handler it does not own, unchanged', () => {
    const project = makeProject(OLD_TARGET);
    run(project, makeSource());
    const after = readSettings(project);
    const foreignBefore = flatten(OLD_TARGET).filter((f) => !isOwned(f));
    const foreignAfter = flatten(after).filter((f) => !isOwned(f));
    expect(foreignAfter).toEqual(foreignBefore);
    // The user's handler in a group it shared with an owned one keeps its matcher.
    expect(foreignAfter).toContainEqual({ event: 'PreToolUse', matcher: 'Bash', handler: cmd('node /opt/user/my-bash-guard.js') });
    expect(after.statusLine).toEqual(OLD_TARGET.statusLine);
    expect(after.permissions).toEqual(OLD_TARGET.permissions);
  });

  it('does not let the settings-hooks.json pass prune events only settings.json registers', () => {
    const project = makeProject(OLD_TARGET);
    run(project, makeSource());
    const s = readSettings(project);
    expect(count(flatten({ hooks: { SessionEnd: s.hooks.SessionEnd } }), 'gsd-save-work-state.js')).toBe(1);
    expect(count(flatten({ hooks: { SubagentStart: s.hooks.SubagentStart } }), 'tool-tracker.sh')).toBe(1);
  });

  it('is idempotent: a second install leaves the file byte-identical', () => {
    const project = makeProject(OLD_TARGET);
    const source = makeSource();
    run(project, source);
    const first = settingsText(project);
    run(project, source);
    expect(settingsText(project)).toBe(first);
  });

  it('a fresh install is already in the merged form and stays byte-identical', () => {
    const project = makeProject();
    const source = makeSource();
    run(project, source);
    const flat = flatten(readSettings(project));
    expect(count(flat, 'validate-commit.cjs')).toBe(1);
    expect(count(flat, 'session-state.cjs')).toBe(1);
    expect(count(flat, 'self-mod-guard.js')).toBe(1);
    const first = settingsText(project);
    run(project, source);
    expect(settingsText(project)).toBe(first);
  });
});

describe.skipIf(process.platform === 'win32')('install.cjs --global settings', () => {
  // ~/.claude/settings.json hooks run in every project, where
  // "$CLAUDE_PROJECT_DIR"/.claude/hooks/x is usually missing; with onFailure: block
  // that would refuse every call. Global registrations name the copies in ~/.claude/hooks.
  function runGlobal(home: string, source: string): void {
    spawnSync(process.execPath, [INSTALL_CJS, '--global', '--quiet'], {
      cwd: home,
      env: { ...process.env, HOME: home, SC_INSTALL_SOURCE_DIR: source },
      encoding: 'utf8',
    });
  }

  it('points owned handlers at the home hooks directory and stays idempotent', () => {
    const home = makeProject(OLD_TARGET);
    const source = makeSource();
    runGlobal(home, source);
    const first = settingsText(home);
    const flat = flatten(JSON.parse(first));
    const owned = flat.filter(isOwned);
    expect(owned.length).toBeGreaterThan(0);
    for (const f of owned) {
      expect(String(f.handler.command)).not.toContain('CLAUDE_PROJECT_DIR');
      expect(String(f.handler.command)).toContain(JSON.stringify(join(home, '.claude', 'hooks')) + '/');
    }
    expect(count(flat, 'self-mod-guard.js')).toBe(1);
    expect(flat.filter((f) => !isOwned(f))).toEqual(flatten(OLD_TARGET).filter((f) => !isOwned(f)));
    runGlobal(home, source);
    expect(settingsText(home)).toBe(first);
  });
});

describe('install.cjs --uninstall settings cleanup', () => {
  it('removes owned handlers in every command form and keeps the rest', () => {
    const project = makeProject(OLD_TARGET);
    const source = makeSource();
    // Uninstall straight from the old file: every owned form must go.
    run(project, source, ['--uninstall']);
    const after = readSettings(project);
    const flat = flatten(after);
    expect(flat.filter(isOwned)).toEqual([]);
    expect(flat).toEqual(flatten(OLD_TARGET).filter((f) => !isOwned(f)));
    expect(after.hooks.SubagentSpawn).toBeUndefined();
  });

  it('keeps a statusLine that is not the one the source installs', () => {
    const project = makeProject(OLD_TARGET);
    run(project, makeSource(), ['--uninstall']);
    expect(readSettings(project).statusLine).toEqual(OLD_TARGET.statusLine);
  });

  it('removes the statusLine the source installs', () => {
    const project = makeProject({ ...OLD_TARGET, statusLine: SRC_SETTINGS.statusLine });
    run(project, makeSource(), ['--uninstall']);
    expect(readSettings(project).statusLine).toBeUndefined();
  });
});
