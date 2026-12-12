/**
 * Yaglom Limits Open Dynamical Systems -- mathematics concept (November-2026 arXiv, Calculus wing).
 *
 * Source: arXiv:2611.23662 (2026).
 *
 * @module departments/mathematics/concepts/yaglom-limits-open-dynamical-systems
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 74 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const yaglomLimitsOpenDynamicalSystems: RosettaConcept = {
  id: "math-yaglom-limits-open-dynamical-systems",
  name: "Yaglom Limits Open Dynamical Systems",
  domain: 'mathematics',
  description:
    "An open dynamical system is a map or random process with a hole: a region that removes a trajectory the first time it enters. A probability measure is conditionally invariant if, pushed forward one step and renormalised by the surviving mass, it returns to itself; a fixed fraction of mass then survives each step, and minus its logarithm is the escape rate. The Yaglom limit is the limit, as n grows, of the law of the state at time n given survival up to time n. The mechanism is spectral: the open transfer operator transports densities and deletes what enters the hole, and a spectral gap makes renormalised densities converge exponentially to its leading eigenfunction. Atnip, Froyland, González-Tokman, Nakano and Vaienti (arXiv 2611.23662, 2026) establish, under a spectral gap assumption for the open transfer operator, conditioning and Yaglom limits, identify the conditionally invariant and conditionally ergodic measures, and prove conditional exponential decay of correlations and a strong law of large numbers; a conditional central limit theorem, large deviation principle and Berry-Esseen theorem follow, with additional assumptions for quenched random systems. Distinct from the Perron-Frobenius flow semigroup, which tracks transported density and whether it drains away, this concept renormalises on survival and studies the survivors' law.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy an open Markov chain is a substochastic matrix Q: the transition matrix with the hole's row and column removed. A short script iterates mu = mu @ Q, records mu.sum() as the survival probability and mu / mu.sum() as the conditional law, then compares the limit with the left eigenvector from numpy.linalg.eig(Q.T) normalised to sum 1. The leading eigenvalue lam gives the escape rate -numpy.log(lam).",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ approximates the open transfer operator by Ulam's method: cut the interval into N cells, sample each cell, and store in an Eigen::MatrixXd the fraction of cell i mapped into cell j, dropping samples that land in the hole. Power iteration on the transpose, multiplying and then dividing by the vector's sum, converges to an approximate conditionally invariant density, and the sum divided out converges to the leading eigenvalue.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Common Lisp the conditioned evolution is a composition of two functions: (push-forward q mu) sends a list of masses through the substochastic matrix and (normalize mu) divides by (reduce #'+ mu). The Yaglom limit is the fixed point of (lambda (mu) (normalize (push-forward q mu))), found by iterating until successive lists agree to a tolerance; the sum that normalize divided out is the per-step survival factor.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-perron-frobenius-flow-semigroup",
      description: "The open transfer operator is a Perron-Frobenius operator that also deletes mass entering the hole; the flow-semigroup concept reads the decay of transported density, and this concept renormalises that decaying density to get the survivors' limiting law.",
    },
    {
      type: "cross-reference",
      targetId: "math-kemeny-constant",
      description: "Kemeny's constant summarises expected first-hitting times in an irreducible Markov chain; a Yaglom limit instead describes where a trajectory is, given that it has not yet hit the hole.",
    },
    {
      type: "cross-reference",
      targetId: "math-thermodynamic-formalism-birkhoff-spectrum",
      description: "Birkhoff averages along orbits converge almost everywhere for an ergodic measure; a strong law of large numbers for an open system is the counterpart for averages along trajectories under the condition that they remain outside a hole.",
    },
    {
      type: "analogy",
      targetId: "math-shrinking-target-recurrence-dimension",
      description: "Shrinking-target sets collect the points whose orbits enter a target ball infinitely often; an open system fixes the target as a hole and studies the complementary orbits that have not entered it yet.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-critical-patch-size-nonlocal-dispersal",
      description: "Under a conditionally invariant law, a fixed fraction of an open system's mass survives each step, the rest falling through the hole; the critical patch size for nonlocal dispersal sets local growth against an analogous loss across the habitat edge.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
