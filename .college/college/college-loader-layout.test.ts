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


describe('wing-map.json and wings past the token budget', () => {
  function conceptWith(id: string, domain: string, description: string): string {
    return [
      'export const c = {',
      "  id: '" + id + "',",
      "  name: '" + id + "',",
      "  domain: '" + domain + "',",
      "  description: '" + description + "',",
      '  panels: new Map(),',
      '  relationships: [],',
      '};',
      '',
    ].join('\n');
  }

  function department(id: string, wings: string[], entry: string): string {
    return ['# ' + id, '', '**Domain:** ' + id, '', '## Wings', '', ...wings, '', '## Entry Point', '', entry, ''].join('\n');
  }

  beforeAll(() => {
    // 'mapped': a directory named for a sub-topic, a flat root, and a map
    // with entries that name nothing (ignored).
    const mapped = join(root, 'mapped');
    mkdirSync(join(mapped, 'concepts/dc-analysis'), { recursive: true });
    writeFileSync(join(mapped, 'DEPARTMENT.md'), department('mapped', ['- Circuits -- basics', '- Systems -- applied'], 'mapped-flat-one'));
    writeFileSync(join(mapped, 'concepts/dc-analysis/ohm.ts'), conceptWith('mapped-ohm', 'mapped', 'Ohm.'));
    writeFileSync(join(mapped, 'concepts/dc-analysis/odd.ts'), conceptWith('mapped-odd', 'mapped', 'Odd one out.'));
    writeFileSync(join(mapped, 'concepts/flat-one.ts'), conceptWith('mapped-flat-one', 'mapped', 'Flat one.'));
    writeFileSync(join(mapped, 'concepts/flat-two.ts'), conceptWith('mapped-flat-two', 'mapped', 'Flat two.'));
    writeFileSync(
      join(mapped, 'wing-map.json'),
      JSON.stringify({
        directories: { 'dc-analysis': 'circuits', 'ghost-dir': 'circuits' },
        files: { 'dc-analysis/odd': 'systems', 'flat-one': 'systems', 'missing-file': 'systems', 'flat-two': 'no-such-wing' },
      }),
    );

    // 'long': one wing whose concepts exceed the 12K active-tier budget.
    const long = join(root, 'long');
    mkdirSync(join(long, 'concepts/everything'), { recursive: true });
    writeFileSync(join(long, 'DEPARTMENT.md'), department('long', ['- Everything -- all of it'], 'long-c39'));
    const text = 'Words about the concept. '.repeat(64);
    for (let i = 0; i < 40; i++) {
      const n = String(i).padStart(2, '0');
      writeFileSync(join(long, 'concepts/everything/c' + n + '.ts'), conceptWith('long-c' + n, 'long', text));
    }
  });

  it('assigns mapped directories and files to their declared wings', async () => {
    const loader = new CollegeLoader(root);
    const s = await loader.loadSummary('mapped');
    expect(s.wings.map((w) => [w.id, w.conceptCount])).toEqual([['circuits', 1], ['systems', 2]]);
    expect(s.unassignedConceptCount).toBe(1);
    const members = loader.listWingMembers('mapped');
    expect(members.get('circuits')).toEqual(['mapped-ohm']);
    expect(members.get('systems')).toEqual(['mapped-odd', 'mapped-flat-one']);
    const wing = await loader.loadWing('mapped', 'systems');
    expect(wing.concepts.map((c) => c.id)).toEqual(['mapped-odd', 'mapped-flat-one']);
  });

  it('explores a mapped flat concept to its declared wing', async () => {
    const loader = new CollegeLoader(root);
    const registry = new ConceptRegistry();
    loader.populateRegistry(registry);
    const result = await new DepartmentExplorer(loader, registry).explore('mapped');
    expect(result.concept.id).toBe('mapped-flat-one');
    expect(result.wing.id).toBe('systems');
  });

  it('reads the fixture status from DEPARTMENT.md', () => {
    const loader = new CollegeLoader(root);
    writeFileSync(join(root, 'mapped', 'DEPARTMENT.md'), department('mapped', ['- Circuits -- basics', '- Systems -- applied'], 'mapped-flat-one').replace('**Domain:** mapped', '**Domain:** mapped\n**Status:** Fixture'));
    expect(loader.isFixture('mapped')).toBe(true);
    expect(loader.isFixture('long')).toBe(false);
    expect(loader.isFixture('no-such-department')).toBe(false);
  });

  it('starts a wing at the entry point and reports the full wing when the entry is past the budget', async () => {
    const loader = new CollegeLoader(root);
    const registry = new ConceptRegistry();
    loader.populateRegistry(registry);
    // The entry point long-c39 is the last of 40 concepts, past the 12K budget.
    const result = await new DepartmentExplorer(loader, registry).explore('long/everything');
    expect(result.concept.id).toBe('long-c39');
    expect(result.wing.id).toBe('everything');
    expect(result.wing.concepts).toContain('long-c39');
    expect(result.wing.concepts).toHaveLength(40);
  });

  it('truncates loadWing but keeps every concept in wing membership', async () => {
    const loader = new CollegeLoader(root);
    const wing = await loader.loadWing('long', 'everything');
    expect(wing.truncated).toBe(true);
    expect(wing.concepts.length).toBeLessThan(40);
    expect(loader.listWingMembers('long').get('everything')).toHaveLength(40);
  });

  it('explores a concept past the budget to its wing, by department and by full path', async () => {
    const loader = new CollegeLoader(root);
    const registry = new ConceptRegistry();
    loader.populateRegistry(registry);
    const explorer = new DepartmentExplorer(loader, registry);
    const entry = await explorer.explore('long');
    expect(entry.concept.id).toBe('long-c39');
    expect(entry.wing.id).toBe('everything');
    expect(entry.wing.concepts).toHaveLength(40);
    const full = await explorer.explore('long/everything/long-c39');
    expect(full.wing.id).toBe('everything');
    expect(await explorer.listExplorablePaths('long')).toHaveLength(40);
  });
});
