import { describe, it, expect } from 'vitest';
import { createSubagentClient, describeCritiqueBackend, resolveCritiqueBackend, resolveReviewerTimeoutMs } from './client-factory.js';
import { ClaudeCliSubagentClient } from './claude-cli-client.js';
import { RealSubagentClient } from './subagent-client.js';

describe('resolveCritiqueBackend', () => {
  it('defaults to claude-cli without an API key', () => {
    expect(resolveCritiqueBackend({})).toBe('claude-cli');
  });

  it('stays on claude-cli with only an OAuth bearer token', () => {
    expect(resolveCritiqueBackend({ ANTHROPIC_AUTH_TOKEN: 'x' })).toBe('claude-cli');
  });

  it('defaults to sdk when ANTHROPIC_API_KEY is set', () => {
    expect(resolveCritiqueBackend({ ANTHROPIC_API_KEY: 'k' })).toBe('sdk');
  });

  it('honours an explicit choice either way', () => {
    expect(resolveCritiqueBackend({ SC_CRITIQUE_BACKEND: 'claude-cli', ANTHROPIC_API_KEY: 'k' })).toBe('claude-cli');
    expect(resolveCritiqueBackend({ SC_CRITIQUE_BACKEND: 'sdk' })).toBe('sdk');
  });

  it('rejects an unknown backend name', () => {
    expect(() => resolveCritiqueBackend({ SC_CRITIQUE_BACKEND: 'api' })).toThrow(/claude-cli" or "sdk/);
  });
});

describe('resolveReviewerTimeoutMs', () => {
  it('leaves the timeout to the client default when nothing is set', () => {
    expect(resolveReviewerTimeoutMs({})).toBeUndefined();
    expect(resolveReviewerTimeoutMs({ SC_CRITIQUE_TIMEOUT_S: '  ' })).toBeUndefined();
  });

  it('reads SC_CRITIQUE_TIMEOUT_S in seconds', () => {
    expect(resolveReviewerTimeoutMs({ SC_CRITIQUE_TIMEOUT_S: '900' })).toBe(900_000);
    expect(resolveReviewerTimeoutMs({ SC_CRITIQUE_TIMEOUT_S: '1.5' })).toBe(1_500);
  });

  it('lets the flag value win over the environment', () => {
    expect(resolveReviewerTimeoutMs({ SC_CRITIQUE_TIMEOUT_S: '900' }, '1200')).toBe(1_200_000);
  });

  it('rejects zero, negative and non-numeric values instead of falling back', () => {
    for (const bad of ['0', '-5', 'abc', 'Infinity', '10s']) {
      expect(() => resolveReviewerTimeoutMs({}, bad)).toThrow(/positive number of seconds/);
    }
    expect(() => resolveReviewerTimeoutMs({ SC_CRITIQUE_TIMEOUT_S: 'x' })).toThrow(/positive number of seconds/);
  });

  // Node's setTimeout holds a signed 32-bit delay: above 2^31 - 1 ms
  // (2147483.647 s, about 24.8 days) it fires after 1 ms instead.
  it('accepts up to 2^31 - 1 ms and rejects a larger value instead of letting the timer fire at once', () => {
    expect(resolveReviewerTimeoutMs({}, '2147483')).toBe(2_147_483_000);
    expect(resolveReviewerTimeoutMs({}, '2147483.647')).toBe(2_147_483_647);
    for (const big of ['2147483.648', '2147484', '1e10']) {
      expect(() => resolveReviewerTimeoutMs({}, big)).toThrow(/at most 2147483\.647 seconds/);
    }
    expect(() => resolveReviewerTimeoutMs({ SC_CRITIQUE_TIMEOUT_S: '3000000' })).toThrow(/at most 2147483\.647 seconds/);
  });
});

describe('createSubagentClient', () => {
  it('passes the reviewer timeout to the CLI client', () => {
    const fromFlag = createSubagentClient({}, { reviewerTimeout: '900' }) as unknown as { opts: { timeoutMs?: number } };
    const fromEnv = createSubagentClient({ SC_CRITIQUE_TIMEOUT_S: '600' }) as unknown as { opts: { timeoutMs?: number } };
    const none = createSubagentClient({}) as unknown as { opts: { timeoutMs?: number } };
    expect(fromFlag.opts.timeoutMs).toBe(900_000);
    expect(fromEnv.opts.timeoutMs).toBe(600_000);
    expect(none.opts.timeoutMs).toBeUndefined();
  });

  it('builds the CLI client by default', () => {
    expect(createSubagentClient({})).toBeInstanceOf(ClaudeCliSubagentClient);
  });

  it('asks the CLI for schema-checked findings only when the caller wants findings', () => {
    const plain = createSubagentClient({}) as unknown as { opts: { jsonSchema?: unknown } };
    const structured = createSubagentClient({}, { structuredFindings: true }) as unknown as { opts: { jsonSchema?: unknown } };
    expect(plain.opts.jsonSchema).toBeUndefined();
    expect(structured.opts.jsonSchema).toBeDefined();
  });

  it('builds the SDK client when asked', () => {
    expect(createSubagentClient({ SC_CRITIQUE_BACKEND: 'sdk', ANTHROPIC_API_KEY: 'test-key' })).toBeInstanceOf(RealSubagentClient);
  });

  it('describes the backend and model', () => {
    expect(describeCritiqueBackend({})).toBe('claude-cli (model opus)');
    expect(describeCritiqueBackend({ SC_CRITIQUE_MODEL: 'sonnet' })).toBe('claude-cli (model sonnet)');
    expect(describeCritiqueBackend({ ANTHROPIC_API_KEY: 'k' })).toBe('sdk (model default)');
  });
});
