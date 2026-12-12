/**
 * mathematics Department — arXiv 18-month scan 2025-2026 concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { proximalRegretCorrelatedEquilibria, matrixVectorQueryComplexity, zTransformConvergenceRateAsymptotics, smoothingCoverageOptimalityTradeOff, paretoNashEquilibriumScalarization, superconcentrationChaosEquivalence, gaussianComparisonExtremeEigenvalues, variationalConvexity, hellingerKantorovichConeLift, signedGraphStructuralBalance, laplacianModeNodeLocalization } from './index.js';
import { proximalRegretCorrelatedEquilibriaSession } from '../try-sessions/proximal-regret-correlated-equilibria.js';
import { matrixVectorQueryComplexitySession } from '../try-sessions/matrix-vector-query-complexity.js';
import { zTransformConvergenceRateAsymptoticsSession } from '../try-sessions/z-transform-convergence-rate-asymptotics.js';
import { smoothingCoverageOptimalityTradeOffSession } from '../try-sessions/smoothing-coverage-optimality-trade-off.js';
import { paretoNashEquilibriumScalarizationSession } from '../try-sessions/pareto-nash-equilibrium-scalarization.js';
import { superconcentrationChaosEquivalenceSession } from '../try-sessions/superconcentration-chaos-equivalence.js';
import { gaussianComparisonExtremeEigenvaluesSession } from '../try-sessions/gaussian-comparison-extreme-eigenvalues.js';
import { variationalConvexitySession } from '../try-sessions/variational-convexity.js';
import { hellingerKantorovichConeLiftSession } from '../try-sessions/hellinger-kantorovich-cone-lift.js';
import { signedGraphStructuralBalanceSession } from '../try-sessions/signed-graph-structural-balance.js';
import { laplacianModeNodeLocalizationSession } from '../try-sessions/laplacian-mode-node-localization.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [proximalRegretCorrelatedEquilibria, matrixVectorQueryComplexity, zTransformConvergenceRateAsymptotics, smoothingCoverageOptimalityTradeOff, paretoNashEquilibriumScalarization, superconcentrationChaosEquivalence, gaussianComparisonExtremeEigenvalues, variationalConvexity, hellingerKantorovichConeLift, signedGraphStructuralBalance, laplacianModeNodeLocalization];
const names = ["proximalRegretCorrelatedEquilibria","matrixVectorQueryComplexity","zTransformConvergenceRateAsymptotics","smoothingCoverageOptimalityTradeOff","paretoNashEquilibriumScalarization","superconcentrationChaosEquivalence","gaussianComparisonExtremeEigenvalues","variationalConvexity","hellingerKantorovichConeLift","signedGraphStructuralBalance","laplacianModeNodeLocalization"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('mathematics Department — arXiv 18-month scan 2025-2026 concepts', () => {
  it('the cohort is exactly 11 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(11);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(11);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["math-gaussian-comparison-extreme-eigenvalues","math-hellinger-kantorovich-cone-lift","math-laplacian-mode-node-localization","math-matrix-vector-query-complexity","math-pareto-nash-equilibrium-scalarization","math-proximal-regret-correlated-equilibria","math-signed-graph-structural-balance","math-smoothing-coverage-optimality-trade-off","math-superconcentration-chaos-equivalence","math-variational-convexity","math-z-transform-convergence-rate-asymptotics"]);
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
  it.each([["math-proximal-regret-correlated-equilibria", proximalRegretCorrelatedEquilibriaSession] as const, ["math-matrix-vector-query-complexity", matrixVectorQueryComplexitySession] as const, ["math-z-transform-convergence-rate-asymptotics", zTransformConvergenceRateAsymptoticsSession] as const, ["math-smoothing-coverage-optimality-trade-off", smoothingCoverageOptimalityTradeOffSession] as const, ["math-pareto-nash-equilibrium-scalarization", paretoNashEquilibriumScalarizationSession] as const, ["math-superconcentration-chaos-equivalence", superconcentrationChaosEquivalenceSession] as const, ["math-gaussian-comparison-extreme-eigenvalues", gaussianComparisonExtremeEigenvaluesSession] as const, ["math-variational-convexity", variationalConvexitySession] as const, ["math-hellinger-kantorovich-cone-lift", hellingerKantorovichConeLiftSession] as const, ["math-signed-graph-structural-balance", signedGraphStructuralBalanceSession] as const, ["math-laplacian-mode-node-localization", laplacianModeNodeLocalizationSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
