/**
 * Claude-API-backed ClaimCompletion — the live backend for the LLM claim
 * extractor scaffold ({@link ./llm-claim-extractor.ts}). Opt-in, default OFF.
 *
 * A thin wrapper over the shared {@link ../../chips/claude-completion.js
 * ClaudeCompletion} base (egress-gated AnthropicChip, one user message,
 * temperature 0). `complete(prompt)` forwards the caller's prompt VERBATIM — the
 * prompt already fences the untrusted draft (buildClaimExtractionPrompt), so the
 * draft is never re-embedded outside that fence.
 *
 * The completion is produced only through {@link createClaudeClaimCompletion},
 * a gated factory that returns null unless the `SC_CLAIM_LLM` opt-in flag is
 * set — so nothing reaches a model by default (the extractor stays inert with a
 * null completion). With the flag, it uses ANTHROPIC_API_KEY when set, else
 * `claude -p` on the Claude Code login.
 *
 * @module citations/verify/claude-claim-completion
 */

import {
  ClaudeCompletion,
  claudeCompletionOptionsFromEnv,
  type ClaudeCompletionOptions,
} from '../../chips/claude-completion.js';
import type { ClaimCompletion } from './llm-claim-extractor.js';

/** Output-token bound — defends against a runaway completion. */
const DEFAULT_MAX_TOKENS = 2048;

/** Construction knobs for {@link ClaudeClaimCompletion}; see {@link ClaudeCompletionOptions}. */
export type ClaudeClaimCompletionOptions = ClaudeCompletionOptions;

/**
 * A real {@link ClaimCompletion} over one of two backends: the Anthropic
 * Messages API (sdk, with ANTHROPIC_API_KEY) or `claude -p` on the Claude Code
 * login (claude-cli). Any API/HTTP/CLI error surfaces as a throw here; the
 * extractor's best-effort layer ({@link ./llm-claim-extractor.js
 * extractClaimsWithLlm}) maps it to `[]`. An `EgressContextDenied` (sdk) or a
 * `ProcessContextDenied` (claude-cli) also propagates.
 */
export class ClaudeClaimCompletion extends ClaudeCompletion implements ClaimCompletion {
  constructor(options: ClaudeClaimCompletionOptions = {}) {
    super('claim-extractor', DEFAULT_MAX_TOKENS, options);
  }
}

/**
 * Gated factory. Returns a live completion ONLY when the operator has explicitly
 * opted in — otherwise null (the extractor stays inert: no network, no cost, no
 * non-determinism):
 *   - `SC_CLAIM_LLM` truthy (1/true/on) is required
 *   - with `ANTHROPIC_API_KEY` the completion calls the Messages API; without
 *     it, it runs `claude -p` on the Claude Code login
 *     ({@link claudeCompletionOptionsFromEnv}; `SC_LLM_BACKEND=sdk` with no key
 *     returns null)
 * `SC_CLAIM_LLM_MODEL` optionally overrides the model.
 */
export function createClaudeClaimCompletion(
  env: Record<string, string | undefined> = process.env,
): ClaimCompletion | null {
  const enabled = /^(1|true|on)$/i.test((env.SC_CLAIM_LLM ?? '').trim());
  if (!enabled) return null;

  const options = claudeCompletionOptionsFromEnv(env, env.SC_CLAIM_LLM_MODEL);
  return options ? new ClaudeClaimCompletion(options) : null;
}
