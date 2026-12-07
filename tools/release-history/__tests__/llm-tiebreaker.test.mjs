/**
 * llm-tiebreaker.mjs — the headless claude call and the reply-row filter.
 *
 * Contract (review findings c05-changelog-impact-9, g01-tools-release-8):
 *   - The classification call is a single, tool-less, isolated print-mode call,
 *     with the same flag set as the repo's own route (src/critique/
 *     claude-cli-client.ts claudeCliArgs): JSON envelope output, no tools, safe
 *     mode, strict MCP config, no session persistence, no permission prompts.
 *   - A reply row may only update a lesson that was in the batch sent, and an
 *     evidence_version is only carried when it names a known release.
 *
 * Importing llm-tiebreaker.mjs runs nothing (entrypoint guard).
 */
import { describe, it, expect } from 'vitest';
import { tiebreakerClaudeArgs, readClaudeEnvelope, selectBatchUpdates } from '../llm-tiebreaker.mjs';

describe('tiebreakerClaudeArgs — isolated, tool-less print-mode call', () => {
  const argv = tiebreakerClaudeArgs();

  it('asks for the JSON envelope, not streamed text', () => {
    const i = argv.indexOf('--output-format');
    expect(i).toBeGreaterThanOrEqual(0);
    expect(argv[i + 1]).toBe('json');
  });

  it('makes no tools available', () => {
    const i = argv.indexOf('--tools');
    expect(i).toBeGreaterThanOrEqual(0);
    expect(argv[i + 1]).toBe('');
  });

  it('skips project customizations, MCP servers, session files and permission prompts', () => {
    expect(argv).toContain('--safe-mode');
    expect(argv).toContain('--strict-mcp-config');
    expect(argv).toContain('--no-session-persistence');
    const i = argv.indexOf('--permission-prompts');
    expect(i).toBeGreaterThanOrEqual(0);
    expect(argv[i + 1]).toBe('none');
  });

  it('starts with -p and does not put the prompt on the command line', () => {
    expect(argv[0]).toBe('-p');
    expect(argv.some((a) => a.includes('classifying retrospective lessons'))).toBe(false);
  });
});

describe('readClaudeEnvelope — one result from the JSON envelope', () => {
  it('returns the result text of a successful call', () => {
    const out = JSON.stringify({ type: 'result', subtype: 'success', is_error: false, result: '[{"lesson_id":1}]' });
    expect(readClaudeEnvelope(out)).toBe('[{"lesson_id":1}]');
  });

  it('throws on an error envelope', () => {
    const out = JSON.stringify({ type: 'result', subtype: 'error_during_execution', is_error: true, result: 'boom' });
    expect(() => readClaudeEnvelope(out)).toThrow();
  });

  it('throws on output that is not a JSON envelope', () => {
    expect(() => readClaudeEnvelope('first turn\nsecond turn')).toThrow();
  });
});

describe('selectBatchUpdates — reply rows are bound to the batch', () => {
  const batch = [{ id: 500 }, { id: 501 }, { id: 502 }];
  const known = new Set(['v1.49.10', 'v1.49.11']);

  it('drops a row whose lesson_id is not in the batch', () => {
    const parsed = [{ lesson_id: 1, status: 'applied', reasoning: 'x', evidence_version: 'v1.49.10' }];
    expect(selectBatchUpdates(parsed, batch, known)).toEqual([]);
  });

  it('keeps an in-batch row and updates the batch lesson id', () => {
    const parsed = [{ lesson_id: 501, status: 'applied', reasoning: 'fixed', evidence_version: 'v1.49.11' }];
    const ups = selectBatchUpdates(parsed, batch, known);
    expect(ups).toHaveLength(1);
    expect(ups[0].lessonId).toBe(501);
    expect(ups[0].status).toBe('applied');
    expect(ups[0].appliedIn).toBe('v1.49.11');
    expect(ups[0].supersededBy).toBeNull();
  });

  it('drops an evidence_version that names no loaded release', () => {
    const parsed = [{ lesson_id: 500, status: 'superseded', reasoning: 'r', evidence_version: 'v9.9.9' }];
    const ups = selectBatchUpdates(parsed, batch, known);
    expect(ups).toHaveLength(1);
    expect(ups[0].supersededBy).toBeNull();
    expect(ups[0].appliedIn).toBeNull();
  });

  it('applies at most one row per lesson', () => {
    const parsed = [
      { lesson_id: 502, status: 'deferred', reasoning: 'a' },
      { lesson_id: 502, status: 'applied', reasoning: 'b', evidence_version: 'v1.49.10' },
    ];
    const ups = selectBatchUpdates(parsed, batch, known);
    expect(ups).toHaveLength(1);
    expect(ups[0].status).toBe('deferred');
  });

  it('drops rows with an unknown status', () => {
    const parsed = [{ lesson_id: 500, status: 'done', reasoning: 'r' }];
    expect(selectBatchUpdates(parsed, batch, known)).toEqual([]);
  });
});
