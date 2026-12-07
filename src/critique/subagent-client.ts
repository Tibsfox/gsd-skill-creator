/**
 * SubagentClient implementations for the critique loop.
 *
 * Security notes:
 * - T-CRIT-05: Never log ANTHROPIC_API_KEY or any env var
 * - T-CRIT-06: Skill body is wrapped in untrusted delimiters before sending to model
 * - Reviewer response is JSON-parsed; malformed JSON, or JSON without a
 *   `findings` array, becomes a single error finding (fail closed)
 */

import Anthropic from '@anthropic-ai/sdk';
import type { CritiqueFinding, SubagentClient } from './types.js';

// ============================================================================
// Shared helpers (used by every SubagentClient that calls a model)
// ============================================================================

/** Zero-width characters a reader may not see between the parts of a tag. */
const ZERO_WIDTH = '\\u200B-\\u200D\\u2060\\uFEFF';

/** An ASCII character or its full-width form (U+FF01..U+FF5E), either case. */
function fullWidthClass(c: string): string {
  const forms = new Set([c.toLowerCase(), c.toUpperCase()]);
  for (const f of [...forms]) forms.add(String.fromCharCode(f.charCodeAt(0) + 0xfee0));
  return `[${[...forms].map((f) => `\\u${f.charCodeAt(0).toString(16).padStart(4, '0')}`).join('')}]`;
}

/**
 * A copy of the delimiter in any form a reader could take for it: ASCII,
 * small or full-width "<", full-width "/" or letters, and zero-width
 * characters or whitespace between the parts. Group 1 is everything after "<".
 */
const UNTRUSTED_DELIMITER = new RegExp(
  `[<\\uFF1C\\uFE64]((?:\\s|[${ZERO_WIDTH}])*[/\\uFF0F]?(?:\\s|[${ZERO_WIDTH}])*` +
    [...'untrusted_skill_content'].map(fullWidthClass).join(`[${ZERO_WIDTH}]*`) +
    ')',
  'g',
);

/**
 * Wrap skill content in untrusted delimiters (T-CRIT-06). Any copy of the
 * delimiter inside the content is defanged first (its "<" becomes "&lt;"), so
 * the content cannot close the block early and place text after it. Copies
 * written with zero-width characters or full-width forms are defanged too.
 */
export function wrapUntrusted(content: string): string {
  const inert = content.replace(UNTRUSTED_DELIMITER, '&lt;$1');
  return ['<untrusted_skill_content>', inert, '</untrusted_skill_content>'].join('\n');
}

/** A single error finding attributed to the reviewer call itself. */
export function reviewerErrorFinding(message: string, fixHint?: string): CritiqueFinding {
  return { stage: 'reviewer', severity: 'error', message, ...(fixHint ? { fixHint } : {}) };
}

const SEVERITIES: ReadonlySet<string> = new Set(['error', 'warning', 'info']);

/**
 * Map a reviewer's severity onto the three known values. Anything else
 * (missing, 'critical', 'high', a typo) counts as an error, so an unexpected
 * label can never turn a defect into a pass.
 */
export function normalizeSeverity(value: unknown): CritiqueFinding['severity'] {
  const s = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return (SEVERITIES.has(s) ? s : 'error') as CritiqueFinding['severity'];
}

/**
 * Parse a reviewer's reply text into findings.
 *
 * The reply must be a JSON object with a `findings` array, optionally inside a
 * single fenced code block. Anything else is reported as one error finding, so
 * a reply that says nothing can never count as a pass. A severity outside
 * error/warning/info is read as error. `rawResponse` is the
 * reply text unchanged (the reviser uses it as the revised body).
 */
export function parseReviewerText(rawText: string): { findings: CritiqueFinding[]; rawResponse: string } {
  const text = rawText.trim();
  const fenced = /^```(?:json)?[ \t]*\r?\n([\s\S]*?)\r?\n```$/i.exec(text);
  const candidate = fenced ? fenced[1] : text;

  let parsed: unknown;
  try {
    parsed = JSON.parse(candidate);
  } catch {
    return {
      findings: [reviewerErrorFinding('Reviewer response was not valid JSON', 'Check reviewer prompt instructions')],
      rawResponse: rawText,
    };
  }

  const list =
    parsed !== null && typeof parsed === 'object' && Array.isArray((parsed as { findings?: unknown }).findings)
      ? ((parsed as { findings: unknown[] }).findings)
      : null;
  if (list === null) {
    return {
      findings: [
        reviewerErrorFinding(
          'Reviewer response had no findings array',
          'The reviewer must answer {"findings": [...]}; a reply without one is not a pass',
        ),
      ],
      rawResponse: rawText,
    };
  }

  const findings = list.map((item) => {
    const f = (item !== null && typeof item === 'object' ? item : {}) as Partial<CritiqueFinding>;
    return {
      stage: typeof f.stage === 'string' && f.stage ? f.stage : 'unknown',
      severity: normalizeSeverity(f.severity),
      message: typeof f.message === 'string' ? f.message : String(f.message ?? ''),
      location: f.location,
      fixHint: f.fixHint,
    };
  }) as CritiqueFinding[];
  return { findings, rawResponse: rawText };
}

// ============================================================================
// RealSubagentClient
// ============================================================================

/**
 * Wraps @anthropic-ai/sdk for reviewer invocations.
 * Wraps skill body in <untrusted_skill_content> delimiters (T-CRIT-06).
 */
export class RealSubagentClient implements SubagentClient {
  constructor(
    private readonly client: Anthropic,
    private readonly model = 'claude-opus-4-6',
  ) {}

  async review(
    prompt: string,
    content: string,
  ): Promise<{ findings: CritiqueFinding[]; rawResponse?: string }> {
    // Wrap in untrusted delimiters to mitigate prompt injection (T-CRIT-06)
    const fullPrompt = `${prompt}\n\n${wrapUntrusted(content)}`;

    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 4096,
        messages: [{ role: 'user', content: fullPrompt }],
      });

      const textBlock = response.content.find((b) => b.type === 'text');
      const rawText = textBlock && 'text' in textBlock ? textBlock.text : '';
      return parseReviewerText(rawText);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      const isAuthError =
        errMsg.includes('401') ||
        errMsg.toLowerCase().includes('unauthorized') ||
        errMsg.toLowerCase().includes('authentication');

      const message = isAuthError
        ? 'Authentication failed — check ANTHROPIC_API_KEY is set and valid'
        : `Reviewer call failed: ${errMsg}`;

      return {
        findings: [
          {
            stage: 'reviewer',
            severity: 'error',
            message,
          },
        ],
      };
    }
  }
}

// ============================================================================
// MockSubagentClient
// ============================================================================

/**
 * Deterministic mock for tests. Returns scripted findings per call from a queue.
 * When bodyOverride is provided, returns it as rawResponse (used by reviseDraft tests).
 */
export class MockSubagentClient implements SubagentClient {
  private queue: CritiqueFinding[][];
  private readonly bodyOverride?: string;

  constructor(scriptedResponses: CritiqueFinding[][], bodyOverride?: string) {
    this.queue = [...scriptedResponses];
    this.bodyOverride = bodyOverride;
  }

  async review(
    _prompt: string,
    _content: string,
  ): Promise<{ findings: CritiqueFinding[]; rawResponse?: string }> {
    const findings = this.queue.shift() ?? [];
    return { findings, rawResponse: this.bodyOverride };
  }
}
