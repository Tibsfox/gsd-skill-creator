/**
 * Replicable Tester Canonical Form -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2507.02842 (2025).
 *
 * @module departments/data-science/concepts/replicable-tester-canonical-form
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 100 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const replicableTesterCanonicalForm: RosettaConcept = {
  id: "data-science-replicable-tester-canonical-form",
  name: "Replicable Tester Canonical Form",
  domain: 'data-science',
  description:
    "A hypothesis tester maps a sample to accept or reject and must be right with high probability under null and alternative. It is replicable when two runs on independent samples from the same distribution, sharing one draw of the tester's internal randomness, return the same decision with high probability. A fixed threshold fails near the decision boundary, where decisions are near coin flips; comparing a concentrated statistic in [0,1] with a shared uniform random threshold makes runs disagree only when the threshold falls between their statistics. The paper proves any replicable testing algorithm can be modified, without worsening accuracy or sample complexity, into a canonical form: a deterministic, order-invariant test statistic thresholded against a uniformly random value in [0,1], also invariant to domain labels when the problem is symmetric, resolving an open question by Liu and Ye (arXiv 2507.02842, 2025). It derives new lower bounds for uniformity, identity and closeness testing; its framework makes well-analyzed non-replicable testers replicable with minimal overhead, giving constant-factor optimal bounds for coin and closeness testing; and it gives polynomial-time replicable Gaussian mean testing. Distinct from data-hypothesis-testing, which judges a test by its error rates on one sample, this concept requires the decision to repeat on a fresh sample.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy, draw one shared threshold u = rng.uniform() from np.random.default_rng(seed) and reuse it for both runs. For a coin test the statistic T = np.clip((x.mean() - 0.5) / 0.2, 0, 1) ignores sample order because a mean does; simulate many pairs of independent samples, record T1 > u and T2 > u, and report the fraction of pairs that disagree beside a fixed-threshold version.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, seed one std::mt19937 and draw the threshold u from std::uniform_real_distribution<double>(0, 1) once, passing the same u to both runs. The statistic is a pure function of a std::vector<int> of 0/1 outcomes computed with std::accumulate, so reordering the vector cannot change it; a loop over simulated sample pairs counts disagreements and estimates the replicability parameter.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the test statistic is a pure function from a list of outcomes to a Float, so it is deterministic by construction and its hash identifies it. The random threshold comes from a randomness ability whose handler is given a fixed seed, and the same handled value feeds both runs; a property test checks order invariance by comparing the statistic on a list and on its reversal.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-hypothesis-testing",
      description: "Replicability is a requirement layered on an ordinary hypothesis test: the tester must still control both error rates on one sample, and must also return the same decision on a second independent sample.",
    },
    {
      type: "cross-reference",
      targetId: "data-responsible-practice",
      description: "Responsible practice treats reproducibility as sharing code and data so others can verify results; replicable testing makes it a property of the test output, so a fresh sample yields the same decision.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-monte-carlo-test-validity",
      description: "Both are randomized tests whose decisions depend on internal randomness: a Monte Carlo test randomizes through simulated copies to get a valid p-value, while a canonical replicable tester randomizes its threshold so independent runs agree.",
    },
    {
      type: "analogy",
      targetId: "logic-without-loss-generality-equivariant-extension",
      description: "Restricting to order-invariant and, for symmetric problems, label-invariant testers is a without-loss-of-generality step: since any replicable tester can be symmetrized this way, lower bounds need only treat the canonical representatives.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
