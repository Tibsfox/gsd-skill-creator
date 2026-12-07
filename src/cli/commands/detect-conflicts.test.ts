/**
 * Tests for detect-conflicts --llm backend reporting.
 *
 * Contract (score-activation precedent, finding k01b-13): when the user asks
 * for model suggestions with --llm and no model backend is usable
 * (SC_LLM_BACKEND=sdk without ANTHROPIC_API_KEY), the command says so with a
 * warning instead of silently falling back to heuristic suggestions.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const warn = vi.fn();
const logError = vi.fn();
const stub = { severity: 'high' as 'high' | 'medium' };

vi.mock('@clack/prompts', () => ({
  log: { warn: (...a: unknown[]) => warn(...a), info: vi.fn(), error: (...a: unknown[]) => logError(...a), message: vi.fn(), success: vi.fn(), step: vi.fn() },
  spinner: () => ({ start: vi.fn(), stop: vi.fn(), message: vi.fn() }),
  note: vi.fn(),
  intro: vi.fn(),
  outro: vi.fn(),
}));

vi.mock('../../storage/skill-store.js', () => ({
  SkillStore: class {
    async list() { return ['alpha', 'beta']; }
    async read(name: string) {
      return { metadata: { description: `Use when working on ${name} tasks` } };
    }
  },
}));

vi.mock('../../conflicts/index.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../conflicts/index.js')>();
  class StubDetector {
    async detect() {
      return {
        conflicts: [{ skillA: 'alpha', skillB: 'beta', similarity: 0.93, severity: stub.severity, overlappingTerms: ['tasks'], descriptionA: 'a', descriptionB: 'b' }],
        skillCount: 2,
        pairsAnalyzed: 1,
        threshold: 0.85,
        analysisMethod: 'heuristic',
      };
    }
  }
  return { ...actual, ConflictDetector: StubDetector };
});

import { RewriteSuggester } from '../../conflicts/index.js';
import { ProcessContextDenied } from '../../security/process-context.js';
import { EgressContextDenied } from '../../security/egress-context.js';
import { detectConflictsCommand } from './detect-conflicts.js';

const isBackendWarning = (call: unknown[]) => /--llm|LLM|model/.test(String(call[0])) && /heuristic/i.test(String(call[0]));

describe('detect-conflicts --llm without a usable backend', () => {
  beforeEach(() => {
    warn.mockClear();
    vi.spyOn(RewriteSuggester.prototype, 'suggest').mockResolvedValue([]);
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('warns that suggestions are heuristic when SC_LLM_BACKEND=sdk has no API key', async () => {
    vi.stubEnv('SC_LLM_BACKEND', 'sdk');
    vi.stubEnv('ANTHROPIC_API_KEY', '');
    await detectConflictsCommand(undefined, { llm: true, skillsDir: '/nonexistent-skills' });
    expect(warn.mock.calls.some(isBackendWarning)).toBe(true);
  });

  it('does not warn when --llm is not set', async () => {
    vi.stubEnv('SC_LLM_BACKEND', 'sdk');
    vi.stubEnv('ANTHROPIC_API_KEY', '');
    await detectConflictsCommand(undefined, { skillsDir: '/nonexistent-skills' });
    expect(warn.mock.calls.some(isBackendWarning)).toBe(false);
  });
});

// RewriteSuggester.suggest() rethrows a ProcessContext/EgressContext denial
// (a policy decision). The command must report it as a denial with a
// non-zero exit instead of letting it escape as an unhandled rejection.
// The stub conflict is medium severity, so exit 0 would be the normal result.
describe('detect-conflicts --llm under a denying chokepoint', () => {
  beforeEach(() => {
    warn.mockClear();
    logError.mockClear();
    stub.severity = 'medium';
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.stubEnv('SC_LLM_BACKEND', 'claude-cli');
  });
  afterEach(() => {
    stub.severity = 'high';
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('reports a ProcessContextDenied from suggest() as a denial and exits non-zero', async () => {
    vi.spyOn(RewriteSuggester.prototype, 'suggest').mockRejectedValue(
      new ProcessContextDenied('conflicts/rewrite-suggester', 'spawn', 'claude', []),
    );
    const code = await detectConflictsCommand(undefined, { llm: true, skillsDir: '/nonexistent-skills' });
    expect(code).not.toBe(0);
    expect(logError.mock.calls.some((c) => /ProcessContext denied/.test(String(c[0])))).toBe(true);
  });

  const ANTHROPIC_URL = ['https:', '', 'api.anthropic.com', ''].join('/');

  it('reports an EgressContextDenied from suggest() as a denial and exits non-zero', async () => {
    vi.spyOn(RewriteSuggester.prototype, 'suggest').mockRejectedValue(
      new EgressContextDenied('conflicts/rewrite-suggester', 'fetch', ANTHROPIC_URL),
    );
    const code = await detectConflictsCommand(undefined, { llm: true, skillsDir: '/nonexistent-skills' });
    expect(code).not.toBe(0);
    expect(logError.mock.calls.some((c) => /EgressContext denied/.test(String(c[0])))).toBe(true);
  });

  it('still exits 0 for a medium-severity conflict when suggestions succeed', async () => {
    vi.spyOn(RewriteSuggester.prototype, 'suggest').mockResolvedValue([]);
    const code = await detectConflictsCommand(undefined, { llm: true, skillsDir: '/nonexistent-skills' });
    expect(code).toBe(0);
  });
});
