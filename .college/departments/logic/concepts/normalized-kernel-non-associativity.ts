/**
 * Normalized Kernel Non-Associativity -- logic concept (arXiv 18-month scan 3 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2510.01131 (2025).
 *
 * @module departments/logic/concepts/normalized-kernel-non-associativity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 79 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const normalizedKernelNonAssociativity: RosettaConcept = {
  id: "logic-normalized-kernel-non-associativity",
  name: "Normalized Kernel Non-Associativity",
  domain: 'logic',
  description:
    "A stochastic kernel from X to Y assigns each input a probability distribution over outputs, and kernels compose by averaging the second over the first; this composition is associative, so a pipeline of stages can be grouped either way. A stage that can fail or reject an observation returns a subprobability distribution, and normalization, the map D(X + 1) → D(X) + 1, turns it back into a distribution conditioned on success, or into definite failure when success has probability zero. When every stage normalizes its own output, grouping matters: renormalizing inside a branch keeps that branch's weight, while renormalizing at the end lets a later failure reweight the earlier choice. Elena Di Lavore, Mario Román and Márk Széles (arXiv 2510.01131, 2025) show that normalization fails to form a distributive law, forcing the composition of normalized stochastic kernels to be non-associative. They introduce the magmad, a non-associative monad of normalized distributions, whose non-associativity lets it express both observations and interventions, both Pearl's and Jeffrey's updates, and both evidential and causal interpretations; within it they derive Pearl's front-door and back-door criteria. Distinct from stochastic workflow substitution equivalence, which composes Markov kernels associatively to swap equivalent stages, this concept shows what breaks once each stage renormalizes.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python shows the effect exactly with fractions.Fraction and dicts: a kernel is a function from an input to a dict of outcome probabilities, with a reserved key FAIL for rejection, and normalize divides the other entries by their total mass or returns FAIL when that mass is zero. Composing three small kernels in both groupings and printing the two resulting dicts gives exact rationals, such as 2/3 against 1/2, that differ.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ can store a finitely supported kernel as a function returning std::map<int, double>, and a normalized result as std::optional of that map, with std::nullopt standing for definite failure. Template functions compose two kernels and normalize the composite; a test computes (f;g);h and f;(g;h) for the same three kernels, compares the maps entrywise and prints the nonzero difference showing that the groupings disagree.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison can define a normalized kernel as a function a -> Optional [(b, Float)], with None meaning definite failure, and one compose function that pushes each weighted output through the next stage, drops the failed mass and renormalizes the rest. Because composition is an ordinary pure function, a test evaluates both groupings of three kernels and asserts that they differ, and content hashes pin the exact definitions being compared.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-stochastic-workflow-substitution-equivalence",
      description: "Stochastic workflow substitution equivalence composes Markov kernels associatively to swap equivalent stages; this concept builds on that composition and shows that once each stage renormalizes after failure or observation, regrouping the same stages can change the output.",
    },
    {
      type: "cross-reference",
      targetId: "logic-probabilistic-circuits-tractable-inference",
      description: "A probabilistic circuit answers a conditional query by computing two marginals and dividing once at the end, the single global normalization that matches Bayesian conditioning and that stage-by-stage renormalization departs from.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-disintegration-measure-zero-conditioning",
      description: "Disintegration defines conditioning on observations of probability zero, while normalization sends an all-failure subdistribution to definite failure; both settle what conditioning should return when the success mass in the denominator vanishes.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-d-separation",
      description: "The back-door and front-door criteria that the cited paper derives inside its non-associative semantics are adjustment rules stated through blocked paths, the graphical notion that d-separation reads off a causal directed acyclic graph.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
