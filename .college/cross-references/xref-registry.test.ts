/**
 * Tests for XRefRegistry -- verifies XREF-01 (all dependency-graph edges present).
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { XRefRegistry } from './xref-registry.js';

const DEPENDENCY_GRAPH_YAML = fileURLToPath(
  new URL('../../src/knowledge/packs/dependency-graph.yaml', import.meta.url),
);

/** Directed 'enables' edges of dependency-graph.yaml, as 'FROM-101->TO-101' keys. */
function yamlEnablesEdges(): Set<string> {
  const doc = parse(readFileSync(DEPENDENCY_GRAPH_YAML, 'utf-8')) as {
    packs: Record<string, { enables?: string[] | null }>;
  };
  const edges = new Set<string>();
  for (const [pack, entry] of Object.entries(doc.packs)) {
    for (const target of entry.enables ?? []) edges.add(`${pack}->${target}`);
  }
  return edges;
}

let registry: XRefRegistry;

beforeAll(() => {
  registry = new XRefRegistry();
});

describe('XRefRegistry', () => {
  it('XREF-01: countEdges() equals the actual number of enables edges in dependency-graph.yaml', () => {
    // Cross-check against the YAML itself: the registry must hold exactly the
    // directed 'enables' edges the dependency graph declares.
    const yamlEdges = yamlEnablesEdges();
    const registryEdges = new Set(registry.getAll().map((e) => `${e.packFrom}->${e.packTo}`));
    expect([...registryEdges].sort()).toEqual([...yamlEdges].sort());
    expect(registry.countEdges()).toBe(yamlEdges.size);
    expect(registry.countEdges()).toBeGreaterThan(0);
  });

  it('XREF-01: all edges have valid from/to department IDs (no empty strings)', () => {
    for (const edge of registry.getAll()) {
      expect(edge.from).toBeTruthy();
      expect(edge.to).toBeTruthy();
      expect(edge.packFrom).toMatch(/^[A-Z]+-101$/);
      expect(edge.packTo).toMatch(/^[A-Z]+-101$/);
    }
  });

  it('getEdgesFrom("math") returns 6 outgoing edges from MATH-101', () => {
    const edges = registry.getEdgesFrom('math');
    expect(edges.length).toBe(6);
    const targets = edges.map((e) => e.to);
    expect(targets).toContain('physics');
    expect(targets).toContain('coding');
    expect(targets).toContain('data-science');
    expect(targets).toContain('economics');
    expect(targets).toContain('astronomy');
    expect(targets).toContain('logic');
  });

  it('getEdgesTo("coding") returns all edges from packs that enable CODE-101', () => {
    const edges = registry.getEdgesTo('coding');
    expect(edges.length).toBeGreaterThan(0);
    const sources = edges.map((e) => e.from);
    expect(sources).toContain('math');
    expect(sources).toContain('problem-solving');
    expect(sources).toContain('technology');
    expect(sources).toContain('logic');
    expect(sources).toContain('digital-literacy');
  });

  it('getEdgesForDepartment("physics") returns edges as both source and target', () => {
    const edges = registry.getEdgesForDepartment('physics');
    expect(edges.length).toBeGreaterThan(0);
    // physics enables: astronomy, engineering, chemistry (from PHYS-101)
    // physics is enabled by: math, science
    const asSource = edges.filter((e) => e.from === 'physics');
    const asTarget = edges.filter((e) => e.to === 'physics');
    expect(asSource.length).toBeGreaterThan(0);
    expect(asTarget.length).toBeGreaterThan(0);
  });

  it('getDepartments() returns all unique department IDs from edges', () => {
    const depts = registry.getDepartments();
    expect(depts.length).toBeGreaterThan(0);
    expect(depts).toContain('math');
    expect(depts).toContain('physics');
    expect(depts).toContain('coding');
    expect(depts).toContain('nutrition');
    // These have no outgoing edges but appear as targets
    expect(depts).toContain('astronomy');
    expect(depts).toContain('learning');
  });

  it('no duplicate edges (each from->to pair appears at most once)', () => {
    const seen = new Set<string>();
    for (const edge of registry.getAll()) {
      const key = `${edge.from}->${edge.to}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
  });
});
