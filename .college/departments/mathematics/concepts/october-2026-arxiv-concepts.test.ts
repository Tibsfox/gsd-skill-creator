/**
 * mathematics Department — October-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { resolventMoreauAlgorithmDuality, hamiltonianLargeDeviationsQuasipotential, quantitativeGammaConvergence, markovChainTreeTheorem, kurdykaLojasiewiczConvergenceAnalysis, shrinkingTargetRecurrenceDimension, stoneDualityRelationalExtension, frechetBarycentersCatKappaSpaces, computerAssistedProofNewtonKantorovich, generalizedSpectrumGraphDetermination } from './index.js';
import { resolventMoreauAlgorithmDualitySession } from '../try-sessions/resolvent-moreau-algorithm-duality.js';
import { hamiltonianLargeDeviationsQuasipotentialSession } from '../try-sessions/hamiltonian-large-deviations-quasipotential.js';
import { quantitativeGammaConvergenceSession } from '../try-sessions/quantitative-gamma-convergence.js';
import { markovChainTreeTheoremSession } from '../try-sessions/markov-chain-tree-theorem.js';
import { kurdykaLojasiewiczConvergenceAnalysisSession } from '../try-sessions/kurdyka-lojasiewicz-convergence-analysis.js';
import { shrinkingTargetRecurrenceDimensionSession } from '../try-sessions/shrinking-target-recurrence-dimension.js';
import { stoneDualityRelationalExtensionSession } from '../try-sessions/stone-duality-relational-extension.js';
import { frechetBarycentersCatKappaSpacesSession } from '../try-sessions/frechet-barycenters-cat-kappa-spaces.js';
import { computerAssistedProofNewtonKantorovichSession } from '../try-sessions/computer-assisted-proof-newton-kantorovich.js';
import { generalizedSpectrumGraphDeterminationSession } from '../try-sessions/generalized-spectrum-graph-determination.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [resolventMoreauAlgorithmDuality, hamiltonianLargeDeviationsQuasipotential, quantitativeGammaConvergence, markovChainTreeTheorem, kurdykaLojasiewiczConvergenceAnalysis, shrinkingTargetRecurrenceDimension, stoneDualityRelationalExtension, frechetBarycentersCatKappaSpaces, computerAssistedProofNewtonKantorovich, generalizedSpectrumGraphDetermination];
const names = ["resolventMoreauAlgorithmDuality","hamiltonianLargeDeviationsQuasipotential","quantitativeGammaConvergence","markovChainTreeTheorem","kurdykaLojasiewiczConvergenceAnalysis","shrinkingTargetRecurrenceDimension","stoneDualityRelationalExtension","frechetBarycentersCatKappaSpaces","computerAssistedProofNewtonKantorovich","generalizedSpectrumGraphDetermination"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('mathematics Department — October-2026 arXiv concepts', () => {
  it('the cohort is exactly 10 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(10);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(10);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["math-computer-assisted-proof-newton-kantorovich","math-frechet-barycenters-cat-kappa-spaces","math-generalized-spectrum-graph-determination","math-hamiltonian-large-deviations-quasipotential","math-kurdyka-lojasiewicz-convergence-analysis","math-markov-chain-tree-theorem","math-quantitative-gamma-convergence","math-resolvent-moreau-algorithm-duality","math-shrinking-target-recurrence-dimension","math-stone-duality-relational-extension"]);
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
  it.each([["math-resolvent-moreau-algorithm-duality", resolventMoreauAlgorithmDualitySession] as const, ["math-hamiltonian-large-deviations-quasipotential", hamiltonianLargeDeviationsQuasipotentialSession] as const, ["math-quantitative-gamma-convergence", quantitativeGammaConvergenceSession] as const, ["math-markov-chain-tree-theorem", markovChainTreeTheoremSession] as const, ["math-kurdyka-lojasiewicz-convergence-analysis", kurdykaLojasiewiczConvergenceAnalysisSession] as const, ["math-shrinking-target-recurrence-dimension", shrinkingTargetRecurrenceDimensionSession] as const, ["math-stone-duality-relational-extension", stoneDualityRelationalExtensionSession] as const, ["math-frechet-barycenters-cat-kappa-spaces", frechetBarycentersCatKappaSpacesSession] as const, ["math-computer-assisted-proof-newton-kantorovich", computerAssistedProofNewtonKantorovichSession] as const, ["math-generalized-spectrum-graph-determination", generalizedSpectrumGraphDeterminationSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
