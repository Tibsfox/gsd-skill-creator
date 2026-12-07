/**
 * a02-orchestration-2 (ea2612): the explicit-command fast path must match the
 * command forms that discovery actually surfaces.
 *
 * Spec: the documented explicit syntax is /gsd:<command>; installed GSD command
 * files carry hyphen names (gsd-plan-phase) and are registered as /gsd-<name>.
 * canonicalCommandName (src/orchestrator/command-name.ts) treats gsd-<x> and
 * gsd:<x> as the same command. So the colon and hyphen spellings must match a
 * command whichever spelling its name uses, with the trailing text as rawArgs.
 */
import { describe, it, expect } from 'vitest';
import { exactMatch } from './exact-match.js';
import type { GsdCommandMetadata } from '../discovery/types.js';

function cmd(name: string): GsdCommandMetadata {
  return {
    name,
    description: 'Create a detailed plan for a phase',
    objective: 'Break a phase into executable tasks',
    filePath: '.claude/commands/gsd/plan-phase.md',
  };
}

const HYPHEN = [cmd('gsd-plan-phase')];
const COLON = [cmd('gsd:plan-phase')];

describe('a02-orchestration-2: exactMatch accepts colon and hyphen command forms', () => {
  it('control: /gsd:plan-phase matches a colon-named command', () => {
    const m = exactMatch('/gsd:plan-phase 3', COLON);
    expect(m?.command.name).toBe('gsd:plan-phase');
    expect(m?.rawArgs).toBe('3');
  });

  it('/gsd-plan-phase 3 matches a hyphen-named command', () => {
    const m = exactMatch('/gsd-plan-phase 3', HYPHEN);
    expect(m).not.toBeNull();
    expect(m?.command.name).toBe('gsd-plan-phase');
    expect(m?.rawArgs).toBe('3');
  });

  it('/gsd:plan-phase 3 matches a hyphen-named command', () => {
    const m = exactMatch('/gsd:plan-phase 3', HYPHEN);
    expect(m).not.toBeNull();
    expect(m?.command.name).toBe('gsd-plan-phase');
    expect(m?.rawArgs).toBe('3');
  });

  it('/gsd-plan-phase 3 matches a colon-named command', () => {
    const m = exactMatch('/gsd-plan-phase 3', COLON);
    expect(m).not.toBeNull();
    expect(m?.command.name).toBe('gsd:plan-phase');
    expect(m?.rawArgs).toBe('3');
  });

  it('control: an unknown command still returns null', () => {
    expect(exactMatch('/gsd-no-such-command 3', HYPHEN)).toBeNull();
  });
});
