import { describe, it, expect } from 'vitest';
import { createSubagentClient, describeCritiqueBackend, resolveCritiqueBackend } from './client-factory.js';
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

describe('createSubagentClient', () => {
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
