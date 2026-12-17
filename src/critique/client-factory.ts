/**
 * Choose the reviewer backend for `critique`, `test-triggering` and `skill ship`.
 *
 *   SC_CRITIQUE_BACKEND=claude-cli  run reviewers through `claude -p` (subscription login)
 *   SC_CRITIQUE_BACKEND=sdk         call the Messages API with ANTHROPIC_API_KEY
 *   (unset)                         sdk when ANTHROPIC_API_KEY is set, else claude-cli
 *
 *   SC_CRITIQUE_MODEL   model for the reviewer (claude-cli default 'opus';
 *                       sdk default is RealSubagentClient's)
 *   SC_CLAUDE_BIN       executable for the claude-cli backend (default 'claude')
 *   SC_CRITIQUE_TIMEOUT_S  seconds before one claude-cli reviewer call is cut
 *                       off (default 300); `--reviewer-timeout` overrides it
 *
 * A subscription's OAuth token is not accepted by the Messages API for direct
 * calls, so exporting it as ANTHROPIC_AUTH_TOKEN does not make the sdk backend
 * work; the default picks claude-cli in that case.
 */

import Anthropic from '@anthropic-ai/sdk';
import { ClaudeCliSubagentClient, DEFAULT_CLAUDE_CLI_MODEL, FINDINGS_JSON_SCHEMA } from './claude-cli-client.js';
import { RealSubagentClient } from './subagent-client.js';
import type { SubagentClient } from './types.js';

export type CritiqueBackend = 'claude-cli' | 'sdk';

type Env = Record<string, string | undefined>;

export function resolveCritiqueBackend(env: Env = process.env): CritiqueBackend {
  const explicit = env.SC_CRITIQUE_BACKEND?.trim();
  if (explicit) {
    if (explicit === 'claude-cli' || explicit === 'sdk') return explicit;
    throw new Error(`SC_CRITIQUE_BACKEND must be "claude-cli" or "sdk", got "${explicit}"`);
  }
  return env.ANTHROPIC_API_KEY ? 'sdk' : 'claude-cli';
}

/** One line for the CLI log, e.g. "claude-cli (model opus)". */
export function describeCritiqueBackend(env: Env = process.env): string {
  const backend = resolveCritiqueBackend(env);
  const model = env.SC_CRITIQUE_MODEL?.trim();
  if (backend === 'sdk') return `sdk (model ${model || 'default'})`;
  return `claude-cli (model ${model || DEFAULT_CLAUDE_CLI_MODEL})`;
}

/** The longest delay Node's setTimeout can hold: 2^31 - 1 ms (2147483.647 s). */
export const MAX_REVIEWER_TIMEOUT_MS = 2 ** 31 - 1;

/**
 * Reviewer call timeout in milliseconds for the claude-cli backend: the
 * explicit value (the `--reviewer-timeout` flag, in seconds) when given, else
 * SC_CRITIQUE_TIMEOUT_S, else undefined (the client's default, 300 s).
 *
 * Why: some skills near the 15,000-character cap timed out at 300 s in every
 * one of three runs, and a timeout fails the critique gate without a finding
 * (2026-12-12). A bad value throws, like an unknown backend name, so a typo
 * never falls back to the default without notice. That includes a value
 * above MAX_REVIEWER_TIMEOUT_MS: Node's setTimeout keeps its delay in a
 * signed 32-bit integer and runs a larger one after 1 ms, which would cut
 * every reviewer call off at once.
 */
export function resolveReviewerTimeoutMs(env: Env = process.env, seconds?: string): number | undefined {
  const raw = (seconds ?? env.SC_CRITIQUE_TIMEOUT_S)?.trim();
  if (raw === undefined || raw === '') return undefined;
  const s = Number(raw);
  if (!Number.isFinite(s) || s <= 0) {
    throw new Error(`reviewer timeout must be a positive number of seconds, got "${raw}"`);
  }
  const ms = Math.round(s * 1000);
  if (ms > MAX_REVIEWER_TIMEOUT_MS) {
    throw new Error(
      `reviewer timeout must be at most ${MAX_REVIEWER_TIMEOUT_MS / 1000} seconds (about 24.8 days, the longest delay Node's setTimeout can hold), got "${raw}"`,
    );
  }
  return ms;
}

export interface CreateSubagentClientOptions {
  /**
   * The caller expects a findings list (critique reviewers). The claude-cli
   * backend then has the CLI enforce FINDINGS_JSON_SCHEMA; the sdk backend
   * relies on the prompt and the fail-closed parser.
   */
  structuredFindings?: boolean;
  /** Reviewer call timeout in seconds, as given on the command line (claude-cli backend). */
  reviewerTimeout?: string;
}

export function createSubagentClient(
  env: Env = process.env,
  opts: CreateSubagentClientOptions = {},
): SubagentClient {
  const backend = resolveCritiqueBackend(env);
  const model = env.SC_CRITIQUE_MODEL?.trim() || undefined;
  const timeoutMs = resolveReviewerTimeoutMs(env, opts.reviewerTimeout);
  if (backend === 'sdk') {
    return new RealSubagentClient(new Anthropic(), model);
  }
  return new ClaudeCliSubagentClient({
    model,
    command: env.SC_CLAUDE_BIN?.trim() || undefined,
    jsonSchema: opts.structuredFindings ? FINDINGS_JSON_SCHEMA : undefined,
    timeoutMs,
  });
}
