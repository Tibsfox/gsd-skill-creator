import { describe, it, expect } from 'vitest';
import { TokenCounter } from './token-counter.js';

describe('TokenCounter cache', () => {
  it('returns an identical result when the same text is counted twice', async () => {
    const counter = new TokenCounter();
    const text = 'The quick brown fox jumps over the lazy dog.';
    const first = await counter.count(text);
    const second = await counter.count(text);
    expect(second).toEqual(first);
  });

  it('keeps the api source of an exact count read back from the cache', async () => {
    const counter = new TokenCounter();
    // Stand-in for the Messages API client; no network call is made.
    (counter as unknown as { client: unknown }).client = {
      messages: { countTokens: async () => ({ input_tokens: 42 }) },
    };
    const first = await counter.count('exact count text', true);
    expect(first).toEqual({ count: 42, source: 'api', confidence: 'high' });
    const second = await counter.count('exact count text');
    expect(second).toEqual(first);
  });
});
