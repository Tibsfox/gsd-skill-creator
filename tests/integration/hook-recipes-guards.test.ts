/**
 * e01-examples-1 (ecosystem alignment 2026-12): the hook-recipes skill must
 * ship hooks that Claude Code runs and that block. Expected behaviour comes
 * from the hooks reference: five handler types, input as JSON on stdin,
 * exit 2 blocks, timeouts in seconds (refs/r3-hooks.md, sections 3-5).
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const root = join(__dirname, '..', '..');
const skillPath =
  process.env.HOOK_RECIPES_FILE ?? join(root, 'examples/skills/patterns/hook-recipes/SKILL.md');
const skill = readFileSync(skillPath, 'utf8');
const cases: Record<string, { path?: boolean; block: string[]; allow: string[] }> = JSON.parse(
  readFileSync(join(root, 'tests/fixtures/hook-recipes/guard-cases.json'), 'utf8'),
);

const HANDLER_TYPES = new Set(['command', 'http', 'mcp_tool', 'prompt', 'agent']);
const EVENTS = new Set([
  'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'SessionStart', 'Stop', 'Notification',
  'UserPromptSubmit', 'SubagentStop', 'PreCompact', 'SessionEnd',
]);

interface Handler { type: string; command?: string; timeout?: number; [k: string]: unknown }
interface Block { heading: string; config: { hooks: Record<string, { matcher?: string; hooks: Handler[] }[]> } }

/** Every ```json block, with the nearest ### heading above it. */
function jsonBlocks(text: string): Block[] {
  const out: Block[] = [];
  let heading = '';
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const h = /^###\s+(.*)$/.exec(lines[i]);
    if (h) heading = h[1].trim();
    if (lines[i].trim() === '```json') {
      const end = lines.indexOf('```', i + 1);
      out.push({ heading, config: JSON.parse(lines.slice(i + 1, end).join('\n')) });
      i = end;
    }
  }
  return out;
}

const blocks = jsonBlocks(skill);
const handlers = blocks.flatMap((b) =>
  Object.entries(b.config.hooks).flatMap(([event, groups]) =>
    groups.flatMap((g) => g.hooks.map((h) => ({ event, heading: b.heading, h }))),
  ),
);

const have = (cmd: string, arg: string) =>
  spawnSync(cmd, [arg], { stdio: 'ignore' }).status === 0;
const canRun = process.platform !== 'win32' && have('bash', '--version') && have('jq', '--version');
const bashPath = canRun ? spawnSync('bash', ['-c', 'command -v bash'], { encoding: 'utf8' }).stdout.trim() : 'bash';

function run(command: string, input: unknown, env: Record<string, string> = {}) {
  return spawnSync('bash', ['-c', command], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
}

describe('hook-recipes schema (e01-examples-1)', () => {
  it('has recipes', () => {
    expect(blocks.length).toBeGreaterThan(10);
  });

  it('uses only documented handler types and events', () => {
    for (const { event, h } of handlers) {
      expect(HANDLER_TYPES.has(h.type), `handler type ${h.type}`).toBe(true);
      expect(EVENTS.has(event), `event ${event}`).toBe(true);
    }
  });

  it('gives timeouts in seconds', () => {
    for (const { heading, h } of handlers) {
      if (h.timeout === undefined) continue;
      expect(Number.isInteger(h.timeout) && h.timeout > 0 && h.timeout <= 600, `${heading}: ${h.timeout}`).toBe(true);
    }
  });

  it('reads tool input from stdin, not from environment variables Claude Code does not set', () => {
    expect(skill).not.toMatch(/CLAUDE_TOOL_(INPUT|NAME|EXIT_CODE)/);
    expect(skill).not.toMatch(/"type":\s*"intercept"/);
  });

  it('has a guard recipe for every fixture case set', () => {
    for (const heading of Object.keys(cases)) {
      expect(blocks.some((b) => b.heading === heading), heading).toBe(true);
    }
  });
});

describe.skipIf(!canRun)('hook-recipes guards block and allow (e01-examples-1)', () => {
  for (const [heading, set] of Object.entries(cases)) {
    describe(heading, () => {
      const guard = () => {
        const b = blocks.find((x) => x.heading === heading);
        const h = b ? Object.values(b.config.hooks).flat()[0]?.hooks[0] : undefined;
        expect(h?.command, `${heading} has a command`).toBeTypeOf('string');
        return h!.command!;
      };
      const event = (v: string) =>
        set.path
          ? { hook_event_name: 'PreToolUse', tool_name: 'Read', tool_input: { file_path: v } }
          : { hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command: v } };
      for (const v of set.block) {
        it(`blocks: ${v}`, () => {
          const r = run(guard(), event(v));
          expect(r.status, r.stderr).toBe(2);
          expect(r.stderr).toMatch(/Blocked by hook/);
        });
      }
      it('blocks when the hook input is not JSON (fails closed)', () => {
        const r = spawnSync('bash', ['-c', guard()], { input: 'not json', encoding: 'utf8' });
        expect(r.status, r.stderr).toBe(2);
      });
      it('blocks when jq is missing (fails closed)', () => {
        // bash by absolute path; jq is not on the PATH the hook sees.
        const r = spawnSync(bashPath, ['-c', guard()], {
          input: JSON.stringify(event(set.allow[0])),
          encoding: 'utf8',
          env: { ...process.env, PATH: '/nonexistent' },
        });
        expect(r.status, r.stderr).toBe(2);
      });
      for (const v of set.allow) {
        it(`allows: ${v}`, () => {
          const r = run(guard(), event(v));
          expect(r.status, r.stderr).toBe(0);
        });
      }
    });
  }

  describe('Enforce Test Run Before Stopping', () => {
    const stop = () => {
      const b = blocks.find((x) => x.heading === 'Enforce Test Run Before Stopping');
      return b!.config.hooks.Stop[0].hooks[0].command!;
    };
    it('blocks the first stop without the flag, and allows with it or when already continuing', () => {
      const dir = mkdtempSync(join(tmpdir(), 'hook-recipes-'));
      try {
        mkdirSync(join(dir, '.claude'));
        const env = { CLAUDE_PROJECT_DIR: dir };
        expect(run(stop(), { stop_hook_active: false }, env).status).toBe(2);
        expect(run(stop(), { stop_hook_active: true }, env).status).toBe(0);
        writeFileSync(join(dir, '.claude', 'tests-passed'), '');
        expect(run(stop(), { stop_hook_active: false }, env).status).toBe(0);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    });
  });

  describe('logging and context recipes', () => {
    const cmdOf = (heading: string, event: string, i = 0) => {
      const b = blocks.find((x) => x.heading === heading);
      return b!.config.hooks[event][i].hooks[0].command!;
    };
    const withProject = (fn: (dir: string, env: Record<string, string>) => void) => {
      const dir = mkdtempSync(join(tmpdir(), 'hook-recipes-'));
      try {
        mkdirSync(join(dir, '.claude'));
        fn(dir, { CLAUDE_PROJECT_DIR: dir });
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    };
    const bash = { hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command: 'ls -la' } };

    it('audit log appends parseable JSON lines', () => {
      withProject((dir, env) => {
        expect(run(cmdOf('Audit Log of All Tool Usage', 'PreToolUse'), bash, env).status).toBe(0);
        expect(
          run(cmdOf('Audit Log of All Tool Usage', 'PostToolUseFailure'),
            { hook_event_name: 'PostToolUseFailure', tool_name: 'Bash', tool_input: {}, error: 'x' }, env).status,
        ).toBe(0);
        const lines = readFileSync(join(dir, '.claude', 'tool-audit.jsonl'), 'utf8').trim().split('\n');
        expect(lines).toHaveLength(2);
        const first = JSON.parse(lines[0]);
        expect(first.tool).toBe('Bash');
        expect(first.input).toContain('ls -la');
      });
    });

    it('mutation log records the target', () => {
      withProject((dir, env) => {
        const ev = { hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: { file_path: '/p/a.ts' } };
        expect(run(cmdOf('Log Only Write Operations', 'PostToolUse'), ev, env).status).toBe(0);
        const line = JSON.parse(readFileSync(join(dir, '.claude', 'mutations.jsonl'), 'utf8'));
        expect(line).toMatchObject({ tool: 'Write', target: '/p/a.ts' });
      });
    });

    it('session context prints the context file', () => {
      withProject((dir, env) => {
        writeFileSync(join(dir, '.claude', 'project-context.md'), 'Use pnpm.');
        const r = run(cmdOf('Inject Project Context on Session Start', 'SessionStart'), { hook_event_name: 'SessionStart' }, env);
        expect(r.status).toBe(0);
        expect(r.stdout).toContain('Use pnpm.');
      });
    });

    it('git context emits additionalContext JSON for a committed file', () => {
      if (!have('git', '--version')) return;
      withProject((dir, env) => {
        const g = (...a: string[]) => spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8' });
        g('init', '-q');
        writeFileSync(join(dir, 'a.txt'), '1');
        g('add', 'a.txt');
        g('-c', 'user.email=t@example.invalid', '-c', 'user.name=t', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', 'commit', '-qm', 'first change');
        const ev = { hook_event_name: 'PreToolUse', tool_name: 'Edit', tool_input: { file_path: join(dir, 'a.txt') } };
        const r = run(cmdOf('Inject Recent Git Context Before Edits', 'PreToolUse'), ev, env);
        expect(r.status, r.stderr).toBe(0);
        const out = JSON.parse(r.stdout);
        expect(out.hookSpecificOutput.hookEventName).toBe('PreToolUse');
        expect(out.hookSpecificOutput.additionalContext).toContain('first change');
      });
    });
  });

  describe('Enforce Checklist Before Stopping', () => {
    it('returns a block decision once, then nothing', () => {
      const b = blocks.find((x) => x.heading === 'Enforce Checklist Before Stopping');
      const cmd = b!.config.hooks.Stop[0].hooks[0].command!;
      const first = run(cmd, { stop_hook_active: false });
      expect(first.status).toBe(0);
      expect(JSON.parse(first.stdout).decision).toBe('block');
      const again = run(cmd, { stop_hook_active: true });
      expect(again.status).toBe(0);
      expect(again.stdout.trim()).toBe('');
    });
  });
});
