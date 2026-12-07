/**
 * One text completion through the Claude Code CLI in print mode (`claude -p`).
 *
 * Why: a Claude subscription signs in to Claude Code with OAuth, and the
 * Messages API does not accept that token for direct SDK calls (every call
 * comes back `429 rate_limit_error`). On a machine without ANTHROPIC_API_KEY,
 * an LLM call site therefore runs through the CLI, which uses the login.
 *
 * The call uses the same isolated argument vector as the critique reviewers
 * ({@link claudeCliArgs}: no tools, `--safe-mode`, `--strict-mcp-config`, no
 * saved session, no permission prompts), runs from the OS temp dir, and puts
 * the prompt on stdin, never in argv. Every spawn passes the ProcessContext
 * chokepoint first.
 *
 * At most {@link DEFAULT_CLI_TEXT_CONCURRENCY} of these children run at a time
 * in one process; further calls wait their turn. A call site that fans out
 * (one completion per concept or per cluster) therefore cannot start an
 * unbounded number of CLI processes.
 *
 * Differences from the Messages API path: the CLI takes no temperature or
 * max-token setting, and it is gated by ProcessContext rather than
 * EgressContext. Failure is closed: a start failure, a timeout, a non-zero
 * exit, an error result or a missing structured reply throws.
 *
 * @module chips/claude-cli-text
 */

import { tmpdir } from 'node:os';
import { ensureProcessAllowed, type ProcessContext } from '../security/process-context.js';
import { claudeCliArgs, spawnClaudeCli, type ClaudeCliRunner } from '../critique/claude-cli-client.js';

/** Where an LLM call site sends its request. */
export type LlmBackend = 'sdk' | 'claude-cli';

type Env = Record<string, string | undefined>;

/**
 * Pick the backend for the general LLM call sites.
 *
 *   SC_LLM_BACKEND=claude-cli  `claude -p` on the Claude Code login
 *   SC_LLM_BACKEND=sdk         Messages API with ANTHROPIC_API_KEY
 *   (unset)                    sdk when ANTHROPIC_API_KEY is set, else claude-cli
 */
export function resolveLlmBackend(env: Env = process.env): LlmBackend {
  const explicit = env.SC_LLM_BACKEND?.trim();
  if (explicit) {
    if (explicit === 'claude-cli' || explicit === 'sdk') return explicit;
    throw new Error(`SC_LLM_BACKEND must be "claude-cli" or "sdk", got "${explicit}"`);
  }
  return env.ANTHROPIC_API_KEY ? 'sdk' : 'claude-cli';
}

/** Default kill timer for one completion. */
export const DEFAULT_CLI_TEXT_TIMEOUT_MS = 180_000;

/** Most `claude -p` children this module runs at one time in a process. */
export const DEFAULT_CLI_TEXT_CONCURRENCY = 4;

/** The limit of each call now running; its length is the active count. */
const activeLimits: number[] = [];
const waitingCalls: Array<() => void> = [];

/** True when one more call may start without breaking any running call's limit. */
function slotFree(limit: number): boolean {
  const active = activeLimits.length;
  return active < limit && activeLimits.every((l) => active < l);
}

/**
 * Run `task` once fewer than `limit` calls are active and every running call's
 * own limit still allows one more, so a bound holds while its call runs even
 * when callers pass different limits. The slot is released when the task
 * settles, pass or fail, and every waiter re-checks. The kill timer of a call
 * starts when its child starts, so time spent waiting here does not count
 * against it.
 *
 * Trade-off with mixed limits: admission is work-conserving, not FIFO. A
 * waiter that fits starts even when an earlier waiter with a smaller limit
 * cannot, so under a steady backlog of larger-limit calls a limit-1 call can
 * wait until that backlog drains. Every call site in src/ uses the default
 * limit, where all waiters are equal and order is FIFO in practice.
 */
async function withCliSlot<T>(limit: number, task: () => Promise<T>): Promise<T> {
  while (!slotFree(limit)) {
    await new Promise<void>((resolve) => waitingCalls.push(resolve));
  }
  activeLimits.push(limit);
  try {
    return await task();
  } finally {
    activeLimits.splice(activeLimits.indexOf(limit), 1);
    for (const wake of waitingCalls.splice(0)) wake();
  }
}

export interface ClaudeCliTextOptions {
  /** Model alias or full name passed to --model. */
  model: string;
  /** Caller label recorded by the ProcessContext audit (e.g. 'scan-arxiv/ranker'). */
  source: string;
  /** Executable to run (default 'claude'). */
  command?: string;
  /** Working directory (default: the OS temp dir). */
  cwd?: string;
  /** Kill the call after this many milliseconds (default 180000). */
  timeoutMs?: number;
  /** Injected runner (tests). */
  runner?: ClaudeCliRunner;
  /** ProcessContext chokepoint; a denial throws before anything starts. */
  ctx?: ProcessContext;
  /**
   * Require a reply matching this JSON Schema. The return value is then the
   * JSON text of the CLI's `structured_output`.
   */
  jsonSchema?: Readonly<Record<string, unknown>>;
  /** Extra arguments appended after the isolated base vector. */
  extraArgs?: readonly string[];
  /**
   * Most children running at once across this process (default 4). Values
   * below 1 or non-integers fall back to the default. A call with a smaller
   * limit than concurrent callers can be overtaken by them (see withCliSlot).
   */
  maxConcurrent?: number;
}

/** A failed CLI completion (start failure, timeout, exit, error result, shape). */
export class ClaudeCliTextError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ClaudeCliTextError';
  }
}

interface PrintResultEnvelope {
  subtype?: string;
  is_error?: boolean;
  result?: unknown;
  structured_output?: unknown;
  api_error_status?: unknown;
}

function tail(text: string, n = 300): string {
  const t = text.trim();
  return t.length > n ? `…${t.slice(-n)}` : t;
}

/** The argument vector {@link claudeCliText} runs for these options. */
export function claudeCliTextArgs(opts: Pick<ClaudeCliTextOptions, 'model' | 'jsonSchema' | 'extraArgs'>): string[] {
  return [...claudeCliArgs(opts.model, opts.jsonSchema), ...(opts.extraArgs ?? [])];
}

/**
 * Run one completion and return the reply text (or, with `jsonSchema`, the
 * JSON text of the structured reply). Throws {@link ClaudeCliTextError} on any
 * failure and ProcessContextDenied when the chokepoint refuses the spawn.
 */
export async function claudeCliText(prompt: string, opts: ClaudeCliTextOptions): Promise<string> {
  const command = opts.command ?? 'claude';
  const argv = claudeCliTextArgs(opts);
  const cwd = opts.cwd ?? tmpdir();
  const timeoutMs = opts.timeoutMs ?? DEFAULT_CLI_TEXT_TIMEOUT_MS;

  ensureProcessAllowed(opts.ctx, opts.source, 'spawn', command, argv, `cwd=${cwd}`);

  const limit =
    Number.isInteger(opts.maxConcurrent) && (opts.maxConcurrent as number) >= 1
      ? (opts.maxConcurrent as number)
      : DEFAULT_CLI_TEXT_CONCURRENCY;
  const run = await withCliSlot(limit, () =>
    (opts.runner ?? spawnClaudeCli)(command, argv, prompt, { cwd, timeoutMs }),
  );

  if (run.spawnError !== undefined) {
    throw new ClaudeCliTextError(`${command} could not start (${run.spawnError}); install Claude Code and sign in, or set ANTHROPIC_API_KEY`);
  }
  if (run.timedOut) {
    throw new ClaudeCliTextError(`${command} timed out after ${timeoutMs} ms`);
  }

  let envelope: PrintResultEnvelope;
  try {
    envelope = JSON.parse(run.stdout) as PrintResultEnvelope;
  } catch {
    const detail = tail(run.stderr) || tail(run.stdout);
    throw new ClaudeCliTextError(`${command} returned non-JSON stdout (exited ${run.exitCode})${detail ? `: ${detail}` : ''}`);
  }

  if (envelope.is_error === true) {
    const said = typeof envelope.result === 'string' ? tail(envelope.result, 300) : 'unknown error';
    const status = envelope.api_error_status != null ? ` (API status ${String(envelope.api_error_status)})` : '';
    throw new ClaudeCliTextError(`${command} error${status}: ${said}`);
  }
  if (run.exitCode !== 0 || envelope.subtype !== 'success' || typeof envelope.result !== 'string') {
    throw new ClaudeCliTextError(`${command} exited ${run.exitCode} (${envelope.subtype ?? 'no subtype'}) without a result`);
  }

  if (opts.jsonSchema) {
    const structured = envelope.structured_output;
    if (structured === null || typeof structured !== 'object') {
      throw new ClaudeCliTextError(`${command} reply did not match the requested schema (no structured output)`);
    }
    return JSON.stringify(structured);
  }
  return envelope.result;
}
