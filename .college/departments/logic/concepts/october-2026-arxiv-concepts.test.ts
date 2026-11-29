/**
 * logic Department — October-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { quantumLogicLambdaCalculus, baseExtensionSemantics, semanticalEmbeddingUniversalMetalogic, decreasingDiagramsConfluence, compactnessTheoremUltraproducts } from './index.js';
import { quantumLogicLambdaCalculusSession } from '../try-sessions/quantum-logic-lambda-calculus.js';
import { baseExtensionSemanticsSession } from '../try-sessions/base-extension-semantics.js';
import { semanticalEmbeddingUniversalMetalogicSession } from '../try-sessions/semantical-embedding-universal-metalogic.js';
import { decreasingDiagramsConfluenceSession } from '../try-sessions/decreasing-diagrams-confluence.js';
import { compactnessTheoremUltraproductsSession } from '../try-sessions/compactness-theorem-ultraproducts.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [quantumLogicLambdaCalculus, baseExtensionSemantics, semanticalEmbeddingUniversalMetalogic, decreasingDiagramsConfluence, compactnessTheoremUltraproducts];
const names = ["quantumLogicLambdaCalculus","baseExtensionSemantics","semanticalEmbeddingUniversalMetalogic","decreasingDiagramsConfluence","compactnessTheoremUltraproducts"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('logic Department — October-2026 arXiv concepts', () => {
  it('the cohort is exactly 5 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(5);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(5);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["logic-base-extension-semantics","logic-compactness-theorem-ultraproducts","logic-decreasing-diagrams-confluence","logic-quantum-logic-lambda-calculus","logic-semantical-embedding-universal-metalogic"]);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('logic');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('logic-')).toBe(true);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s complexPlanePosition', (_n, c) => {
    const p = c.complexPlanePosition!;
    expect(p.magnitude).toBeCloseTo(Math.sqrt(p.real * p.real + p.imaginary * p.imaginary), 5);
    expect(p.angle).toBeCloseTo(Math.atan2(p.imaginary, p.real), 5);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s relationships >= 2', (_n, c) => {
    expect(c.relationships.length).toBeGreaterThanOrEqual(2);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s panels python + cpp + unison', (_n, c) => {
    expect(c.panels.size).toBeGreaterThanOrEqual(3);
    expect(c.panels.has('python')).toBe(true);
    expect(c.panels.has('cpp')).toBe(true);
    expect(c.panels.has('unison')).toBe(true);
    for (const p of c.panels.values()) expect(p.explanation!.length).toBeLessThanOrEqual(500);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s dept-local targetIds resolve', (_n, c) => {
    for (const rel of c.relationships) {
      if (rel.targetId.startsWith('logic-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
  it.each([["logic-quantum-logic-lambda-calculus", quantumLogicLambdaCalculusSession] as const, ["logic-base-extension-semantics", baseExtensionSemanticsSession] as const, ["logic-semantical-embedding-universal-metalogic", semanticalEmbeddingUniversalMetalogicSession] as const, ["logic-decreasing-diagrams-confluence", decreasingDiagramsConfluenceSession] as const, ["logic-compactness-theorem-ultraproducts", compactnessTheoremUltraproductsSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
