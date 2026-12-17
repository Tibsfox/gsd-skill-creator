/**
 * Tests for how CollegeLoader maps a department's directories onto its
 * DEPARTMENT.md wings, counts what it finds, and lists try-sessions.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { CollegeLoader, resolveWingDirectories } from './college-loader.js';
import { TrySessionRunner } from './try-session-runner.js';
import { DepartmentExplorer } from './explorer.js';
import { ConceptRegistry } from '../rosetta-core/concept-registry.js';

describe('resolveWingDirectories', () => {
  const wings = ['algebra', 'patterns-algebraic-thinking', 'data-basics', 'data-advanced', 'economic-organization-markets'];

  it('matches a directory named exactly as the wing first', () => {
    const map = resolveWingDirectories(wings, ['algebra']);
    expect(map.get('algebra')).toEqual(['algebra']);
    expect(map.get('patterns-algebraic-thinking')).toEqual([]);
  });

  it('matches a directory whose tokens all appear in one wing id', () => {
    const map = resolveWingDirectories(wings, ['economic-organization', 'patterns-algebra']);
    expect(map.get('economic-organization-markets')).toEqual(['economic-organization']);
    // 'algebra' (7 letters) begins 'algebraic'
    expect(map.get('patterns-algebraic-thinking')).toEqual(['patterns-algebra']);
  });

  it('does not let a short token match by prefix', () => {
    const map = resolveWingDirectories(['data-basics'], ['dat-basics']);
    expect(map.get('data-basics')).toEqual([]);
  });

  it('leaves a directory unassigned when two wings match it equally well, or none does', () => {
    const map = resolveWingDirectories(wings, ['data', 'misc']);
    expect([...map.values()].flat()).toEqual([]);
  });

  it('prefers the wing with the fewest extra tokens', () => {
    const map = resolveWingDirectories(['data-basics', 'data-basics-extended'], ['data-basics-x', 'basics']);
    expect(map.get('data-basics')).toEqual(['basics']);
    expect(map.get('data-basics-extended')).toEqual([]);
  });
});

let root: string;

function concept(id: string, name: string): string {
  return [
    'export const c = {',
    "  id: '" + id + "',",
    "  name: '" + name + "',",
    "  domain: 'layout',",
    "  description: 'About " + name + ".',",
    '  panels: new Map(),',
    '  relationships: [],',
    '};',
    '',
  ].join('\n');
}

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'college-layout-'));
  const dept = join(root, 'layout');
  for (const d of ['concepts/number-sense', 'concepts/patterns-algebra', 'concepts/extras', 'try-sessions']) {
    mkdirSync(join(dept, d), { recursive: true });
  }
  writeFileSync(
    join(dept, 'DEPARTMENT.md'),
    [
      '# Layout Department',
      '',
      '**Domain:** layout',
      '**Purpose:** Exercise wing parsing',
      '',
      '## Wings',
      '',
      '- 1. **Number Sense** — counting and place value',
      '- Patterns & Algebraic Thinking -- from patterns to equations',
      '- Measurement – units, scale and error',
      '',
      '## Entry Point',
      '',
      'layout-counting',
      '',
    ].join('\n'),
  );
  writeFileSync(join(dept, 'concepts/number-sense/counting.ts'), concept('layout-counting', 'Counting'));
  writeFileSync(join(dept, 'concepts/number-sense/place-value.ts'), concept('layout-place-value', 'Place Value'));
  writeFileSync(join(dept, 'concepts/patterns-algebra/sequences.ts'), concept('layout-sequences', 'Sequences'));
  writeFileSync(join(dept, 'concepts/extras/trivia.ts'), concept('layout-trivia', 'Trivia'));
  writeFileSync(join(dept, 'concepts/flat-root.ts'), concept('layout-flat-root', 'Flat Root'));
  // Not concepts: tests, barrels and department aggregates.
  writeFileSync(join(dept, 'concepts/number-sense/counting.test.ts'), '// test\n');
  writeFileSync(join(dept, 'concepts/index.ts'), "export * from './flat-root.js';\n");
  writeFileSync(join(dept, 'concepts/layout-department.ts'), 'export const all = [];\n');

  // A JSON session whose id differs from its file name.
  writeFileSync(
    join(dept, 'try-sessions/first-count.json'),
    JSON.stringify({
      id: 'layout-first-count',
      title: 'First Count',
      description: 'Count things',
      estimatedMinutes: 10,
      prerequisites: [],
      steps: [{ instruction: 'Count.', expectedOutcome: 'A number.', conceptsExplored: ['layout-counting'] }],
    }),
  );
  // A legacy session: steps carry title/instruction/prompt, no prerequisites.
  writeFileSync(
    join(dept, 'try-sessions/legacy.json'),
    JSON.stringify({
      id: 'layout-legacy',
      title: 'Legacy',
      description: 'Older step shape',
      estimatedMinutes: 5,
      steps: [{ step: 1, title: 'Look', instruction: 'Look around.', prompt: 'What do you see?' }],
    }),
  );
  // A TypeScript session module, plus a barrel and a test the listing skips.
  writeFileSync(
    join(dept, 'try-sessions/pattern-walk.ts'),
    [
      'export const patternWalk = {',
      "  id: 'layout-pattern-walk',",
      "  title: 'Pattern Walk',",
      "  description: 'Find the rule',",
      '  estimatedMinutes: 20,',
      '  prerequisites: [],',
      "  steps: [{ instruction: 'Look.', expectedOutcome: 'A rule.', conceptsExplored: ['layout-sequences'] }],",
      '};',
      '',
    ].join('\n'),
  );
  writeFileSync(join(dept, 'try-sessions/index.ts'), "export * from './pattern-walk.js';\n");

  // A flat department: its entry concept sits directly in concepts/.
  const flat = join(root, 'flat');
  mkdirSync(join(flat, 'concepts'), { recursive: true });
  writeFileSync(
    join(flat, 'DEPARTMENT.md'),
    '# Flat Department\n\n**Domain:** flat\n\n## Wings\n\n- Basics -- the basics\n\n## Entry Point\n\nflat-intro\n',
  );
  writeFileSync(join(flat, 'concepts/intro.ts'), concept('flat-intro', 'Intro').replace("'layout'", "'flat'"));
  writeFileSync(join(dept, 'try-sessions/pattern-walk.test.ts'), '// test\n');
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('CollegeLoader department layout', () => {
  it('parses wing names across numbering, bold and each separator', async () => {
    const s = await new CollegeLoader(root).loadSummary('layout');
    expect(s.wings.map((w) => [w.id, w.name, w.description])).toEqual([
      ['number-sense', 'Number Sense', 'counting and place value'],
      ['patterns-algebraic-thinking', 'Patterns & Algebraic Thinking', 'from patterns to equations'],
      ['measurement', 'Measurement', 'units, scale and error'],
    ]);
  });

  it('counts concepts per wing and reports the ones outside every wing', async () => {
    const s = await new CollegeLoader(root).loadSummary('layout');
    expect(s.wings.map((w) => w.conceptCount)).toEqual([2, 1, 0]);
    expect(s.conceptCount).toBe(5);
    expect(s.unassignedConceptCount).toBe(2);
  });

  it('counts JSON and TypeScript try-sessions', async () => {
    const s = await new CollegeLoader(root).loadSummary('layout');
    expect(s.trySessionCount).toBe(3);
    expect(s.trySessions.map((t) => t.id).sort()).toEqual(['layout-first-count', 'layout-legacy', 'layout-pattern-walk']);
  });

  it('lists try-sessions with their file stems, skipping barrels and tests', () => {
    const list = new CollegeLoader(root).listTrySessions('layout');
    expect(list.map((t) => [t.file, t.id, t.name, t.estimatedDuration])).toEqual([
      ['first-count', 'layout-first-count', 'First Count', '10 min'],
      ['legacy', 'layout-legacy', 'Legacy', '5 min'],
      ['pattern-walk', 'layout-pattern-walk', 'Pattern Walk', '20 min'],
    ]);
  });

  it('loads a wing from its matched directory', async () => {
    const wing = await new CollegeLoader(root).loadWing('layout', 'patterns-algebraic-thinking');
    expect(wing.concepts.map((c) => c.id)).toEqual(['layout-sequences']);
    expect(wing.truncated).toBe(false);
  });

  it('loads every concept in the department, wing or not', () => {
    const ids = new CollegeLoader(root).loadDepartmentConcepts('layout').map((c) => c.id).sort();
    expect(ids).toEqual(['layout-counting', 'layout-flat-root', 'layout-place-value', 'layout-sequences', 'layout-trivia']);
  });

  it('loads a try-session by its id when the file is named differently', async () => {
    const loader = new CollegeLoader(root);
    const byId = await TrySessionRunner.loadSession(loader, 'layout', 'layout-first-count');
    expect(byId.getState().sessionId).toBe('layout-first-count');
    const byFile = await TrySessionRunner.loadSession(loader, 'layout', 'first-count');
    expect(byFile.getState().sessionId).toBe('layout-first-count');
    await expect(TrySessionRunner.loadSession(loader, 'layout', 'no-such-session')).rejects.toThrow();
  });

  it('runs a legacy session that has no prerequisites or conceptsExplored', async () => {
    const runner = await TrySessionRunner.loadSession(new CollegeLoader(root), 'layout', 'legacy');
    expect(runner.getPrerequisites()).toEqual([]);
    expect(runner.getCurrentStep().instruction).toBe('Look around.');
    runner.completeStep();
    expect(runner.getState().status).toBe('completed');
    expect(runner.getConceptsExplored()).toEqual([]);
  });

  it('explores an entry concept that sits outside every wing', async () => {
    const loader = new CollegeLoader(root);
    const registry = new ConceptRegistry();
    loader.populateRegistry(registry);
    const result = await new DepartmentExplorer(loader, registry).explore('flat');
    expect(result.concept.id).toBe('flat-intro');
    expect(result.wing.id).toBe('unassigned');
    expect(result.wing.name).toBe('Not in a wing');
  });
});
