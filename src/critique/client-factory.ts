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

export interface CreateSubagentClientOptions {
  /**
   * The caller expects a findings list (critique reviewers). The claude-cli
   * backend then has the CLI enforce FINDINGS_JSON_SCHEMA; the sdk backend
   * relies on the prompt and the fail-closed parser.
   */
  structuredFindings?: boolean;
}

export function createSubagentClient(
  env: Env = process.env,
  opts: CreateSubagentClientOptions = {},
): SubagentClient {
  const backend = resolveCritiqueBackend(env);
  const model = env.SC_CRITIQUE_MODEL?.trim() || undefined;
  if (backend === 'sdk') {
    return new RealSubagentClient(new Anthropic(), model);
  }
  return new ClaudeCliSubagentClient({
    model,
    command: env.SC_CLAUDE_BIN?.trim() || undefined,
    jsonSchema: opts.structuredFindings ? FINDINGS_JSON_SCHEMA : undefined,
  });
}
