/**
 * College integrity -- the whole .college tree checked against its contracts.
 *
 * The loader reads concept and try-session files as text; these tests import
 * the same modules and hold the text reading to what they really export. They
 * also check the cross-cutting rules no per-department test covers: unique
 * ids, domain = department, wing accounting, entry points, try-session
 * resolution, and relationship / panel contracts.
 *
 * Known violations live in integrity-baseline.json. The baseline is a
 * ratchet: a violation not listed fails. A listed one that has been fixed
 * only warns; UPDATE_COLLEGE_BASELINE=1 drops it. Lines are never added.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CollegeLoader, sortConceptPaths } from './college-loader.js';
import { DepartmentExplorer } from './explorer.js';
import { TrySessionRunner } from './try-session-runner.js';
import {
  findConceptObject,
  objectProps,
  readConceptSource,
  readStringExpr,
  stringConstResolver,
} from './source-reader.js';
import { ConceptRegistry } from '../rosetta-core/concept-registry.js';
import type { RosettaConcept } from '../rosetta-core/types.js';
import { dopplerMicrowaveReceiver } from '../departments/electronics/concepts/frequency-response/doppler-microwave-receiver.js';

const ROOT = resolve(import.meta.dirname, '..', '..');
const DEPTS = join(ROOT, '.college', 'departments');
const BASELINE_PATH = join(import.meta.dirname, 'integrity-baseline.json');
/** Skill sources in the repo; concepts may cross-reference a skill by its name. */
const SKILL_DIRS = [join(ROOT, 'project-claude', 'skills'), join(ROOT, 'skills')];

function skillNames(): Set<string> {
  const names = new Set<string>();
  for (const dir of SKILL_DIRS) {
    if (!existsSync(dir)) continue;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory() && existsSync(join(dir, e.name, 'SKILL.md'))) names.add(e.name);
    }
  }
  return names;
}

/** PanelId union in rosetta-core/types.ts. */
const PANEL_IDS = new Set(['python', 'cpp', 'java', 'lisp', 'pascal', 'fortran', 'perl', 'algol', 'unison', 'typescript', 'rust', 'lean4', 'vhdl', 'natural']);
/** ConceptRelationship['type'] union in rosetta-core/types.ts. */
const RELATIONSHIP_TYPES = new Set(['dependency', 'analogy', 'cross-reference']);

interface Baseline {
  danglingRelationships: string[];
  nonConformingTrySessions: string[];
  unresolvedTrySessionConcepts: string[];
  nonUnionRelationshipTypes: string[];
  nonUnionPanelKeys: string[];
  unassignedConcepts: string[];
}

interface ConceptRecord {
  dept: string;
  file: string;
  concept: RosettaConcept;
}

function conceptFiles(dir: string): string[] {
  const out: string[] = [];
  if (!existsSync(dir)) return out;
  const stack = [dir];
  while (stack.length > 0) {
    const d = stack.pop()!;
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (
        e.name.endsWith('.ts') &&
        !e.name.endsWith('.test.ts') &&
        e.name !== 'index.ts' &&
        !e.name.endsWith('-department.ts')
      ) {
        out.push(p);
      }
    }
  }
  return sortConceptPaths(out, dir);
}

const isConcept = (v: unknown): v is RosettaConcept =>
  typeof v === 'object' &&
  v !== null &&
  typeof (v as RosettaConcept).id === 'string' &&
  (v as RosettaConcept).panels instanceof Map &&
  Array.isArray((v as RosettaConcept).relationships);

/** A concept id as departments and relationships write it. */
const CONCEPT_ID = /^[a-z][a-z0-9]*(?:[-.][a-z0-9]+)+$/;

interface ConceptsSectionIds {
  /** Ids the section lists (outline sections excluded). */
  listed: string[];
  /** Ids the outline sections say a topic is taught in. */
  taughtIn: string[];
}

/**
 * The concept ids a DEPARTMENT.md '## Concepts' section names, or undefined
 * when the page has no such section. A bullet list starts each line with the
 * id ('- `id` -- ...'). A table names each concept by its title and gives
 * ids in its Cross-References column, before the ' · ' source note (a version
 * or campaign label such as 'v1.49.572' there is not an id); a first cell or
 * a column headed 'Id' that holds an id, and a backticked id in any cell,
 * count as well. Ids from a source outline that are not written yet go under
 * '### Outline, not yet written', and outline ids taught under another id go
 * under '### Outline topics taught under other ids', where each line ends
 * 'taught in <id>'.
 */
function conceptsSectionIds(md: string): ConceptsSectionIds | undefined {
  const section = md.match(/\n## Concepts\n([\s\S]*?)(?=\n## |$)/)?.[1];
  if (section === undefined) return undefined;
  const [listedPart, ...outline] = section.split(/\n### Outline(?:, not yet written| topics taught under other ids)\n/);
  const taughtIn = [...outline.join('\n').matchAll(/; taught in `?([a-z][a-z0-9]*(?:[-.][a-z0-9]+)+)`?\s*$/gm)].map(
    (m) => m[1],
  );
  const listed: string[] = [];
  const unquote = (s: string) => s.trim().replace(/^`(.*)`$/, '$1');
  let header: string[] | undefined;
  for (const line of listedPart.split('\n')) {
    if (!line.startsWith('|')) {
      header = undefined;
      const m = line.match(/^-\s*`?([a-z][a-z0-9]*(?:[-.][a-z0-9]+)+)`?\s*(?:--|—|\||:)/);
      if (m) listed.push(m[1]);
      continue;
    }
    const cells = line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
    if (!header) {
      header = cells.map((c) => c.toLowerCase());
      continue;
    }
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    cells.forEach((cell, i) => {
      for (const m of cell.matchAll(/`([^`\n]+)`/g)) if (CONCEPT_ID.test(m[1])) listed.push(m[1]);
      const column = header![i] ?? '';
      if (i === 0 || column === 'id' || column === 'concept id') {
        if (CONCEPT_ID.test(unquote(cell))) listed.push(unquote(cell));
      } else if (/^cross-?references?$/.test(column)) {
        for (const item of cell.split('·')[0].split(',')) if (CONCEPT_ID.test(unquote(item))) listed.push(unquote(item));
      }
    });
  }
  return { listed: [...new Set(listed)], taughtIn };
}

/**
 * Ratchet: a violation missing from the baseline fails. A baseline line that
 * no longer occurs only warns, so fixing content never breaks a build; run
 * with UPDATE_COLLEGE_BASELINE=1 to drop such lines. Lines are never added.
 */
function expectMatchesBaseline(
  name: keyof Baseline,
  current: string[],
  baseline: Baseline,
  fix = 'fix the content',
): void {
  const known = new Set(baseline[name]);
  const now = new Set(current);
  const added = [...now].filter((x) => !known.has(x)).sort();
  const gone = [...known].filter((x) => !now.has(x)).sort();
  expect(added, `new ${name} (${fix}; never add lines to integrity-baseline.json)`).toEqual([]);
  if (gone.length === 0) return;
  if (process.env.UPDATE_COLLEGE_BASELINE === '1') {
    const onDisk = JSON.parse(readFileSync(BASELINE_PATH, 'utf-8')) as Baseline;
    onDisk[name] = onDisk[name].filter((x) => now.has(x));
    writeFileSync(BASELINE_PATH, JSON.stringify(onDisk, null, 2) + '\n');
  } else {
    console.warn(
      `integrity-baseline.json: ${gone.length} ${name} line(s) resolved; ` +
        'run UPDATE_COLLEGE_BASELINE=1 npx vitest run .college/college/college-integrity.test.ts to drop them',
    );
  }
}

const loader = new CollegeLoader(DEPTS);
const departments = loader.listDepartments();
const records: ConceptRecord[] = [];
const filesWithoutConcept: string[] = [];
let baseline: Baseline;

beforeAll(async () => {
  baseline = JSON.parse(readFileSync(BASELINE_PATH, 'utf-8')) as Baseline;
  for (const dept of departments) {
    for (const file of conceptFiles(join(DEPTS, dept, 'concepts'))) {
      const mod = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
      const found = Object.values(mod).filter(isConcept);
      if (found.length === 0) filesWithoutConcept.push(relative(ROOT, file));
      for (const concept of found) records.push({ dept, file, concept });
    }
  }
}, 120_000);

describe('College concepts', () => {
  it('every concept file exports a RosettaConcept', () => {
    expect(filesWithoutConcept).toEqual([]);
    expect(records.length).toBeGreaterThan(1800);
  });

  it('concept ids are unique across the College', () => {
    const seen = new Map<string, string>();
    const dups: string[] = [];
    for (const r of records) {
      const prev = seen.get(r.concept.id);
      if (prev && prev !== r.file) dups.push(`${r.concept.id}: ${relative(ROOT, prev)} + ${relative(ROOT, r.file)}`);
      seen.set(r.concept.id, r.file);
    }
    expect(dups).toEqual([]);
  });

  it("each concept's domain is its department", () => {
    const wrong = records
      .filter((r) => r.concept.domain !== r.dept)
      .map((r) => `${r.concept.id}: domain '${r.concept.domain}' in ${r.dept}`);
    expect(wrong).toEqual([]);
  });

  it('every concept has a well-formed complex-plane position', () => {
    // The panel router biases on the angle; a concept without a position gets
    // no bias. magnitude and angle must agree with real and imaginary
    // (CONCEPT-AUTHORING.md §5, D-09).
    const bad: string[] = [];
    for (const { concept } of records) {
      const p = concept.complexPlanePosition;
      if (!p) {
        bad.push(`${concept.id}: no complexPlanePosition`);
      } else if (![p.real, p.imaginary, p.magnitude, p.angle].every(Number.isFinite)) {
        bad.push(`${concept.id}: non-numeric field`);
      } else if (
        Math.abs(p.magnitude - Math.hypot(p.real, p.imaginary)) > 1e-5 ||
        Math.abs(p.angle - Math.atan2(p.imaginary, p.real)) > 1e-5
      ) {
        bad.push(`${concept.id}: magnitude/angle disagree with real/imaginary`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('dependency relationships form no cycle, so every concept resolves its prerequisites', () => {
    // A 'dependency' edge points from a concept to its prerequisite.
    // ConceptRegistry.getDependencies walks these edges and throws on a cycle,
    // so one cycle breaks prerequisite resolution for every concept upstream
    // of it. Peers that explain each other link by 'cross-reference'
    // (CONCEPT-AUTHORING.md §8).
    const registry = new ConceptRegistry();
    for (const { concept } of records) if (!registry.get(concept.id)) registry.register(concept);
    const failing: string[] = [];
    for (const { concept } of records) {
      try {
        registry.getDependencies(concept.id);
      } catch (err) {
        failing.push(`${concept.id}: ${(err as Error).message}`);
      }
    }
    expect(failing.slice(0, 10), `${failing.length} concept(s) cannot resolve prerequisites`).toEqual([]);
  });

  it('relationship types and panel keys stay inside their unions (baseline ratchet)', () => {
    const relTypes: string[] = [];
    const panelKeys: string[] = [];
    for (const { concept } of records) {
      for (const rel of concept.relationships) {
        if (!RELATIONSHIP_TYPES.has(rel.type)) relTypes.push(`${concept.id}: ${rel.type} -> ${rel.targetId}`);
      }
      for (const key of concept.panels.keys()) {
        if (!PANEL_IDS.has(key)) panelKeys.push(`${concept.id}: ${key}`);
      }
    }
    expectMatchesBaseline('nonUnionRelationshipTypes', relTypes, baseline);
    expectMatchesBaseline('nonUnionPanelKeys', panelKeys, baseline);
  });

  it('relationship targets resolve to a concept or a skill (baseline ratchet)', () => {
    const ids = new Set(records.map((r) => r.concept.id));
    const skills = skillNames();
    expect(skills.size).toBeGreaterThan(0);
    const dangling = new Set<string>();
    for (const { concept } of records) {
      for (const rel of concept.relationships) {
        if (!ids.has(rel.targetId) && !skills.has(rel.targetId)) dangling.add(`${concept.id} -> ${rel.targetId}`);
      }
    }
    expectMatchesBaseline('danglingRelationships', [...dangling], baseline);
  });

  it('DEPARTMENT.md concept lists name concepts that exist', () => {
    // Authors link to the ids a department page lists, so a listed id nobody
    // wrote becomes a dangling relationship. A '## Concepts' section from
    // which no id is read is a format this check does not understand, so it
    // fails rather than passing unchecked.
    const ids = new Set(records.map((r) => r.concept.id));
    const unknown: string[] = [];
    const noIds: string[] = [];
    for (const dept of departments) {
      const mdPath = join(DEPTS, dept, 'DEPARTMENT.md');
      if (!existsSync(mdPath)) continue;
      const section = conceptsSectionIds(readFileSync(mdPath, 'utf-8'));
      if (!section) continue;
      if (section.listed.length === 0) noIds.push(dept);
      for (const id of section.listed) if (!ids.has(id)) unknown.push(`${dept}: ${id}`);
      for (const id of section.taughtIn) if (!ids.has(id)) unknown.push(`${dept}: taught in ${id}`);
    }
    expect(noIds, "'## Concepts' sections with no concept id read").toEqual([]);
    expect(unknown).toEqual([]);
  });

  it('deep references are named for a concept and cite concepts that exist', () => {
    // loadDeep(dept, topic) reads references/<topic>.md, and the convention
    // (CONCEPT-AUTHORING.md §8) names each page after a concept of its
    // department. Every backticked id and every Cross-References entry must
    // resolve, so a page cannot point a reader at a concept nobody wrote.
    const ids = new Set(records.map((r) => r.concept.id));
    const deptIds = (dept: string) => new Set(records.filter((r) => r.dept === dept).map((r) => r.concept.id));
    const skills = skillNames();
    const RELATION_WORDS = new Set(['cross-reference', 'dependency', 'analogy']);
    const idLike = /^[a-z][a-z0-9]*(?:[-.][a-z0-9]+)+$/;
    const bad: string[] = [];
    for (const dept of departments) {
      if (loader.isFixture(dept)) continue;
      const refDir = join(DEPTS, dept, 'references');
      if (!existsSync(refDir)) continue;
      for (const name of readdirSync(refDir).filter((f) => f.endsWith('.md'))) {
        const stem = name.slice(0, -3);
        if (!deptIds(dept).has(stem)) bad.push(`${dept}/references/${name}: not named for a ${dept} concept`);
        const text = readFileSync(join(refDir, name), 'utf-8');
        const cited = new Set<string>();
        for (const m of text.matchAll(/`([^`\n]+)`/g)) if (idLike.test(m[1]) && !RELATION_WORDS.has(m[1])) cited.add(m[1]);
        const xref = text.split(/\n## Cross-References\n/)[1] ?? '';
        for (const m of xref.matchAll(/^- `?([^`\s]+)`?\s*$/gm)) cited.add(m[1]);
        for (const id of cited) if (!ids.has(id) && !skills.has(id)) bad.push(`${dept}/references/${name}: cites ${id}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('CollegeLoader reads concept files faithfully', () => {
  it('reads every field the module exports', () => {
    const byId = new Map<string, RosettaConcept>();
    for (const dept of departments) {
      for (const c of loader.loadDepartmentConcepts(dept)) byId.set(c.id, c);
    }
    const mismatches: string[] = [];
    for (const { file, concept: truth } of records) {
      const read = byId.get(truth.id);
      const where = `${truth.id} (${relative(ROOT, file)})`;
      if (!read) {
        mismatches.push(`${where}: not read`);
        continue;
      }
      if (read.name !== truth.name) mismatches.push(`${where}: name`);
      if (read.domain !== truth.domain) mismatches.push(`${where}: domain`);
      const source = readFileSync(file, 'utf-8');
      const approximate = readConceptSource(source)?.approximateFields ?? [];
      if (approximate.includes('description')) {
        // The description interpolates runtime values a static read cannot
        // produce. Mark each gap, then require the loader's text to be the
        // literal parts and each part to appear, in order, in the real text.
        const consts = stringConstResolver(source);
        const at = objectProps(source, findConceptObject(source)).get('description')!;
        const marked = readStringExpr(source, at, (e) => consts(e) ?? '\u0000')!.value;
        let from = 0;
        let inOrder = true;
        for (const part of marked.split('\u0000').filter((p) => p.length > 0)) {
          const i = truth.description.indexOf(part, from);
          if (i < 0) inOrder = false;
          else from = i + part.length;
        }
        if (!inOrder || read.description !== marked.split('\u0000').join('')) {
          mismatches.push(`${where}: description literal parts`);
        }
      } else if (read.description !== truth.description) {
        mismatches.push(`${where}: description`);
      }
      const truthPanels = [...truth.panels.entries()].map(([k, v]) => [k, v.explanation ?? null, v.code ?? null]);
      const readPanels = [...read.panels.entries()].map(([k, v]) => [k, v.explanation ?? null, v.code ?? null]);
      if (JSON.stringify(readPanels) !== JSON.stringify(truthPanels)) mismatches.push(`${where}: panels`);
      const rel = (c: RosettaConcept) => JSON.stringify(c.relationships.map((r) => [r.type, r.targetId, r.description]));
      if (rel(read) !== rel(truth)) mismatches.push(`${where}: relationships`);
      if (!!read.complexPlanePosition !== !!truth.complexPlanePosition) mismatches.push(`${where}: complexPlanePosition`);
    }
    expect(mismatches).toEqual([]);
  }, 60_000);

  it('accounts for every concept file in the department summary', async () => {
    const wrong: string[] = [];
    for (const dept of departments) {
      const files = conceptFiles(join(DEPTS, dept, 'concepts')).length;
      const s = await loader.loadSummary(dept);
      const assigned = s.wings.reduce((acc, w) => acc + w.conceptCount, 0);
      if (s.conceptCount !== files) wrong.push(`${dept}: conceptCount ${s.conceptCount} != ${files} files`);
      if (assigned + (s.unassignedConceptCount ?? 0) !== files) {
        wrong.push(`${dept}: wings ${assigned} + unassigned ${s.unassignedConceptCount} != ${files} files`);
      }
      if ((s.trySessionCount ?? 0) < s.trySessions.length) wrong.push(`${dept}: trySessionCount below listed`);
      if (s.tokenCost > 3000) wrong.push(`${dept}: summary tokenCost ${s.tokenCost}`);
    }
    expect(wrong).toEqual([]);
  });
});

describe('College navigation', () => {
  it("every department's entry point is a concept that explores", async () => {
    const registry = new ConceptRegistry();
    loader.populateRegistry(registry);
    const explorer = new DepartmentExplorer(loader, registry);
    const failures: string[] = [];
    for (const dept of departments) {
      try {
        const result = await explorer.explore(dept);
        const s = await loader.loadSummary(dept);
        if (result.concept.id !== s.entryPoint) failures.push(`${dept}: explored ${result.concept.id}, entry ${s.entryPoint}`);
        // The wing reported for the entry point is the wing that holds it.
        const holder = [...loader.listWingMembers(dept)].find(([, ids]) => ids.includes(s.entryPoint))?.[0] ?? 'unassigned';
        if (result.wing.id !== holder) failures.push(`${dept}: entry point in wing ${holder}, explored to ${result.wing.id}`);
        // Exploring that wing by name starts at the entry point too.
        if (holder !== 'unassigned') {
          const byWing = await explorer.explore(`${dept}/${holder}`);
          if (byWing.concept.id !== s.entryPoint) failures.push(`${dept}/${holder}: starts at ${byWing.concept.id}, entry ${s.entryPoint}`);
          if (!byWing.wing.concepts.includes(s.entryPoint)) failures.push(`${dept}/${holder}: reported wing omits the entry point`);
        }
      } catch (err) {
        failures.push(`${dept}: ${(err as Error).message}`);
      }
    }
    expect(failures).toEqual([]);
  }, 60_000);

  it('wing membership is complete and every wing explores to itself past its token budget', async () => {
    const registry = new ConceptRegistry();
    loader.populateRegistry(registry);
    const explorer = new DepartmentExplorer(loader, registry);
    const failures: string[] = [];
    for (const dept of departments) {
      const s = await loader.loadSummary(dept);
      const members = loader.listWingMembers(dept);
      const all = [...members.values()].flat();
      // loadSummary always sets both counts; they are optional only in the type.
      const assigned = (s.conceptCount ?? 0) - (s.unassignedConceptCount ?? 0);
      if (all.length !== assigned) failures.push(`${dept}: ${all.length} wing members, summary assigns ${assigned}`);
      if (new Set(all).size !== all.length) failures.push(`${dept}: a concept sits in two wings`);
      for (const [wing, ids] of members) {
        // The last member is the one a budgeted wing load leaves out first.
        const last = ids[ids.length - 1];
        if (!last) continue;
        try {
          const r = await explorer.explore(`${dept}/${wing}/${last}`);
          if (r.wing.id !== wing) failures.push(`${dept}/${wing}/${last}: explored to wing ${r.wing.id}`);
          if (!r.wing.concepts.includes(last)) failures.push(`${dept}/${wing}/${last}: missing from the wing it explored to`);
        } catch (err) {
          failures.push(`${dept}/${wing}/${last}: ${(err as Error).message.slice(0, 120)}`);
        }
      }
    }
    expect(failures).toEqual([]);
  }, 60_000);

  it('every concept sits in a wing (baseline ratchet)', () => {
    const unassigned: string[] = [];
    for (const dept of departments) {
      const inWing = new Set([...loader.listWingMembers(dept).values()].flat());
      for (const r of records) {
        if (r.dept === dept && !inWing.has(r.concept.id)) unassigned.push(`${dept}: ${r.concept.id}`);
      }
    }
    expectMatchesBaseline(
      'unassignedConcepts',
      unassigned,
      baseline,
      "put the concept in a wing directory or add its file to the department's wing-map.json",
    );
  });

  it('wing-map.json entries name a real wing and a real directory or file', () => {
    const failures: string[] = [];
    for (const dept of departments) {
      const mapPath = join(DEPTS, dept, 'wing-map.json');
      if (!existsSync(mapPath)) continue;
      const map = JSON.parse(readFileSync(mapPath, 'utf-8')) as {
        directories?: Record<string, string>;
        files?: Record<string, string>;
      };
      const wings = new Set(loader.listWingMembers(dept).keys());
      const concepts = join(DEPTS, dept, 'concepts');
      for (const [dir, wing] of Object.entries(map.directories ?? {})) {
        if (!wings.has(wing)) failures.push(`${dept}: directory ${dir} -> unknown wing ${wing}`);
        if (!existsSync(join(concepts, dir))) failures.push(`${dept}: no directory concepts/${dir}`);
      }
      for (const [file, wing] of Object.entries(map.files ?? {})) {
        if (!wings.has(wing)) failures.push(`${dept}: file ${file} -> unknown wing ${wing}`);
        if (!existsSync(join(concepts, `${file}.ts`))) failures.push(`${dept}: no file concepts/${file}.ts`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('every listed try-session loads by file name and by session id', async () => {
    const failures: string[] = [];
    for (const dept of departments) {
      for (const s of loader.listTrySessions(dept)) {
        for (const handle of new Set([s.file, s.id])) {
          try {
            const runner = await TrySessionRunner.loadSession(loader, dept, handle);
            if (runner.getState().sessionId !== s.id) failures.push(`${dept}/${handle}: loaded ${runner.getState().sessionId}`);
            // What `college try` reads on the first step.
            if (!Array.isArray(runner.getPrerequisites())) failures.push(`${dept}/${handle}: prerequisites`);
            if (typeof runner.getCurrentStep().instruction !== 'string') failures.push(`${dept}/${handle}: instruction`);
          } catch (err) {
            failures.push(`${dept}/${handle}: ${(err as Error).message.slice(0, 120)}`);
          }
        }
      }
    }
    expect(failures).toEqual([]);
  }, 60_000);

  it('try-session steps follow TryStep and explore concepts that exist (baseline ratchet)', async () => {
    const ids = new Set(records.map((r) => r.concept.id));
    const nonConforming = new Set<string>();
    const unresolved = new Set<string>();
    for (const dept of departments) {
      for (const s of loader.listTrySessions(dept)) {
        const runner = await TrySessionRunner.loadSession(loader, dept, s.file);
        const total = runner.getState().totalSteps;
        for (let i = 0; i < total; i++) {
          const step = runner.goToStep(i);
          if (
            typeof step.instruction !== 'string' ||
            typeof step.expectedOutcome !== 'string' ||
            !Array.isArray(step.conceptsExplored)
          ) {
            nonConforming.add(`${dept}/${s.file}`);
          }
          for (const id of step.conceptsExplored ?? []) {
            if (!ids.has(id)) unresolved.add(`${dept}/${s.file}: ${id}`);
          }
        }
      }
    }
    expectMatchesBaseline('nonConformingTrySessions', [...nonConforming], baseline);
    expectMatchesBaseline('unresolvedTrySessionConcepts', [...unresolved], baseline);
  }, 60_000);
});

describe('conceptsSectionIds reads the ids a DEPARTMENT.md Concepts section names', () => {
  const page = (body: string[]) =>
    ['# Dept', '', '## Wings', '', '- Wing -- a wing', '', '## Concepts', '', ...body, '', '## Entry Point', '', 'dept-entry', ''].join('\n');

  it('reads a table row\'s ids from its Cross-References column, not from the title or the source note', () => {
    const md = page([
      '| Concept | Wing | Panels | Cross-References |',
      '|---------|------|--------|-----------------|',
      '| Lorenz Predictability Limit | Panel B | — (Phase 690; panels follow-up) | math-fractal-geometry, adaptive-systems-wrong-id · Phase 744 v1.49.572 |',
      '| Exponential growth/decay | Calculus | Python | Culinary: cooling curves, fermentation |',
      '| Consolidation Granularity | Panel D | Python | data-science-compression-spectrum · memory-2025-2026 2508.11646 |',
    ]);
    expect(conceptsSectionIds(md)).toEqual({
      listed: ['math-fractal-geometry', 'adaptive-systems-wrong-id', 'data-science-compression-spectrum'],
      taughtIn: [],
    });
  });

  it('reads an Id column, a first cell that is an id, and backticked ids in any cell', () => {
    const md = page([
      '| Id | Notes |',
      '|----|-------|',
      '| math-one | see `math-two` |',
      '',
      '| Concept | Wing |',
      '|---------|------|',
      '| `math-three` | Algebra |',
    ]);
    expect(conceptsSectionIds(md)?.listed).toEqual(['math-one', 'math-two', 'math-three']);
  });

  it('reads bullet ids and the ids outline lines are taught in', () => {
    const md = page([
      '### Wing (2 concepts)',
      '- `math-one` -- first',
      '- math-two -- second',
      '',
      '### Outline topics taught under other ids',
      '- outline-topic -- a topic; taught in `math-one`',
    ]);
    expect(conceptsSectionIds(md)).toEqual({ listed: ['math-one', 'math-two'], taughtIn: ['math-one'] });
  });

  it('reads no id from a table without one, and no section from a page without ## Concepts', () => {
    expect(conceptsSectionIds(page(['| Concept | Wing |', '|---|---|', '| Lorenz Predictability Limit | Panel B |']))).toEqual({
      listed: [],
      taughtIn: [],
    });
    expect(conceptsSectionIds('# Dept\n\n## Wings\n\n- Wing -- a wing\n\n## Entry Point\n\ndept-entry\n')).toBeUndefined();
  });
});

describe('Electronics flight-fact arithmetic', () => {
  it('ELC 1.16 Holmdel receiver: the Table II terms sum to the predicted system temperature, stated apart from the measured one', () => {
    const c = dopplerMicrowaveReceiver;
    const meta = c.metadata as { flightHardware: string; keyEquation: string; benchReplication: { eraOriginal: string } };
    for (const [field, text] of [
      ['description', c.description],
      ['flightHardware', meta.flightHardware],
    ] as const) {
      const budget = text.match(/Table II(?: budget)?: ([^)]*)\)/)?.[1] ?? '';
      const terms = [...budget.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
      expect(terms, field).toEqual([2.3, 2.0, 7.0, 7.0, 0.6]);
      const predicted = terms.reduce((a, b) => a + b, 0);
      expect(predicted).toBeCloseTo(18.9, 5);
      expect(text, field).toContain(`${predicted.toFixed(1)} K predicted`);
      expect(text, field).toContain('21 +/- 1 K measured');
    }
    expect(meta.keyEquation).toContain('18.9 K predicted, 21 K measured');
    // 1.8 K is the maser's operating (bath) temperature; its effective input
    // noise temperature is 8 K, entered as 7.0 K in the budget.
    for (const text of [c.description, meta.flightHardware, meta.benchReplication.eraOriginal]) {
      expect(text).not.toMatch(/1\.8 K(?! operating bath temperature)/);
      expect(text).toContain('8 K effective input noise temperature');
    }
  });
});

describe('College type-check in CI', () => {
  it('the CI build job runs npm run typecheck:college', () => {
    // .college/ lies outside the root tsconfig (rootDir src/), so npm run
    // build does not type-check it; tsconfig.college.json does.
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf-8')) as { scripts: Record<string, string> };
    expect(pkg.scripts['typecheck:college']).toContain('tsconfig.college.json');
    const ci = readFileSync(join(ROOT, '.github', 'workflows', 'ci.yml'), 'utf-8');
    const start = ci.indexOf('\n  build:\n');
    expect(start, 'ci.yml has a build job').toBeGreaterThanOrEqual(0);
    const rest = ci.slice(start + 1);
    const next = rest.search(/\n {2}[A-Za-z0-9_-]+:\n/);
    const job = next >= 0 ? rest.slice(0, next) : rest;
    expect(job).toMatch(/^ {6}- run: npm run typecheck:college$/m);
  });
});
