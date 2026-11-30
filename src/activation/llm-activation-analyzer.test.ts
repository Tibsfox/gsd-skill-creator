import { describe, it, expect, vi, afterEach } from 'vitest';

describe('LLMActivationAnalyzer', () => {
  const originalEnv = process.env.ANTHROPIC_API_KEY;

  afterEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
    if (originalEnv) {
      process.env.ANTHROPIC_API_KEY = originalEnv;
    } else {
      delete process.env.ANTHROPIC_API_KEY;
    }
  });

  describe('isAvailable', () => {
    it('returns false when SC_LLM_BACKEND=sdk and no API key', async () => {
      const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
      const analyzer = new LLMActivationAnalyzer({ env: { SC_LLM_BACKEND: 'sdk' } });
      expect(analyzer.isAvailable()).toBe(false);
      expect(analyzer.llmBackend()).toBeNull();
    });

    it('uses claude-cli when no API key is set', async () => {
      const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
      const analyzer = new LLMActivationAnalyzer({ env: {} });
      expect(analyzer.isAvailable()).toBe(true);
      expect(analyzer.llmBackend()).toBe('claude-cli');
    });

    it('returns true when API key exists', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
      const analyzer = new LLMActivationAnalyzer();
      expect(analyzer.isAvailable()).toBe(true);
    });
  });

  describe('analyze', () => {
    it('returns null when SC_LLM_BACKEND=sdk and no API key', async () => {
      const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
      const analyzer = new LLMActivationAnalyzer({ env: { SC_LLM_BACKEND: 'sdk' } });

      const result = await analyzer.analyze({
        name: 'test-skill',
        description: 'Test description',
      });

      expect(result).toBeNull();
    });

    it('returns structured result when API key available', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';

      const mockResponse = {
        score: 85,
        confidence: 'high',
        reasoning: 'Good specificity with clear trigger.',
        strengths: ['Specific terms', 'Clear action'],
        weaknesses: ['Could add use case'],
        suggestions: ['Add example context'],
      };

      vi.doMock('@anthropic-ai/sdk', () => ({
        default: class MockAnthropic {
          messages = {
            create: vi.fn().mockResolvedValue({
              content: [{ type: 'text', text: JSON.stringify(mockResponse) }],
            }),
          };
        },
      }));

      const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
      const analyzer = new LLMActivationAnalyzer();

      const result = await analyzer.analyze({
        name: 'test-skill',
        description: 'Generate TypeScript interfaces from JSON schemas.',
      });

      expect(result).not.toBeNull();
      expect(result?.score).toBe(85);
      expect(result?.confidence).toBe('high');
      expect(result?.source).toBe('llm');
      expect(result?.strengths).toHaveLength(2);
    });

    it('returns null on API error', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';

      vi.doMock('@anthropic-ai/sdk', () => ({
        default: class MockAnthropic {
          messages = {
            create: vi.fn().mockRejectedValue(new Error('API error')),
          };
        },
      }));

      const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
      const analyzer = new LLMActivationAnalyzer();

      const result = await analyzer.analyze({
        name: 'test-skill',
        description: 'Test description',
      });

      expect(result).toBeNull();
    });

    it('returns null on malformed JSON response', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';

      vi.doMock('@anthropic-ai/sdk', () => ({
        default: class MockAnthropic {
          messages = {
            create: vi.fn().mockResolvedValue({
              content: [{ type: 'text', text: 'not valid json' }],
            }),
          };
        },
      }));

      const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
      const analyzer = new LLMActivationAnalyzer();

      const result = await analyzer.analyze({
        name: 'test-skill',
        description: 'Test description',
      });

      expect(result).toBeNull();
    });

    it('clamps score to 0-100 range', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';

      vi.doMock('@anthropic-ai/sdk', () => ({
        default: class MockAnthropic {
          messages = {
            create: vi.fn().mockResolvedValue({
              content: [
                {
                  type: 'text',
                  text: JSON.stringify({
                    score: 150,
                    confidence: 'high',
                    reasoning: 'Test',
                    strengths: [],
                    weaknesses: [],
                    suggestions: [],
                  }),
                },
              ],
            }),
          };
        },
      }));

      const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
      const analyzer = new LLMActivationAnalyzer();

      const result = await analyzer.analyze({
        name: 'test-skill',
        description: 'Test description',
      });

      expect(result?.score).toBe(100);
    });
  });

  describe('claude-cli backend (no API key)', () => {
    const structured = {
      score: 72,
      confidence: 'medium',
      reasoning: 'Clear verb, generic object.',
      strengths: ['Starts with a verb'],
      weaknesses: ['No trigger phrase'],
      suggestions: ['Add "Use when ..."'],
    };
    const ok = JSON.stringify({ type: 'result', subtype: 'success', is_error: false, result: '', structured_output: structured });

    it('returns an llm-sourced result from the structured reply', async () => {
      const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
      const calls: Array<{ argv: readonly string[]; input: string }> = [];
      const analyzer = new LLMActivationAnalyzer({
        env: {},
        runner: async (_cmd, argv, input) => {
          calls.push({ argv, input });
          return { exitCode: 0, stdout: ok, stderr: '', timedOut: false };
        },
      });
      const result = await analyzer.analyze({ name: 'x', description: 'Generate interfaces.' });
      expect(result?.source).toBe('llm');
      expect(result?.score).toBe(72);
      expect(result?.confidence).toBe('medium');
      expect(calls).toHaveLength(1);
      expect(calls[0]!.argv).toContain('--json-schema');
      expect(calls[0]!.argv[calls[0]!.argv.indexOf('--model') + 1]).toBe('sonnet');
      expect(calls[0]!.input).toContain('Generate interfaces.');
    });

    it('returns null when the CLI call fails', async () => {
      const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
      const analyzer = new LLMActivationAnalyzer({
        env: {},
        runner: async () => ({ exitCode: null, stdout: '', stderr: '', timedOut: false, spawnError: 'ENOENT' }),
      });
      expect(await analyzer.analyze({ name: 'x', description: 'd' })).toBeNull();
    });

    it('returns null without spawning when the ProcessContext denies the call', async () => {
      const { LLMActivationAnalyzer } = await import('./llm-activation-analyzer.js');
      const { CapturingProcessAuditSink } = await import('../security/process-context.js');
      let spawned = 0;
      const sink = new CapturingProcessAuditSink();
      const analyzer = new LLMActivationAnalyzer({
        env: {},
        ctx: { allowList: [], audit: sink },
        runner: async () => { spawned++; return { exitCode: 0, stdout: ok, stderr: '', timedOut: false }; },
      });
      expect(await analyzer.analyze({ name: 'x', description: 'd' })).toBeNull();
      expect(spawned).toBe(0);
      expect(sink.records[0]?.source).toBe('activation/llm-activation-analyzer');
    });
  });
});
