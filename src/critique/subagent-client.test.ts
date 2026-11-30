import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { MockSubagentClient, RealSubagentClient, normalizeSeverity, parseReviewerText } from './subagent-client.js';
import type { CritiqueFinding } from './types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ============================================================================
// MockSubagentClient
// ============================================================================

describe('MockSubagentClient', () => {
  it('scripted queue returns in order', async () => {
    const f1: CritiqueFinding = { stage: 'spec', severity: 'error', message: 'issue 1' };
    const f2: CritiqueFinding = { stage: 'spec', severity: 'warning', message: 'issue 2' };
    const client = new MockSubagentClient([[f1], [f2]]);

    const r1 = await client.review('prompt', 'content');
    expect(r1.findings).toEqual([f1]);

    const r2 = await client.review('prompt', 'content');
    expect(r2.findings).toEqual([f2]);
  });

  it('returns empty array after queue is exhausted', async () => {
    const client = new MockSubagentClient([[{ stage: 'spec', severity: 'error', message: 'x' }]]);
    await client.review('prompt', 'content'); // consume
    const r2 = await client.review('prompt', 'content');
    expect(r2.findings).toHaveLength(0);
  });

  it('never throws on empty queue', async () => {
    const client = new MockSubagentClient([]);
    await expect(client.review('p', 'c')).resolves.toMatchObject({ findings: [] });
  });
});

// ============================================================================
// RealSubagentClient
// ============================================================================

describe('RealSubagentClient', () => {
  it('parses JSON response into findings', async () => {
    const finding: CritiqueFinding = {
      stage: 'spec-compliance',
      severity: 'error',
      message: 'Missing description',
    };
    const mockSdk = {
      messages: {
        create: vi.fn(async () => ({
          content: [{ type: 'text', text: JSON.stringify({ findings: [finding] }) }],
        })),
      },
    };

    const client = new RealSubagentClient(mockSdk as never, 'claude-opus-4-6');
    const result = await client.review('Analyze this skill', 'skill body here');

    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.message).toBe('Missing description');
  });

  it('malformed JSON becomes a single error-severity finding', async () => {
    const mockSdk = {
      messages: {
        create: vi.fn(async () => ({
          content: [{ type: 'text', text: 'not valid json at all' }],
        })),
      },
    };

    const client = new RealSubagentClient(mockSdk as never);
    const result = await client.review('prompt', 'content');

    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.severity).toBe('error');
    expect(result.findings[0]?.message).toContain('valid JSON');
  });

  it('surfaces missing API key with clear error message', async () => {
    const mockSdk = {
      messages: {
        create: vi.fn(async () => {
          const err = new Error('401 Unauthorized') as Error & { status?: number };
          err.status = 401;
          throw err;
        }),
      },
    };

    const client = new RealSubagentClient(mockSdk as never);
    const result = await client.review('prompt', 'content');

    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.severity).toBe('error');
    expect(result.findings[0]?.message).toMatch(/auth|api.?key|unauthorized/i);
  });

  it('subagent-client never logs ANTHROPIC_API_KEY', () => {
    const source = readFileSync(join(__dirname, 'subagent-client.ts'), 'utf-8');
    // The source must not log the env var — only SDK constructor may reference it
    const lines = source.split('\n');
    const badLines = lines.filter(
      (line) =>
        line.includes('console.log') &&
        (line.includes('ANTHROPIC_API_KEY') || line.includes('apiKey')),
    );
    expect(badLines).toHaveLength(0);
  });
});

// ============================================================================
// parseReviewerText (shared by every model-backed client)
// ============================================================================

describe('parseReviewerText', () => {
  it('a JSON object without a findings array is an error, not a pass', () => {
    const r = parseReviewerText('{"verdict": "fine"}');
    expect(r.findings).toHaveLength(1);
    expect(r.findings[0]?.severity).toBe('error');
    expect(r.findings[0]?.message).toMatch(/no findings array/);
  });

  it('a JSON array or scalar is an error, not a pass', () => {
    expect(parseReviewerText('[]').findings[0]?.severity).toBe('error');
    expect(parseReviewerText('null').findings[0]?.severity).toBe('error');
  });

  it('an empty findings array is a pass', () => {
    expect(parseReviewerText('{"findings": []}').findings).toEqual([]);
  });

  it('accepts one fenced json block', () => {
    const r = parseReviewerText('```json\n{"findings": [{"severity": "info", "message": "m"}]}\n```');
    expect(r.findings).toHaveLength(1);
    expect(r.findings[0]?.message).toBe('m');
  });

  it('keeps the raw text', () => {
    expect(parseReviewerText('not json').rawResponse).toBe('not json');
  });

  it('reads a missing or unknown severity as error, never as a pass', () => {
    const r = parseReviewerText(JSON.stringify({ findings: [
      { message: 'no severity' },
      { severity: 'critical', message: 'unknown label' },
      { severity: 'Warning', message: 'case differs' },
      { severity: 'info', message: 'fine' },
    ] }));
    expect(r.findings.map((f) => f.severity)).toEqual(['error', 'error', 'warning', 'info']);
  });
});

describe('normalizeSeverity', () => {
  it('keeps the three known values, case-insensitively', () => {
    expect(normalizeSeverity('error')).toBe('error');
    expect(normalizeSeverity(' WARNING ')).toBe('warning');
    expect(normalizeSeverity('Info')).toBe('info');
  });

  it('maps everything else to error', () => {
    for (const v of [undefined, null, '', 'high', 'blocker', 3, {}]) {
      expect(normalizeSeverity(v)).toBe('error');
    }
  });
});

describe('RealSubagentClient fails closed', () => {
  it('a reply without findings is one error finding', async () => {
    const mockSdk = { messages: { create: vi.fn(async () => ({ content: [{ type: 'text', text: '{}' }] })) } };
    const r = await new RealSubagentClient(mockSdk as never, 'm').review('p', 'c');
    expect(r.findings).toHaveLength(1);
    expect(r.findings[0]?.severity).toBe('error');
  });
});
