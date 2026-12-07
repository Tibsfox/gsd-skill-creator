/**
 * ea2612 finding l01-dependencies-1: the SDK (Messages API) route of the LLM
 * call sites must not name a retired or unlisted model ID, and an SDK failure
 * that falls back to heuristics must be logged.
 *
 * Spec: the bundled claude-api skill's model tables (cached 2026-11-03) list
 * the dated Sonnet 4 snapshot as retired (Jun 15, 2026) and the dated
 * Sonnet 4.5 snapshot as retiring Nov 30, 2026; a dated "Haiku 4" ID
 * appears in no table. The finding's action asks for current IDs and a logged
 * notice when an SDK call falls back. The checks below are a denylist (the
 * finding's own verify regex), so an alias, a shared constant or an
 * environment override all pass as long as the retired IDs are gone.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const RETIRED_MODEL = /claude-(sonnet-4-2025|haiku-4-2025|sonnet-4-5-2025)/;

type Fn = (...args: unknown[]) => unknown;

/** Replace @anthropic-ai/sdk with a client whose messages methods are the given stubs. */
function mockSdk(stubs: { create?: Fn; countTokens?: Fn }): void {
  vi.doMock('@anthropic-ai/sdk', () => {
    class MockAnthropic {
      messages = { create: stubs.create, countTokens: stubs.countTokens };
      constructor(_opts?: unknown) {}
    }
    return { default: MockAnthropic, Anthropic: MockAnthropic };
  });
}

function textReply(text: string) {
  return { content: [{ type: 'text', text }] };
}

function modelOf(stub: ReturnType<typeof vi.fn>, call = 0): unknown {
  const arg = stub.mock.calls[call]?.[0] as { model?: unknown } | undefined;
  return arg?.model;
}

function expectCurrentModel(model: unknown): void {
  expect(typeof model).toBe('string');
  expect((model as string).length).toBeGreaterThan(0);
  expect(model as string).not.toMatch(RETIRED_MODEL);
}

/** Spy on every stderr channel a fallback notice could use. */
function spyStderr() {
  return [
    vi.spyOn(console, 'warn').mockImplementation(() => {}),
    vi.spyOn(console, 'error').mockImplementation(() => {}),
    vi.spyOn(process.stderr, 'write').mockImplementation(() => true),
  ];
}

function anyCalled(spies: Array<{ mock: { calls: unknown[] } }>): boolean {
  return spies.some((s) => s.mock.calls.length > 0);
}

const savedEnv = {
  key: process.env.ANTHROPIC_API_KEY,
  backend: process.env.SC_LLM_BACKEND,
};

function restoreEnv(): void {
  if (savedEnv.key === undefined) delete process.env.ANTHROPIC_API_KEY;
  else process.env.ANTHROPIC_API_KEY = savedEnv.key;
  if (savedEnv.backend === undefined) delete process.env.SC_LLM_BACKEND;
  else process.env.SC_LLM_BACKEND = savedEnv.backend;
}

const ACTIVATION_REPLY = JSON.stringify({
  score: 80,
  confidence: 'high',
  reasoning: 'Clear trigger phrase.',
  strengths: ['specific'],
  weaknesses: [],
  suggestions: [],
});

const REWRITE_REPLY = JSON.stringify({
  suggestions: [
    { skillName: 'skill-a', suggestedDescription: 'A only', rationale: 'a' },
    { skillName: 'skill-b', suggestedDescription: 'B only', rationale: 'b' },
  ],
});

const CONFLICT = {
  skillA: 'skill-a',
  skillB: 'skill-b',
  descriptionA: 'Parse JSON responses from HTTP APIs',
  descriptionB: 'Extract JSON data from HTTP API responses',
  similarity: 0.9,
  severity: 'high',
  overlappingTerms: ['json', 'http', 'api'],
} as never;

const SKILL = { name: 'prisma-migrations', description: 'Run database migrations using Prisma.' } as never;

describe('l01: SDK route uses no retired model ID', () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.ANTHROPIC_API_KEY = 'test-key';
    delete process.env.SC_LLM_BACKEND;
  });

  afterEach(() => {
    vi.doUnmock('@anthropic-ai/sdk');
    vi.resetModules();
    vi.restoreAllMocks();
    restoreEnv();
  });

  it('LLMActivationAnalyzer sends a current model on the sdk backend', async () => {
    const create = vi.fn().mockResolvedValue(textReply(ACTIVATION_REPLY));
    mockSdk({ create });
    const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
    const analyzer = new LLMActivationAnalyzer({ env: { ANTHROPIC_API_KEY: 'test-key' } });
    expect(analyzer.llmBackend()).toBe('sdk');

    const result = await analyzer.analyze({ name: 'x', description: 'Use when testing.' });

    expect(create).toHaveBeenCalledTimes(1);
    expect(result?.source).toBe('llm');
    expectCurrentModel(modelOf(create));
  });

  it('RewriteSuggester sends a current model on the sdk backend', async () => {
    const create = vi.fn().mockResolvedValue(textReply(REWRITE_REPLY));
    mockSdk({ create });
    const { RewriteSuggester } = await import('../conflicts/rewrite-suggester.js');
    const suggester = new RewriteSuggester({ env: { ANTHROPIC_API_KEY: 'test-key' } });
    expect(suggester.llmBackend()).toBe('sdk');

    const suggestions = await suggester.suggest(CONFLICT);

    expect(create).toHaveBeenCalledTimes(1);
    expect(suggestions[0]?.source).toBe('llm');
    expectCurrentModel(modelOf(create));
  });

  it('LLMTestGenerator sends a current model for positive and negative generation', async () => {
    const create = vi
      .fn()
      .mockResolvedValueOnce(textReply(JSON.stringify([{ prompt: 'migrate the db', description: 'd' }])))
      .mockResolvedValueOnce(textReply(JSON.stringify([{ prompt: 'bake bread', reason: 'r' }])));
    mockSdk({ create });
    const { LLMTestGenerator } = await import('../testing/generators/llm-generator.js');
    const generator = new LLMTestGenerator();

    const positive = await generator.generatePositive(SKILL, 1);
    const negative = await generator.generateNegative(SKILL, 1);

    expect(create).toHaveBeenCalledTimes(2);
    expect(positive?.[0]?.source).toBe('llm');
    expect(negative?.[0]?.source).toBe('llm');
    expectCurrentModel(modelOf(create, 0));
    expectCurrentModel(modelOf(create, 1));
  });

  it('TokenCounter asks countTokens with a current model', async () => {
    const countTokens = vi.fn().mockResolvedValue({ input_tokens: 7 });
    mockSdk({ countTokens });
    const { TokenCounter } = await import('../application/token-counter.js');
    const counter = new TokenCounter('test-key');

    const result = await counter.count('hello world, unique ea2612 text', true);

    expect(countTokens).toHaveBeenCalledTimes(1);
    expect(result.source).toBe('api');
    expectCurrentModel(modelOf(countTokens));
  });
});

describe('l01: an SDK failure that falls back to heuristics is logged', () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.ANTHROPIC_API_KEY = 'test-key';
    delete process.env.SC_LLM_BACKEND;
  });

  afterEach(() => {
    vi.doUnmock('@anthropic-ai/sdk');
    vi.resetModules();
    vi.restoreAllMocks();
    restoreEnv();
  });

  const rejected = () => vi.fn().mockRejectedValue(new Error('404 not_found_error: model'));

  it('LLMActivationAnalyzer logs before returning null', async () => {
    const create = rejected();
    mockSdk({ create });
    const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
    const analyzer = new LLMActivationAnalyzer({ env: { ANTHROPIC_API_KEY: 'test-key' } });
    const spies = spyStderr();

    const result = await analyzer.analyze({ name: 'x', description: 'Use when testing.' });

    expect(create).toHaveBeenCalled();
    expect(result).toBeNull();
    expect(anyCalled(spies)).toBe(true);
  });

  it('RewriteSuggester logs before returning heuristic suggestions', async () => {
    const create = rejected();
    mockSdk({ create });
    const { RewriteSuggester } = await import('../conflicts/rewrite-suggester.js');
    const suggester = new RewriteSuggester({ env: { ANTHROPIC_API_KEY: 'test-key' } });
    const spies = spyStderr();

    const suggestions = await suggester.suggest(CONFLICT);

    expect(create).toHaveBeenCalled();
    expect(suggestions[0]?.source).toBe('heuristic');
    expect(anyCalled(spies)).toBe(true);
  });

  it('LLMTestGenerator logs before returning null', async () => {
    const create = rejected();
    mockSdk({ create });
    const { LLMTestGenerator } = await import('../testing/generators/llm-generator.js');
    const generator = new LLMTestGenerator();
    const spies = spyStderr();

    const result = await generator.generatePositive(SKILL, 1);

    expect(create).toHaveBeenCalled();
    expect(result).toBeNull();
    expect(anyCalled(spies)).toBe(true);
  });
});
