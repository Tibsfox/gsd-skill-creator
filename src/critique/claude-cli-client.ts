/**
 * ClaudeCliSubagentClient — runs critique and triggering reviewers through the
 * Claude Code CLI in print mode (`claude -p`).
 *
 * Why: a Claude subscription signs in to Claude Code with OAuth. The Messages
 * API does not take that token for direct SDK calls (every reviewer call came
 * back `429 rate_limit_error` before any work), so on a machine without
 * ANTHROPIC_API_KEY the reviewers run through the CLI, which uses the login.
 *
 * Isolation: no built-in tools (`--tools ""`), `--safe-mode` (no CLAUDE.md,
 * skills, installed plugins, user or project hooks, or MCP servers; admin-managed
 * policy settings, managed hooks and built-in plugins still apply),
 * `--strict-mcp-config`, no saved session, nobody to answer a permission
 * prompt, and a neutral working directory (the OS temp dir). The prompt and
 * the skill content go on stdin, never in argv.
 *
 * Failure is closed: a start failure, a timeout, a non-zero exit, an error
 * result or a reply without a `findings` array each become one error finding.
 *
 * Security notes:
 * - T-CRIT-05: never logs credentials or environment variables
 * - T-CRIT-06: skill content is wrapped in untrusted delimiters
 */

import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { ensureProcessAllowed, type ProcessContext } from '../security/process-context.js';
import { parseReviewerText, reviewerErrorFinding, wrapUntrusted } from './subagent-client.js';
import type { CritiqueFinding, SubagentClient } from './types.js';

export const DEFAULT_CLAUDE_CLI_MODEL = 'opus';

/** JSON Schema for a reviewer reply: `{ findings: [{ severity, message, fixHint? }] }`. */
export const FINDINGS_JSON_SCHEMA: Readonly<Record<string, unknown>> = Object.freeze({
  type: 'object',
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          severity: { type: 'string', enum: ['error', 'warning', 'info'] },
          message: { type: 'string' },
          fixHint: { type: 'string' },
        },
        required: ['severity', 'message'],
      },
    },
  },
  required: ['findings'],
});
export const DEFAULT_CLAUDE_CLI_TIMEOUT_MS = 300_000;

/** Result of one CLI run, as the runner reports it. */
export interface ClaudeCliRunResult {
  exitCode: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  /** Set when the process could not be started at all. */
  spawnError?: string;
}

/** Runs `command argv` with `input` on stdin. Injectable for tests. */
export type ClaudeCliRunner = (
  command: string,
  argv: readonly string[],
  input: string,
  opts: { cwd: string; timeoutMs: number; killGraceMs?: number },
) => Promise<ClaudeCliRunResult>;

/** After the timeout's SIGTERM, wait this long before SIGKILL. */
export const DEFAULT_KILL_GRACE_MS = 5_000;

/**
 * The argument vector for one isolated, tool-less print-mode call. With a
 * schema, the CLI validates the reply against it and returns it as
 * `structured_output`.
 */
export function claudeCliArgs(model: string, jsonSchema?: Readonly<Record<string, unknown>>): string[] {
  const argv = [
    '-p',
    '--output-format', 'json',
    '--model', model,
    '--tools', '',
    '--safe-mode',
    '--strict-mcp-config',
    '--no-session-persistence',
    '--permission-prompts', 'none',
  ];
  if (jsonSchema) argv.push('--json-schema', JSON.stringify(jsonSchema));
  return argv;
}

/**
 * Default runner: spawn without a shell, write stdin, collect output, kill on
 * timeout. The call settles when the child's pipes close. The timeout sends
 * SIGTERM; when the pipes are still open after the grace period it sends
 * SIGKILL and settles then, as a timeout, so a hung child cannot hold its
 * caller for ever. A child that exits while something else holds its pipes
 * open is therefore also reported as a timeout, at that point.
 */
export const spawnClaudeCli: ClaudeCliRunner = (command, argv, input, { cwd, timeoutMs, killGraceMs }) =>
  new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let killTimer: ReturnType<typeof setTimeout> | undefined;
    const finish = (r: ClaudeCliRunResult): void => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (killTimer) clearTimeout(killTimer);
      resolve(r);
    };

    let child: ReturnType<typeof spawn>;
    try {
      child = spawn(command, [...argv], { cwd, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    } catch (err) {
      finish({ exitCode: null, stdout, stderr, timedOut, spawnError: err instanceof Error ? err.message : String(err) });
      return;
    }

    timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGTERM');
      killTimer = setTimeout(() => {
        child.kill('SIGKILL');
        child.stdout?.destroy();
        child.stderr?.destroy();
        finish({ exitCode: null, stdout, stderr, timedOut });
      }, killGraceMs ?? DEFAULT_KILL_GRACE_MS);
    }, timeoutMs);

    child.stdout?.setEncoding('utf8');
    child.stdout?.on('data', (d: string) => { stdout += d; });
    child.stderr?.setEncoding('utf8');
    child.stderr?.on('data', (d: string) => { stderr += d; });
    child.on('error', (err) => finish({ exitCode: null, stdout, stderr, timedOut, spawnError: err.message }));
    child.on('close', (code) => finish({ exitCode: code, stdout, stderr, timedOut }));
    child.stdin?.on('error', () => { /* the close or error event reports the failure */ });
    child.stdin?.end(input);
  });

export interface ClaudeCliClientOptions {
  /** Model alias or full name passed to --model (default 'opus'). */
  model?: string;
  /** Executable to run (default 'claude'). */
  command?: string;
  /** Working directory for the CLI (default: the OS temp dir). */
  cwd?: string;
  /** Kill the call after this many milliseconds (default 300000). */
  timeoutMs?: number;
  /** Injected runner (tests). */
  runner?: ClaudeCliRunner;
  /** Optional ProcessContext chokepoint. */
  ctx?: ProcessContext;
  /**
   * Require a reply matching this JSON Schema (e.g. FINDINGS_JSON_SCHEMA).
   * The findings are then read from `structured_output`; a reply without it
   * is an error finding. Leave unset for free-text replies (triggering router).
   */
  jsonSchema?: Readonly<Record<string, unknown>>;
}

interface PrintResultEnvelope {
  type?: string;
  subtype?: string;
  is_error?: boolean;
  result?: unknown;
  structured_output?: unknown;
  api_error_status?: unknown;
}

function failure(message: string, fixHint?: string): { findings: CritiqueFinding[] } {
  return { findings: [reviewerErrorFinding(message, fixHint)] };
}

function tail(text: string, n = 300): string {
  const t = text.trim();
  return t.length > n ? `…${t.slice(-n)}` : t;
}

export class ClaudeCliSubagentClient implements SubagentClient {
  constructor(private readonly opts: ClaudeCliClientOptions = {}) {}

  async review(
    prompt: string,
    content: string,
  ): Promise<{ findings: CritiqueFinding[]; rawResponse?: string }> {
    const command = this.opts.command ?? 'claude';
    const argv = claudeCliArgs(this.opts.model ?? DEFAULT_CLAUDE_CLI_MODEL, this.opts.jsonSchema);
    const timeoutMs = this.opts.timeoutMs ?? DEFAULT_CLAUDE_CLI_TIMEOUT_MS;
    const cwd = this.opts.cwd ?? tmpdir();

    // Security chokepoint: a denial propagates to the caller.
    ensureProcessAllowed(this.opts.ctx, 'critique/claude-cli-client', 'spawn', command, argv, `cwd=${cwd}`);

    const input = `${prompt}\n\n${wrapUntrusted(content)}`;
    const run = await (this.opts.runner ?? spawnClaudeCli)(command, argv, input, { cwd, timeoutMs });

    if (run.spawnError !== undefined) {
      return failure(
        `Reviewer call failed: could not start ${command} (${run.spawnError})`,
        'Install Claude Code and sign in, or set SC_CRITIQUE_BACKEND=sdk with ANTHROPIC_API_KEY',
      );
    }
    if (run.timedOut) {
      return failure(`Reviewer call timed out after ${timeoutMs} ms`);
    }

    let envelope: PrintResultEnvelope;
    try {
      envelope = JSON.parse(run.stdout) as PrintResultEnvelope;
    } catch {
      const detail = tail(run.stderr) || tail(run.stdout);
      return failure(`Reviewer call failed: ${command} exited ${run.exitCode} without a JSON result${detail ? ` (${detail})` : ''}`);
    }

    if (run.exitCode !== 0 || envelope.is_error === true || envelope.subtype !== 'success' || typeof envelope.result !== 'string') {
      const status = envelope.api_error_status != null ? `, API status ${String(envelope.api_error_status)}` : '';
      const said = typeof envelope.result === 'string' && envelope.result.trim() ? `: ${tail(envelope.result, 200)}` : '';
      return failure(`Reviewer call failed: exit ${run.exitCode}, ${envelope.subtype ?? 'no subtype'}${status}${said}`);
    }

    if (this.opts.jsonSchema) {
      const structured = envelope.structured_output;
      if (structured === null || typeof structured !== 'object') {
        return failure('Reviewer reply did not match the findings schema (no structured output)');
      }
      return parseReviewerText(JSON.stringify(structured));
    }

    return parseReviewerText(envelope.result);
  }
}
