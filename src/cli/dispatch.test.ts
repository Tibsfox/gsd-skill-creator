import { describe, it, expect, vi, beforeEach } from 'vitest';

// critique and test-triggering are mocked so their handlers can be called
// without reading a skill or starting a reviewer; the rest of each module is
// the real one.
const commands = vi.hoisted(() => ({
  critiqueCommand: vi.fn(async (..._a: unknown[]) => 0),
  testTriggeringCommand: vi.fn(async (..._a: unknown[]) => 0),
}));
vi.mock('./commands/critique.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./commands/critique.js')>()),
  critiqueCommand: commands.critiqueCommand,
}));
vi.mock('./commands/test-triggering.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./commands/test-triggering.js')>()),
  testTriggeringCommand: commands.testTriggeringCommand,
}));

import { lookup, REGISTRY, type CliContext } from './dispatch.js';
import { printHelp } from './help.js';
import { parseSkillsDir, parseStringFlag } from '../cli.js';

describe('cli/dispatch', () => {
  it('returns undefined when command is undefined or empty', () => {
    expect(lookup(undefined)).toBeUndefined();
    expect(lookup('')).toBeUndefined();
  });

  it('returns undefined for an unregistered command', () => {
    expect(lookup('definitely-not-a-real-command-9c2f')).toBeUndefined();
  });

  it('rejects alias collisions across registry entries', () => {
    const seen = new Set<string>();
    for (const entry of REGISTRY) {
      for (const alias of entry.aliases) {
        expect(seen.has(alias), `duplicate alias "${alias}"`).toBe(false);
        seen.add(alias);
      }
    }
  });

  it('every registered handler is callable (function-typed)', () => {
    for (const entry of REGISTRY) {
      expect(typeof entry.handler).toBe('function');
      expect(entry.aliases.length, `entry has empty aliases array`).toBeGreaterThan(0);
    }
  });

  // CLI-3: registry↔help parity. This is the root-cause guard for the drift
  // that let `activations`/`cadence` fall out of the help text undetected —
  // every registered primary command must have a line in printHelp().
  it('every registered primary command appears in printHelp()', () => {
    const logs: string[] = [];
    const spy = vi.spyOn(console, 'log').mockImplementation((...a: unknown[]) => {
      logs.push(a.join(' '));
    });
    try {
      printHelp();
    } finally {
      spy.mockRestore();
    }
    const help = logs.join('\n');
    // Help/version machinery — not documented as commands.
    const META = new Set(['help', '-h', '--help', '--version', 'version']);
    const missing: string[] = [];
    for (const entry of REGISTRY) {
      const primary = entry.aliases[0];
      if (!primary || META.has(primary)) continue;
      const escaped = primary.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
      const re = new RegExp(`(^|[\\s,])${escaped}([\\s,]|$)`, 'm');
      if (!re.test(help)) missing.push(primary);
    }
    expect(missing, `commands missing a help line: ${missing.join(', ')}`).toEqual([]);
  });
});

// The skill name is the first token that is neither a flag nor the value of a
// bare --skills-dir or --reviewer-timeout (the validate handler's rule).
describe('cli/dispatch skill name after value flags', () => {
  const ctx = (args: string[]): CliContext => ({
    args,
    skillStore: {} as never,
    skillIndex: {} as never,
    parseScope: () => 'user',
    parseSkillsDir,
    parseStringFlag,
  });

  beforeEach(() => {
    commands.critiqueCommand.mockClear();
    commands.testTriggeringCommand.mockClear();
  });

  it('critique: --reviewer-timeout 900 and --skills-dir <dir> before the name do not become the name', async () => {
    await lookup('critique')!(ctx(['critique', '--reviewer-timeout', '900', '--skills-dir', 'x/skills', 'foo-skill']));
    expect(commands.critiqueCommand).toHaveBeenCalledTimes(1);
    expect(commands.critiqueCommand.mock.calls[0]![0]).toBe('foo-skill');
    expect(commands.critiqueCommand.mock.calls[0]![1]).toMatchObject({ reviewerTimeout: '900' });
  });

  it('test-triggering: --skills-dir <dir> and --reviewer-timeout 900 before the name do not become the name', async () => {
    await lookup('test-triggering')!(ctx(['test-triggering', '--skills-dir', 'x/skills', '--reviewer-timeout', '900', 'foo-skill']));
    expect(commands.testTriggeringCommand).toHaveBeenCalledTimes(1);
    expect(commands.testTriggeringCommand.mock.calls[0]![0]).toBe('foo-skill');
    expect(commands.testTriggeringCommand.mock.calls[0]![1]).toMatchObject({ reviewerTimeout: '900' });
  });

  it('a name before the flags is still the name', async () => {
    await lookup('critique')!(ctx(['critique', 'foo-skill', '--reviewer-timeout', '900']));
    expect(commands.critiqueCommand.mock.calls[0]![0]).toBe('foo-skill');
  });
});
