/**
 * mathematics Department — July-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { ultradiscretisationCellularAutomata, polynomialSpectralProjectors, perronFrobeniusFlowSemigroup, entropicCurvatureDisplacementConvexity, combinatorialDiscrepancy, riemannianActiveSubspaces, contractingTransportMaps } from './index.js';
import { ultradiscretisationCellularAutomataSession } from '../try-sessions/ultradiscretisation-cellular-automata.js';
import { polynomialSpectralProjectorsSession } from '../try-sessions/polynomial-spectral-projectors.js';
import { perronFrobeniusFlowSemigroupSession } from '../try-sessions/perron-frobenius-flow-semigroup.js';
import { entropicCurvatureDisplacementConvexitySession } from '../try-sessions/entropic-curvature-displacement-convexity.js';
import { combinatorialDiscrepancySession } from '../try-sessions/combinatorial-discrepancy.js';
import { riemannianActiveSubspacesSession } from '../try-sessions/riemannian-active-subspaces.js';
import { contractingTransportMapsSession } from '../try-sessions/contracting-transport-maps.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [ultradiscretisationCellularAutomata, polynomialSpectralProjectors, perronFrobeniusFlowSemigroup, entropicCurvatureDisplacementConvexity, combinatorialDiscrepancy, riemannianActiveSubspaces, contractingTransportMaps];
const names = ["ultradiscretisationCellularAutomata","polynomialSpectralProjectors","perronFrobeniusFlowSemigroup","entropicCurvatureDisplacementConvexity","combinatorialDiscrepancy","riemannianActiveSubspaces","contractingTransportMaps"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('mathematics Department — July-2026 arXiv concepts', () => {
  it('the cohort is exactly 7 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(7);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(7);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('mathematics');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('math-')).toBe(true);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s complexPlanePosition', (_n, c) => {
    const p = c.complexPlanePosition!;
    expect(p.magnitude).toBeCloseTo(Math.sqrt(p.real * p.real + p.imaginary * p.imaginary), 5);
    expect(p.angle).toBeCloseTo(Math.atan2(p.imaginary, p.real), 5);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s relationships >= 2', (_n, c) => {
    expect(c.relationships.length).toBeGreaterThanOrEqual(2);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s panels python + cpp + lisp', (_n, c) => {
    expect(c.panels.size).toBeGreaterThanOrEqual(3);
    expect(c.panels.has('python')).toBe(true);
    expect(c.panels.has('cpp')).toBe(true);
    expect(c.panels.has('lisp')).toBe(true);
    for (const p of c.panels.values()) expect(p.explanation!.length).toBeLessThanOrEqual(500);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s dept-local targetIds resolve', (_n, c) => {
    for (const rel of c.relationships) {
      if (rel.targetId.startsWith('math-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
  it.each([["math-ultradiscretisation-cellular-automata", ultradiscretisationCellularAutomataSession] as const, ["math-polynomial-spectral-projectors", polynomialSpectralProjectorsSession] as const, ["math-perron-frobenius-flow-semigroup", perronFrobeniusFlowSemigroupSession] as const, ["math-entropic-curvature-displacement-convexity", entropicCurvatureDisplacementConvexitySession] as const, ["math-combinatorial-discrepancy", combinatorialDiscrepancySession] as const, ["math-riemannian-active-subspaces", riemannianActiveSubspacesSession] as const, ["math-contracting-transport-maps", contractingTransportMapsSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
