import { describe, it, expect } from 'vitest';
import { tmpdir } from 'node:os';
import {
  claudeCliText,
  ClaudeCliTextError,
  resolveLlmBackend,
} from './claude-cli-text.js';
import { ClaudeCompletion, claudeCompletionOptionsFromEnv, type ClaudeCompletionOptions } from './claude-completion.js';
import type { ClaudeCliRunner, ClaudeCliRunResult } from '../critique/claude-cli-client.js';
import { CapturingProcessAuditSink, ProcessContextDenied } from '../security/process-context.js';

interface Call { command: string; argv: readonly string[]; input: string; cwd: string; timeoutMs: number }

function fakeRunner(result: Partial<ClaudeCliRunResult>, calls: Call[] = []): ClaudeCliRunner {
  return async (command, argv, input, { cwd, timeoutMs }) => {
    calls.push({ command, argv, input, cwd, timeoutMs });
    return { exitCode: 0, stdout: '', stderr: '', timedOut: false, ...result };
  };
}

const ok = (result: string, extra: Record<string, unknown> = {}) =>
  JSON.stringify({ type: 'result', subtype: 'success', is_error: false, result, ...extra });

describe('resolveLlmBackend', () => {
  it('uses the key when present, else claude-cli', () => {
    expect(resolveLlmBackend({})).toBe('claude-cli');
    expect(resolveLlmBackend({ ANTHROPIC_API_KEY: 'k' })).toBe('sdk');
  });
  it('honours SC_LLM_BACKEND and rejects other values', () => {
    expect(resolveLlmBackend({ SC_LLM_BACKEND: 'sdk' })).toBe('sdk');
    expect(resolveLlmBackend({ SC_LLM_BACKEND: 'claude-cli', ANTHROPIC_API_KEY: 'k' })).toBe('claude-cli');
    expect(() => resolveLlmBackend({ SC_LLM_BACKEND: 'api' })).toThrow(/SC_LLM_BACKEND/);
  });
});

describe('claudeCliText', () => {
  it('runs one isolated print-mode call with the prompt on stdin', async () => {
    const calls: Call[] = [];
    const text = await claudeCliText('hello prompt', {
      model: 'haiku',
      source: 'test',
      runner: fakeRunner({ stdout: ok('the reply') }, calls),
      extraArgs: ['--max-budget-usd', '0.1'],
    });
    expect(text).toBe('the reply');
    expect(calls).toHaveLength(1);
    const { command, argv, input, cwd } = calls[0]!;
    expect(command).toBe('claude');
    expect(input).toBe('hello prompt');
    expect(argv).not.toContain('hello prompt');
    expect(cwd).toBe(tmpdir());
    expect(argv.slice(0, 3)).toEqual(['-p', '--output-format', 'json']);
    expect(argv[argv.indexOf('--model') + 1]).toBe('haiku');
    expect(argv[argv.indexOf('--tools') + 1]).toBe('');
    expect(argv).toContain('--safe-mode');
    expect(argv).toContain('--strict-mcp-config');
    expect(argv).toContain('--no-session-persistence');
    expect(argv.slice(-2)).toEqual(['--max-budget-usd', '0.1']);
  });

  it('returns the structured reply as JSON text when a schema is given', async () => {
    const calls: Call[] = [];
    const schema = { type: 'object', properties: { a: { type: 'number' } }, required: ['a'] };
    const text = await claudeCliText('p', {
      model: 'sonnet',
      source: 'test',
      jsonSchema: schema,
      runner: fakeRunner({ stdout: ok('', { structured_output: { a: 1 } }) }, calls),
    });
    expect(JSON.parse(text)).toEqual({ a: 1 });
    expect(calls[0]!.argv[calls[0]!.argv.indexOf('--json-schema') + 1]).toBe(JSON.stringify(schema));
  });

  it('throws when a schema was asked for and no structured output came back', async () => {
    await expect(claudeCliText('p', {
      model: 'sonnet', source: 'test', jsonSchema: { type: 'object' },
      runner: fakeRunner({ stdout: ok('prose instead') }),
    })).rejects.toThrow(/no structured output/);
  });

  it.each([
    ['a start failure', { spawnError: 'ENOENT' }, /could not start/],
    ['a timeout', { timedOut: true, exitCode: null }, /timed out/],
    ['non-JSON output', { stdout: 'not json', exitCode: 1 }, /non-JSON stdout \(exited 1\)/],
    ['an error result', { stdout: JSON.stringify({ subtype: 'success', is_error: true, result: 'Not logged in' }), exitCode: 1 }, /Not logged in/],
    ['a non-zero exit', { stdout: JSON.stringify({ subtype: 'success', is_error: false, result: 'x' }), exitCode: 2 }, /exited 2/],
    ['a non-success subtype', { stdout: JSON.stringify({ subtype: 'error_max_budget_usd', is_error: false }) }, /error_max_budget_usd/],
  ])('fails closed on %s', async (_label, result, pattern) => {
    const err = await claudeCliText('p', { model: 'haiku', source: 'test', runner: fakeRunner(result) }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ClaudeCliTextError);
    expect((err as Error).message).toMatch(pattern);
  });

  it('refuses before spawning when the ProcessContext denies the command', async () => {
    const calls: Call[] = [];
    const sink = new CapturingProcessAuditSink();
    await expect(claudeCliText('p', {
      model: 'haiku', source: 'unit/source', ctx: { allowList: [], audit: sink },
      runner: fakeRunner({ stdout: ok('x') }, calls),
    })).rejects.toBeInstanceOf(ProcessContextDenied);
    expect(calls).toHaveLength(0);
    expect(sink.records[0]?.source).toBe('unit/source');
    expect(sink.records[0]?.allowed).toBe(false);
  });
});

// A call site that fans out (one completion per concept) must not start one
// CLI process per item: the module admits a fixed number at a time.
describe('claudeCliText concurrency', () => {
  it('runs at most maxConcurrent children at a time and still completes every call', async () => {
    let active = 0;
    let peak = 0;
    const release: Array<() => void> = [];
    const runner: ClaudeCliRunner = async () => {
      active++;
      peak = Math.max(peak, active);
      await new Promise<void>((resolve) => release.push(resolve));
      active--;
      return { exitCode: 0, stdout: ok('done'), stderr: '', timedOut: false };
    };
    const calls = Array.from({ length: 9 }, () =>
      claudeCliText('p', { model: 'haiku', source: 'unit/fanout', runner, maxConcurrent: 3 }),
    );
    let released = 0;
    while (released < 9) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      const next = release.shift();
      if (!next) continue;
      expect(active).toBeLessThanOrEqual(3);
      next();
      released++;
    }
    expect(await Promise.all(calls)).toEqual(Array.from({ length: 9 }, () => 'done'));
    expect(peak).toBe(3);
  });

  it('frees the slot of a call whose runner throws', async () => {
    const failing: ClaudeCliRunner = async () => {
      throw new Error('runner blew up');
    };
    await expect(
      claudeCliText('p', { model: 'haiku', source: 'unit/fanout', runner: failing, maxConcurrent: 1 }),
    ).rejects.toThrow('runner blew up');
    await expect(
      claudeCliText('p', { model: 'haiku', source: 'unit/fanout', runner: fakeRunner({ stdout: ok('after') }), maxConcurrent: 1 }),
    ).resolves.toBe('after');
  });

  it('does not take a slot for a call the ProcessContext denies', async () => {
    const sink = new CapturingProcessAuditSink();
    await expect(
      claudeCliText('p', { model: 'haiku', source: 'unit/fanout', ctx: { allowList: [], audit: sink }, runner: fakeRunner({ stdout: ok('x') }), maxConcurrent: 1 }),
    ).rejects.toBeInstanceOf(ProcessContextDenied);
    await expect(
      claudeCliText('p', { model: 'haiku', source: 'unit/fanout', runner: fakeRunner({ stdout: ok('after') }), maxConcurrent: 1 }),
    ).resolves.toBe('after');
  });

  // The bound a caller passes is "most children running at once across this
  // process" (ClaudeCliTextOptions.maxConcurrent). Callers with different
  // limits share one count, so each bound must hold while its call runs.
  it('keeps a limit-1 call alone while it runs, even when another caller passes a larger limit', async () => {
    const releaseA: Array<() => void> = [];
    let bStarted = false;
    const runnerA: ClaudeCliRunner = async () => {
      await new Promise<void>((resolve) => releaseA.push(resolve));
      return { exitCode: 0, stdout: ok('a'), stderr: '', timedOut: false };
    };
    const runnerB: ClaudeCliRunner = async () => {
      bStarted = true;
      return { exitCode: 0, stdout: ok('b'), stderr: '', timedOut: false };
    };
    const a = claudeCliText('p', { model: 'haiku', source: 'unit/mixed', runner: runnerA, maxConcurrent: 1 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    const b = claudeCliText('p', { model: 'haiku', source: 'unit/mixed', runner: runnerB, maxConcurrent: 8 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    const startedWhileAHeld = bStarted;
    releaseA.shift()?.();
    expect(await Promise.all([a, b])).toEqual(['a', 'b']);
    expect(startedWhileAHeld).toBe(false);
  });

  it('starts a waiting limit-8 call when a slot frees, even if a limit-1 call waits ahead of it', async () => {
    const release: Array<() => void> = [];
    let started = 0;
    const held: ClaudeCliRunner = async () => {
      started++;
      await new Promise<void>((resolve) => release.push(resolve));
      return { exitCode: 0, stdout: ok('held'), stderr: '', timedOut: false };
    };
    const eight = Array.from({ length: 8 }, () =>
      claudeCliText('p', { model: 'haiku', source: 'unit/mixed', runner: held, maxConcurrent: 8 }),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(started).toBe(8);
    const single = claudeCliText('p', { model: 'haiku', source: 'unit/mixed', runner: held, maxConcurrent: 1 });
    const ninth = claudeCliText('p', { model: 'haiku', source: 'unit/mixed', runner: held, maxConcurrent: 8 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(started).toBe(8);
    release.shift()?.();
    await new Promise((resolve) => setTimeout(resolve, 0));
    // 7 running under limit 8: the limit-8 waiter starts; the limit-1 one keeps waiting.
    const afterOneRelease = started;
    while (started < 10 || release.length > 0) {
      const next = release.shift();
      if (next) next();
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    expect(await Promise.all([...eight, single, ninth])).toEqual(Array.from({ length: 10 }, () => 'held'));
    expect(afterOneRelease).toBe(9);
  });
});

class TestCompletion extends ClaudeCompletion {
  constructor(options: ClaudeCompletionOptions = {}) {
    super('unit-test', 64, options);
  }
}

describe('ClaudeCompletion on the claude-cli backend', () => {
  it('sends the prompt through claude -p with the haiku alias by default', async () => {
    const calls: Call[] = [];
    const c = new TestCompletion({ backend: 'claude-cli', runner: fakeRunner({ stdout: ok('named') }, calls) });
    await expect(c.complete('name this')).resolves.toBe('named');
    expect(calls[0]!.input).toBe('name this');
    expect(calls[0]!.argv[calls[0]!.argv.indexOf('--model') + 1]).toBe('haiku');
  });

  it('passes a model override and a custom executable through', async () => {
    const calls: Call[] = [];
    const c = new TestCompletion({ backend: 'claude-cli', model: 'sonnet', command: '/opt/claude', runner: fakeRunner({ stdout: ok('x') }, calls) });
    await c.complete('p');
    expect(calls[0]!.command).toBe('/opt/claude');
    expect(calls[0]!.argv[calls[0]!.argv.indexOf('--model') + 1]).toBe('sonnet');
  });

  it('propagates a ProcessContext denial without spawning', async () => {
    const calls: Call[] = [];
    const sink = new CapturingProcessAuditSink();
    const c = new TestCompletion({ backend: 'claude-cli', processCtx: { allowList: [], audit: sink }, runner: fakeRunner({ stdout: ok('x') }, calls) });
    await expect(c.complete('p')).rejects.toBeInstanceOf(ProcessContextDenied);
    expect(calls).toHaveLength(0);
    expect(sink.records[0]?.source).toBe('chips/claude-completion:unit-test');
  });

  it('surfaces a CLI failure as a throw for the caller to map', async () => {
    const c = new TestCompletion({ backend: 'claude-cli', runner: fakeRunner({ spawnError: 'ENOENT' }) });
    await expect(c.complete('p')).rejects.toBeInstanceOf(ClaudeCliTextError);
  });
});

describe('claudeCompletionOptionsFromEnv', () => {
  it('picks claude-cli without a key and sdk with one', () => {
    expect(claudeCompletionOptionsFromEnv({})).toEqual({ backend: 'claude-cli' });
    expect(claudeCompletionOptionsFromEnv({ ANTHROPIC_API_KEY: 'k' }, ' m ')).toEqual({ backend: 'sdk', apiKey: 'k', model: 'm' });
  });
  it('returns null for sdk without a key, and threads SC_CLAUDE_BIN', () => {
    expect(claudeCompletionOptionsFromEnv({ SC_LLM_BACKEND: 'sdk' })).toBeNull();
    expect(claudeCompletionOptionsFromEnv({ SC_CLAUDE_BIN: '/opt/claude' }, 'opus')).toEqual({ backend: 'claude-cli', model: 'opus', command: '/opt/claude' });
  });
});
