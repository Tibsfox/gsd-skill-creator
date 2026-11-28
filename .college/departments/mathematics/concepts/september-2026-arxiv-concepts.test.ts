/**
 * mathematics Department — September-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { finslerDirectedDataEmbedding, marchenkoPasturLaw, genericChainingMajorizingMeasures, chordalDistanceMatrixCompletion, kemenyConstant, perfectColoringsEquitablePartitions, deloneSetBoundedDisplacementEquivalence, effectiveResistanceLaplacian, thermodynamicFormalismBirkhoffSpectrum, trickleDownSpectralGap, friezeKannanSpectralRegularity, mappedBasisApproximation } from './index.js';
import { finslerDirectedDataEmbeddingSession } from '../try-sessions/finsler-directed-data-embedding.js';
import { marchenkoPasturLawSession } from '../try-sessions/marchenko-pastur-law.js';
import { genericChainingMajorizingMeasuresSession } from '../try-sessions/generic-chaining-majorizing-measures.js';
import { chordalDistanceMatrixCompletionSession } from '../try-sessions/chordal-distance-matrix-completion.js';
import { kemenyConstantSession } from '../try-sessions/kemeny-constant.js';
import { perfectColoringsEquitablePartitionsSession } from '../try-sessions/perfect-colorings-equitable-partitions.js';
import { deloneSetBoundedDisplacementEquivalenceSession } from '../try-sessions/delone-set-bounded-displacement-equivalence.js';
import { effectiveResistanceLaplacianSession } from '../try-sessions/effective-resistance-laplacian.js';
import { thermodynamicFormalismBirkhoffSpectrumSession } from '../try-sessions/thermodynamic-formalism-birkhoff-spectrum.js';
import { trickleDownSpectralGapSession } from '../try-sessions/trickle-down-spectral-gap.js';
import { friezeKannanSpectralRegularitySession } from '../try-sessions/frieze-kannan-spectral-regularity.js';
import { mappedBasisApproximationSession } from '../try-sessions/mapped-basis-approximation.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [finslerDirectedDataEmbedding, marchenkoPasturLaw, genericChainingMajorizingMeasures, chordalDistanceMatrixCompletion, kemenyConstant, perfectColoringsEquitablePartitions, deloneSetBoundedDisplacementEquivalence, effectiveResistanceLaplacian, thermodynamicFormalismBirkhoffSpectrum, trickleDownSpectralGap, friezeKannanSpectralRegularity, mappedBasisApproximation];
const names = ["finslerDirectedDataEmbedding","marchenkoPasturLaw","genericChainingMajorizingMeasures","chordalDistanceMatrixCompletion","kemenyConstant","perfectColoringsEquitablePartitions","deloneSetBoundedDisplacementEquivalence","effectiveResistanceLaplacian","thermodynamicFormalismBirkhoffSpectrum","trickleDownSpectralGap","friezeKannanSpectralRegularity","mappedBasisApproximation"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('mathematics Department — September-2026 arXiv concepts', () => {
  it('the cohort is exactly 12 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(12);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(12);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["math-chordal-distance-matrix-completion","math-delone-set-bounded-displacement-equivalence","math-effective-resistance-laplacian","math-finsler-directed-data-embedding","math-frieze-kannan-spectral-regularity","math-generic-chaining-majorizing-measures","math-kemeny-constant","math-mapped-basis-approximation","math-marchenko-pastur-law","math-perfect-colorings-equitable-partitions","math-thermodynamic-formalism-birkhoff-spectrum","math-trickle-down-spectral-gap"]);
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
  it.each([["math-finsler-directed-data-embedding", finslerDirectedDataEmbeddingSession] as const, ["math-marchenko-pastur-law", marchenkoPasturLawSession] as const, ["math-generic-chaining-majorizing-measures", genericChainingMajorizingMeasuresSession] as const, ["math-chordal-distance-matrix-completion", chordalDistanceMatrixCompletionSession] as const, ["math-kemeny-constant", kemenyConstantSession] as const, ["math-perfect-colorings-equitable-partitions", perfectColoringsEquitablePartitionsSession] as const, ["math-delone-set-bounded-displacement-equivalence", deloneSetBoundedDisplacementEquivalenceSession] as const, ["math-effective-resistance-laplacian", effectiveResistanceLaplacianSession] as const, ["math-thermodynamic-formalism-birkhoff-spectrum", thermodynamicFormalismBirkhoffSpectrumSession] as const, ["math-trickle-down-spectral-gap", trickleDownSpectralGapSession] as const, ["math-frieze-kannan-spectral-regularity", friezeKannanSpectralRegularitySession] as const, ["math-mapped-basis-approximation", mappedBasisApproximationSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
