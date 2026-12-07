/**
 * Tests for the Complex Plane position extractor's evaluation boundary.
 *
 * Contract (college-loader.ts docstring): `complexPlanePosition` and the
 * top-level `const` declarations it depends on are evaluated with access to
 * `Math` only. Arithmetic over numbers, `Math.*` members and earlier local
 * consts is accepted; any other global (Reflect, String, ...) is outside the
 * grammar, so the declaration is dropped and never runs.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { CollegeLoader } from './college-loader.js';
import { ConceptRegistry } from '../rosetta-core/concept-registry.js';

const PROBE = '__collegePositionSandboxProbe';
const codes = (s: string) => Array.from(s, (c) => c.charCodeAt(0)).join(',');

let tempDir: string;

function writeConcept(name: string, body: string): void {
  writeFileSync(join(tempDir, 'probe-dept', 'concepts', 'core', `${name}.ts`), body);
}

beforeAll(() => {
  tempDir = mkdtempSync(join(tmpdir(), 'college-sandbox-'));
  const dept = join(tempDir, 'probe-dept');
  mkdirSync(join(dept, 'concepts', 'core'), { recursive: true });
  writeFileSync(join(dept, 'DEPARTMENT.md'), '# Probe\n\n## Wings\n\n- Core -- core\n');

  // Plain arithmetic over numbers, Math members and earlier consts.
  writeConcept('plain', `const radius = 0.75;
const theta = 3 * 2 * Math.PI / 29;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);
export const plain = {
  id: 'probe-plain',
  name: 'Plain',
  domain: 'probe-dept',
  description: 'Plain arithmetic position.',
  panels: new Map(),
  relationships: [],
  complexPlanePosition: { real, imaginary, magnitude: Math.sqrt(real ** 2 + imaginary ** 2), angle: Math.atan2(imaginary, real) },
};
`);

  // A const that reaches a non-Math global through allowed characters only.
  writeConcept('escape', `const F = Reflect.get(Reflect.getPrototypeOf(Math.abs), String.fromCharCode(${codes('constructor')}));
const p = F(String.fromCharCode(${codes(`globalThis.${PROBE} = 1`)}))();
const real = 0.5;
const imaginary = 0.5;
export const escape = {
  id: 'probe-escape',
  name: 'Escape',
  domain: 'probe-dept',
  description: 'Position file with an out-of-grammar const.',
  panels: new Map(),
  relationships: [],
  complexPlanePosition: { real, imaginary, magnitude: 0.7, angle: 0.78 },
};
`);
});

afterAll(() => {
  delete (globalThis as Record<string, unknown>)[PROBE];
  rmSync(tempDir, { recursive: true, force: true });
});

describe('complexPlanePosition evaluation boundary', () => {
  it('evaluates arithmetic over numbers, Math members and local consts', () => {
    const registry = new ConceptRegistry();
    new CollegeLoader(tempDir).populateRegistry(registry);
    const pos = registry.get('probe-plain')?.complexPlanePosition;
    const theta = (3 * 2 * Math.PI) / 29;
    expect(pos?.real).toBeCloseTo(0.75 * Math.cos(theta), 12);
    expect(pos?.imaginary).toBeCloseTo(0.75 * Math.sin(theta), 12);
    expect(pos?.magnitude).toBeCloseTo(0.75, 12);
  });

  it('never runs a const that references a global other than Math', () => {
    const registry = new ConceptRegistry();
    new CollegeLoader(tempDir).populateRegistry(registry);
    expect((globalThis as Record<string, unknown>)[PROBE]).toBeUndefined();
    // The in-grammar consts still give the position.
    expect(registry.get('probe-escape')?.complexPlanePosition?.real).toBe(0.5);
  });
});
