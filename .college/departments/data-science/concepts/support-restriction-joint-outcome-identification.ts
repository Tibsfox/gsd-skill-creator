/**
 * Support Restriction Joint Outcome Identification -- data-science concept (November-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2611.31900 (2026).
 *
 * @module departments/data-science/concepts/support-restriction-joint-outcome-identification
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 71 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const supportRestrictionJointOutcomeIdentification: RosettaConcept = {
  id: "data-science-support-restriction-joint-outcome-identification",
  name: "Support Restriction Joint Outcome Identification",
  domain: 'data-science',
  description:
    "Each unit has one potential outcome per treatment and only the one under the treatment received is observed, so data fix each treatment's outcome distribution but not how potential outcomes pair up within a unit. Assume treatment is unconfounded and that treatments and outcomes take finitely many values; the target is the joint distribution over potential-outcome strata, such as units always responding and units helped by treatment. A support restriction, for example monotonicity or an exclusion restriction, declares some strata impossible, and the observed margins may then determine the probabilities of the rest. Koch and Imai (arXiv 2611.31900, 2026) define a similarity matrix whose entries count, for each pair of strata, the number of treatments yielding the same outcome, and prove that under unconfoundedness identification holds if and only if this matrix is invertible. They also derive an identification formula, show that an average causal estimand is identifiable if and only if its integrand admits an additive representation on the restricted support, and derive sharp testable implications. Distinct from probabilities of causation bounds, which confine joint counterfactual quantities to intervals, this gives the exact condition under which a support restriction yields one identified joint distribution.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In NumPy, list the allowed strata as tuples giving the outcome under each treatment, such as [(0,0),(0,1),(1,1)] for monotonicity, and fill S[i][j] with the number of treatments on which strata i and j agree. np.linalg.matrix_rank(S) == len(strata) is the identification check, and np.linalg.solve(S, A.T @ m), with A the stratum-to-margin indicator matrix and m the observed margins, returns the strata probabilities.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a stratum is a std::array<int, K> of outcomes indexed by treatment and the support is a std::vector of them. A double loop fills an Eigen::MatrixXd S with the number of positions at which two strata agree; Eigen::FullPivLU<Eigen::MatrixXd>(S).isInvertible() is the identification check, and the same decomposition's solve() applied to the transposed indicator matrix times the margin vector gives the strata probabilities.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a stratum is a list of Nat outcomes indexed by treatment and the support is a list of strata. A pure function agree counts the positions at which two strata match, and mapping it over all pairs gives the similarity matrix as a list of lists of Nat. A fraction-free integer elimination then decides whether the determinant is zero, so the identification verdict is exact, with no floating-point tolerance to tune.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-probabilities-of-causation-bounds",
      description: "Probabilities of causation bounds leave joint counterfactual quantities inside sharp intervals; a support restriction whose similarity matrix is invertible is the case in which the joint distribution, and so each such quantity, is identified exactly.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-dynamic-treatment-regime-sharp-bounds",
      description: "Sharp bounds report the range of values the data allow when a causal quantity is not point identified; the similarity-matrix criterion decides when a support restriction makes the joint potential-outcome distribution point identified instead.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-stochastic-controllability-kalman-rank-test",
      description: "Both replace a structural question with a finite algebraic test: the Kalman rank condition decides controllability of a linear system, and invertibility of the similarity matrix decides identification of the joint potential-outcome distribution.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-identification-multiplicity-triangulation",
      description: "Triangulation compares several valid identification strategies for one causal question; the support-restriction criterion settles, for one family of assumptions, exactly which restrictions amount to a valid strategy for the joint distribution.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-overlap-obstruction-hypothesis-testability",
      description: "An invertible similarity matrix marks when a support restriction identifies the joint distribution over potential-outcome strata; the overlap obstruction shows what identification buys a tester: hypotheses over identifiable observables reduce to classical testing, while those on non-identifiable quantities fail in the overlap sense.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
