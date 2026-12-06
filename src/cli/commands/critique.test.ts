import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, sep } from 'node:path';

// ============================================================================
// Mock setup — must be before imports of the module under test
// ============================================================================

// Mock the heavy dependencies before importing critiqueCommand
const VALID_TRIGGERING = `## Naive Prompt\nText.\n\n## Expected Baseline Failure\nText.\n\n## Expected Skill Activation\nText.\n\n## Rationalization Table\n| R | C |\n|---|---|\n| a | b |\n| c | d |\n| e | f |`;

vi.mock('../../critique/draft.js', () => ({
  loadDraft: vi.fn(async (skillDir: string) => ({
    skillName: 'test-skill',
    skillDir,
    body: '---\nname: test-skill\ndescription: A test\n---\n\n# Test Skill\n',
    metadata: { name: 'test-skill', description: 'A test' },
    files: new Map([['triggering.test.md', VALID_TRIGGERING]]),
  })),
}));

vi.mock('node:fs/promises', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs/promises')>();
  return {
    ...actual,
    mkdir: vi.fn(async () => {}),
    // writeFile is mocked so we can assert on calls; readFile stays real so prompt files load
    writeFile: vi.fn(async () => {}),
  };
});

vi.mock('@clack/prompts', () => ({
  intro: vi.fn(),
  outro: vi.fn(),
  log: {
    info: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    message: vi.fn(),
  },
  spinner: vi.fn(() => ({
    start: vi.fn(),
    stop: vi.fn(),
    message: vi.fn(),
  })),
}));

// ============================================================================
// Import after mocks
// ============================================================================

import { critiqueCommand } from './critique.js';
import { MockSubagentClient } from '../../critique/subagent-client.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ============================================================================
// Tests
// ============================================================================

describe('critiqueCommand', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 0 with --mock when no stage reports an error', async () => {
    // --mock uses MockSubagentClient with an empty queue → the model stages return []
    const code = await critiqueCommand('test-skill', {
      skillsDir: '/tmp/fake-skills',
      mock: true,
      maxIter: 2,
    });
    expect(code).toBe(0);
  });

  it('returns 1 when a stage reports an error-severity finding', async () => {
    const code = await critiqueCommand('test-skill', {
      skillsDir: '/tmp/fake-skills',
      mock: true,
      _mockFindingsOverride: [
        { stage: 'spec-compliance', severity: 'error' as const, message: 'issue' },
      ],
    });
    expect(code).toBe(1);
  });

  it('returns 0 when the stages report only warnings', async () => {
    const code = await critiqueCommand('test-skill', {
      skillsDir: '/tmp/fake-skills',
      mock: true,
      _mockFindingsOverride: [
        { stage: 'spec-compliance', severity: 'warning' as const, message: 'could be clearer' },
      ],
    });
    expect(code).toBe(0);
  });

  it('writes status "failed" with the error count when a review finds an error', async () => {
    const { writeFile } = await import('node:fs/promises');
    const issue = { stage: 'spec-compliance', severity: 'error' as const, message: 'issue' };
    await critiqueCommand('test-skill', {
      skillsDir: '/tmp/fake-skills',
      _client: new MockSubagentClient([[issue], [issue]]),
    });
    const calls = (writeFile as ReturnType<typeof vi.fn>).mock.calls;
    const statusCall = calls.find((c: unknown[]) => typeof c[0] === 'string' && c[0].endsWith('.critique-status.json'));
    const content = JSON.parse(statusCall![1] as string) as Record<string, unknown>;
    expect(content['status']).toBe('failed');
    expect(content['errors']).toBeGreaterThanOrEqual(1);
  });

  it('writes .critique-status.json with sha256 hash after a review', async () => {
    const { writeFile } = await import('node:fs/promises');

    await critiqueCommand('test-skill', {
      skillsDir: '/tmp/fake-skills',
      _client: new MockSubagentClient([]),
      maxIter: 2,
    });

    // writeFile should have been called with a path ending in .critique-status.json
    const calls = (writeFile as ReturnType<typeof vi.fn>).mock.calls;
    const statusCall = calls.find((c: unknown[]) =>
      typeof c[0] === 'string' && c[0].endsWith('.critique-status.json'),
    );
    expect(statusCall).toBeDefined();

    const content = JSON.parse(statusCall![1] as string) as Record<string, unknown>;
    expect(typeof content['skillHash']).toBe('string');
    expect((content['skillHash'] as string).length).toBe(64); // sha256 hex = 64 chars
    expect(content['status']).toBe('passed');
  });

  // A mock run reviews nothing. The publish gate reads .critique-status.json as
  // the record of a model review, so a mock run must not write one.
  it('writes no .critique-status.json on a --mock run, pass or fail', async () => {
    const { writeFile } = await import('node:fs/promises');
    const statusWrites = (): unknown[][] =>
      (writeFile as ReturnType<typeof vi.fn>).mock.calls.filter(
        (c: unknown[]) => typeof c[0] === 'string' && c[0].endsWith('.critique-status.json'),
      );

    expect(await critiqueCommand('test-skill', { skillsDir: '/tmp/fake-skills', mock: true })).toBe(0);
    expect(statusWrites()).toHaveLength(0);

    await critiqueCommand('test-skill', {
      skillsDir: '/tmp/fake-skills',
      mock: true,
      _mockFindingsOverride: [{ stage: 'spec-compliance', severity: 'error' as const, message: 'issue' }],
    });
    expect(statusWrites()).toHaveLength(0);
  });

  it('marks the log of a --mock run as mock', async () => {
    const { writeFile } = await import('node:fs/promises');
    await critiqueCommand('test-skill', { skillsDir: '/tmp/fake-skills', mock: true });
    const logCall = (writeFile as ReturnType<typeof vi.fn>).mock.calls.find(
      (c: unknown[]) => typeof c[0] === 'string' && c[0].split(sep).join('/').includes('.local/critique-logs/'),
    );
    expect((JSON.parse(logCall![1] as string) as Record<string, unknown>)['mock']).toBe(true);
  });

  it('writes a log file under .local/critique-logs/', async () => {
    const { writeFile } = await import('node:fs/promises');

    await critiqueCommand('test-skill', {
      skillsDir: '/tmp/fake-skills',
      mock: true,
      maxIter: 2,
    });

    const calls = (writeFile as ReturnType<typeof vi.fn>).mock.calls;
    const logCall = calls.find((c: unknown[]) =>
      // Normalize to '/' so the path-substring check holds on Windows, where
      // join() yields backslash separators.
      typeof c[0] === 'string' &&
      c[0].split(sep).join('/').includes('.local/critique-logs/') &&
      c[0].endsWith('.json'),
    );
    expect(logCall).toBeDefined();
  });

  it('--check-external flag is accepted without error', async () => {
    const code = await critiqueCommand('test-skill', {
      skillsDir: '/tmp/fake-skills',
      mock: true,
      maxIter: 2,
      checkExternal: true,
    });
    // Should not throw; exit code may be 0 or 1 depending on convergence
    expect(typeof code).toBe('number');
  });

  it('--user flag is accepted (switches skillsDir)', async () => {
    const code = await critiqueCommand('test-skill', {
      skillsDir: '/tmp/user-skills',
      mock: true,
      maxIter: 2,
    });
    expect(typeof code).toBe('number');
  });
});

describe('cli dispatch registration', () => {
  it('critique is registered in src/cli/dispatch.ts', () => {
    const dispatchSource = readFileSync(join(__dirname, '../dispatch.ts'), 'utf-8');
    expect(dispatchSource).toContain("'critique'");
    expect(dispatchSource).toContain('critiqueCommand');
  });

  it('refine is still registered (case migrated to dispatch.ts as suggest/refine module)', () => {
    const dispatchSource = readFileSync(join(__dirname, '../dispatch.ts'), 'utf-8');
    expect(dispatchSource).toContain("'refine'");
  });
});
