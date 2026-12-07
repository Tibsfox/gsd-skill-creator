/**
 * Shared base for the opt-in, Claude-backed LLM completion wrappers — the claim
 * extractor's {@link ../citations/verify/claude-claim-completion.js ClaudeClaimCompletion},
 * the try-session author's {@link ../college/llm-try-session-author.js ClaudeAuthorCompletion},
 * and the distill namer's {@link ../cartridge/distill-namer-llm.js ClaudeNamerCompletion}.
 * Those three were byte-identical AnthropicChip wrappers differing only in the
 * chip's caller `name` and a default output-token bound; this collapses that
 * duplication into one place.
 *
 * Two backends:
 * - `sdk` (default): wraps the egress-gated {@link ./anthropic-chip.js AnthropicChip}
 *   rather than opening its own network call site, so the EgressContext
 *   chokepoint audit stays clean and every request routes through the chip's
 *   `ensureEgressAllowed`. Needs ANTHROPIC_API_KEY. Temperature is pinned to 0
 *   and max_tokens is bounded.
 * - `claude-cli`: runs `claude -p` on the Claude Code login through
 *   {@link ./claude-cli-text.js claudeCliText} (isolated, no tools), gated by
 *   the ProcessContext chokepoint. The CLI takes no temperature or max-token
 *   setting, so neither applies on this backend.
 *
 * `complete(prompt)` forwards the caller's prompt VERBATIM as a single user
 * message on either backend. {@link claudeCompletionOptionsFromEnv} picks the
 * backend for the opt-in factories.
 *
 * The `complete(prompt): Promise<string>` shape structurally satisfies the
 * ClaimCompletion / AuthorCompletion / NamerCompletion seams, so subclasses can
 * `implements` their local interface without a nominal dependency on this module.
 *
 * @module chips/claude-completion
 */

import { AnthropicChip } from './anthropic-chip.js';
import { NULL_EGRESS_AUDIT_SINK, type EgressContext } from '../security/egress-context.js';
import type { ProcessContext } from '../security/process-context.js';
import type { ClaudeCliRunner } from '../critique/claude-cli-client.js';
import { claudeCliText, resolveLlmBackend, type LlmBackend } from './claude-cli-text.js';

/** The only host these completions are permitted to reach. */
const ANTHROPIC_ALLOW = 'https://api.anthropic.com/';

/**
 * Cheap default model, pinned to Haiku 4.5; each wrapper's factory may override
 * per env. No longer the newest Haiku: the CLI 'haiku' alias below now
 * resolves to Haiku 5.5 on the Anthropic API (see claude-sdk-models.ts).
 */
const DEFAULT_CLAUDE_MODEL = 'claude-haiku-4-5-20251001';

/** The haiku tier as a CLI alias (it follows the alias, not the pinned id above). */
const DEFAULT_CLAUDE_CLI_MODEL = 'haiku';

/** Construction knobs shared by every Claude-backed completion wrapper. */
export interface ClaudeCompletionOptions {
  /** Claude model id. Default {@link DEFAULT_CLAUDE_MODEL}. */
  model?: string;
  /** Max output tokens. Default is the subclass's per-use bound. */
  maxTokens?: number;
  /** Explicit API key; falls back to ANTHROPIC_API_KEY inside the chip. */
  apiKey?: string;
  /**
   * Egress context. Defaults to an allow-list of only the Anthropic host, so a
   * misconfigured caller cannot reach anywhere else. Pass a denying context to
   * exercise the chokepoint in tests. sdk backend only.
   */
  ctx?: EgressContext;
  /** 'sdk' (default) or 'claude-cli'. */
  backend?: LlmBackend;
  /** claude-cli: ProcessContext chokepoint for the spawn. */
  processCtx?: ProcessContext;
  /** claude-cli: executable to run (default 'claude'). */
  command?: string;
  /** claude-cli: injected runner (tests). */
  runner?: ClaudeCliRunner;
  /** claude-cli: kill timer in milliseconds. */
  timeoutMs?: number;
}

/**
 * Options for an opt-in factory, or null when the chosen backend cannot run.
 * The backend comes from {@link resolveLlmBackend}: sdk when ANTHROPIC_API_KEY
 * is set (or SC_LLM_BACKEND=sdk), else claude-cli. sdk without a key yields
 * null. `model` is the factory's per-use override (e.g. SC_CLAIM_LLM_MODEL);
 * SC_CLAUDE_BIN overrides the claude-cli executable.
 */
export function claudeCompletionOptionsFromEnv(
  env: Record<string, string | undefined>,
  model?: string,
): ClaudeCompletionOptions | null {
  const backend = resolveLlmBackend(env);
  const m = model?.trim();
  if (backend === 'sdk') {
    if (!env.ANTHROPIC_API_KEY) return null;
    // Forward the key from the injected env so the completion is usable when
    // env !== process.env (DI/testing); the chip would otherwise read only the
    // real process.env and drop an injected key.
    return { backend: 'sdk', apiKey: env.ANTHROPIC_API_KEY, ...(m ? { model: m } : {}) };
  }
  const command = env.SC_CLAUDE_BIN?.trim();
  return { backend: 'claude-cli', ...(m ? { model: m } : {}), ...(command ? { command } : {}) };
}

/**
 * A minimal Claude completion. Any API/HTTP/CLI error surfaces as a throw from
 * {@link complete}; each caller's best-effort layer decides how to map it. An
 * `EgressContextDenied` (sdk) or `ProcessContextDenied` (claude-cli) also
 * propagates.
 *
 * Abstract: construct a concrete subclass that fixes the chip's caller `name`
 * and a default output-token bound.
 */
export abstract class ClaudeCompletion {
  private readonly chip: AnthropicChip | null;
  private readonly maxTokens: number;
  private readonly name: string;
  private readonly cli: ClaudeCompletionOptions | null;

  /**
   * @param name             chip caller name (identifies the request source)
   * @param defaultMaxTokens output-token bound when `options.maxTokens` is unset
   * @param options          per-instance overrides
   */
  protected constructor(
    name: string,
    defaultMaxTokens: number,
    options: ClaudeCompletionOptions = {},
  ) {
    this.name = name;
    this.maxTokens = options.maxTokens ?? defaultMaxTokens;
    if (options.backend === 'claude-cli') {
      this.chip = null;
      this.cli = options;
      return;
    }
    this.cli = null;
    const ctx: EgressContext = options.ctx ?? {
      allowList: [ANTHROPIC_ALLOW],
      audit: NULL_EGRESS_AUDIT_SINK,
    };
    this.chip = new AnthropicChip(
      {
        type: 'anthropic',
        name,
        defaultModel: options.model ?? DEFAULT_CLAUDE_MODEL,
        ...(options.apiKey ? { apiKey: options.apiKey } : {}),
      },
      ctx,
    );
  }

  /**
   * Forward `prompt` as one user message. sdk: temperature 0, bounded
   * max_tokens. claude-cli: one isolated `claude -p` call.
   */
  async complete(prompt: string): Promise<string> {
    if (this.cli) {
      return claudeCliText(prompt, {
        model: this.cli.model ?? DEFAULT_CLAUDE_CLI_MODEL,
        source: `chips/claude-completion:${this.name}`,
        ...(this.cli.command ? { command: this.cli.command } : {}),
        ...(this.cli.runner ? { runner: this.cli.runner } : {}),
        ...(this.cli.processCtx ? { ctx: this.cli.processCtx } : {}),
        ...(this.cli.timeoutMs ? { timeoutMs: this.cli.timeoutMs } : {}),
      });
    }
    const chip = this.chip;
    if (!chip) throw new Error('ClaudeCompletion has no backend');
    const res = await chip.chat([{ role: 'user', content: prompt }], {
      maxTokens: this.maxTokens,
      temperature: 0,
    });
    return res.content;
  }
}
