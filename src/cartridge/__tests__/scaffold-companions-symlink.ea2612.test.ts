/**
 * a04-cartridge-chipset-1: scaffoldCompanions must not write through a symlink that
 * leaves the cartridge directory.
 *
 * Spec: the generator's contract (scaffold-companions.ts header and AC-2) is that
 * companion stubs are written inside the cartridge directory. path.resolve does not
 * follow symlinks while mkdirSync / writeFileSync do, so a cartridge whose skills/,
 * agents/ or teams/ entry (or a companion file) is a symlink to a location outside
 * the cartridge must be refused, and nothing may be written outside.
 */
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  existsSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { stringify } from 'yaml';
import { scaffoldCompanions } from '../scaffold-companions.js';

const roots: string[] = [];
const isWindows = process.platform === 'win32';

function freshDir(): string {
  const d = mkdtempSync(join(tmpdir(), 'ea2612-companions-'));
  roots.push(d);
  return d;
}

afterEach(() => {
  while (roots.length > 0) {
    rmSync(roots.pop()!, { recursive: true, force: true });
  }
});

function cartridge(): unknown {
  return {
    id: 'ea2612-fixture',
    name: 'EA2612 Fixture',
    version: '1.0.0',
    author: 'tester',
    description: 'fixture',
    trust: 'system',
    provenance: { origin: 'tester', createdAt: '2026-04-14T00:00:00Z' },
    chipsets: [
      {
        kind: 'department',
        skills: {
          'team-policy': {
            domain: 'mathematics',
            description: 'Planted policy text.',
            triggers: ['policy'],
            agent_affinity: 'euclid',
          },
        },
        agents: {
          topology: 'router',
          router_agent: 'euclid',
          agents: [
            { name: 'euclid', role: 'specialist', model: 'opus', tools: ['Read', 'Write'], is_capcom: true },
          ],
        },
        teams: {
          'proofs-team': { description: 'proof construction pipeline', agents: ['euclid'] },
        },
      },
      {
        kind: 'evaluation',
        pre_deploy: ['schema_valid'],
        benchmark: { trigger_accuracy_threshold: 0.85, test_cases_minimum: 25, domains_covered: ['policy'] },
      },
    ],
  };
}

function setup(): { cartDir: string; outside: string; cartridgePath: string } {
  const dir = freshDir();
  const cartDir = join(dir, 'cart');
  const outside = join(dir, 'outside');
  mkdirSync(cartDir);
  mkdirSync(outside);
  const cartridgePath = join(cartDir, 'cartridge.yaml');
  writeFileSync(cartridgePath, stringify(cartridge()), 'utf8');
  return { cartDir, outside, cartridgePath };
}

describe('scaffoldCompanions symlink containment (a04-cartridge-chipset-1)', () => {
  it('control: writes inside a real skills/ directory', () => {
    const { cartDir, cartridgePath } = setup();
    mkdirSync(join(cartDir, 'skills'));
    const result = scaffoldCompanions({ path: cartridgePath });
    expect(result.filesWritten).toContain('skills/team-policy.md');
    expect(existsSync(join(cartDir, 'skills', 'team-policy.md'))).toBe(true);
  });

  for (const sub of ['skills', 'agents', 'teams'] as const) {
    it(`refuses a symlinked ${sub}/ directory that points outside the cartridge`, () => {
      const { cartDir, outside, cartridgePath } = setup();
      symlinkSync(outside, join(cartDir, sub), 'junction');

      expect(() => scaffoldCompanions({ path: cartridgePath })).toThrow();
      expect(readdirSync(outside)).toEqual([]);
    });
  }

  it.skipIf(isWindows)('refuses a dangling companion-file symlink that points outside', () => {
    const { cartDir, outside, cartridgePath } = setup();
    mkdirSync(join(cartDir, 'skills'));
    symlinkSync(join(outside, 'planted.md'), join(cartDir, 'skills', 'team-policy.md'));

    expect(() => scaffoldCompanions({ path: cartridgePath })).toThrow();
    expect(readdirSync(outside)).toEqual([]);
  });

  it.skipIf(isWindows)('with overwrite, refuses a companion-file symlink to an existing outside file', () => {
    const { cartDir, outside, cartridgePath } = setup();
    mkdirSync(join(cartDir, 'skills'));
    const victim = join(outside, 'victim.md');
    writeFileSync(victim, 'original', 'utf8');
    symlinkSync(victim, join(cartDir, 'skills', 'team-policy.md'));

    expect(() => scaffoldCompanions({ path: cartridgePath, overwrite: true })).toThrow();
    expect(readFileSync(victim, 'utf8')).toBe('original');
    expect(readdirSync(outside)).toEqual(['victim.md']);
  });
});
