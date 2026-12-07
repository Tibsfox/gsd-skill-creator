import Anthropic from '@anthropic-ai/sdk';
import { isWithinTokenLimit, encode } from 'gpt-tokenizer';
import type { TokenCountResult } from '../types/application.js';
import { SDK_SONNET_MODEL } from '../chips/claude-sdk-models.js';

export class TokenCounter {
  private client: Anthropic | null = null;
  private cache = new Map<string, TokenCountResult>();

  /**
   * @param apiKey Messages API key for exact counts via `countTokens`.
   *   Without it (including a Claude Code subscription login, whose OAuth
   *   token the API does not accept, and which has no CLI equivalent of
   *   `countTokens`), counts are the offline gpt-tokenizer estimate.
   */
  constructor(apiKey?: string) {
    if (apiKey) {
      this.client = new Anthropic({ apiKey });
    }
  }

  // Fast check without full encoding - use for quick budget validation
  isWithinBudget(text: string, budget: number): boolean {
    const result = isWithinTokenLimit(text, budget);
    return result !== false;
  }

  // Get token count with fallback strategy
  async count(text: string, useApi: boolean = false): Promise<TokenCountResult> {
    // Check cache first (token counts are deterministic)
    const cacheKey = this.hashContent(text);
    const cached = this.cache.get(cacheKey);
    if (cached !== undefined) {
      return { ...cached };
    }

    // Try API if requested and available
    if (useApi && this.client) {
      try {
        const response = await this.client.messages.countTokens({
          model: SDK_SONNET_MODEL,
          messages: [{ role: 'user', content: text }]
        });
        const result: TokenCountResult = { count: response.input_tokens, source: 'api', confidence: 'high' };
        this.cache.set(cacheKey, result);
        return { ...result };
      } catch {
        // Fall through to offline estimation
      }
    }

    // Offline estimation using gpt-tokenizer
    const tokens = encode(text);
    const result: TokenCountResult = { count: tokens.length, source: 'estimate', confidence: 'medium' };
    this.cache.set(cacheKey, result);
    return { ...result };
  }

  // Count multiple texts efficiently
  async countBatch(texts: string[]): Promise<TokenCountResult[]> {
    return Promise.all(texts.map(text => this.count(text)));
  }

  // Calculate budget from context window size and percentage
  calculateBudget(contextSize: number, percent: number = 0.03): number {
    return Math.floor(contextSize * percent);
  }

  // Clear cache (for testing or when skills change)
  clearCache(): void {
    this.cache.clear();
  }

  // Simple hash for cache key
  private hashContent(text: string): string {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }
}
