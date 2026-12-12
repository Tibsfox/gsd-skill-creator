/**
 * E-Closure Principle -- data-science concept (arXiv 18-month scan 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2509.02517 (2025).
 *
 * @module departments/data-science/concepts/e-closure-principle
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 88 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const eClosurePrinciple: RosettaConcept = {
  id: "data-science-e-closure-principle",
  name: "E-Closure Principle",
  domain: 'data-science',
  description:
    "An e-value is a non-negative statistic whose expected value is at most 1 when its null hypothesis is true, so by Markov's inequality it exceeds 1/alpha with probability at most alpha. Closed testing with e-values assumes an e-value for every intersection of the hypotheses under study and rejects a set only when every intersection agrees with that rejection; the resulting guarantee bounds an expected loss, such as the expected proportion of false discoveries. The e-Closure Principle (arXiv 2509.02517, 2025) states that this is necessary and sufficient: every multiple testing method controlling an expected loss is a special case of a general closed testing procedure based on e-values. Writing methods in that form gives uniform improvements, demonstrated for the e-Benjamini-Hochberg and Benjamini-Yekutieli procedures and the self-consistent method of Su (2018), and the error rate is generally controlled simultaneously over many rejected sets, so the set, the error metric and under certain conditions the nominal error rate can be chosen post hoc. Distinct from multiple testing coherence, which requires rejections to be logically consistent across intersection hypotheses, for familywise error methods and simultaneous false discovery proportion bounds; this adds the closure characterization for expected-loss error rates, the false discovery rate included.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, hold the e-values in an array e and enumerate the non-empty subsets S with itertools.combinations. A short program computes e[list(S)].mean() as the intersection e-value, then tests a candidate rejected set R by checking len(R & S)/len(R) <= alpha*mean for every S, and compares the admitted sets with the e-Benjamini-Hochberg rule k* = max{k : e_(k) >= m/(k*alpha)}.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ index each intersection hypothesis by a bitmask in an unsigned integer and keep the e-values in a std::vector<double>. A loop over masks 1..(1<<m)-1 sums the selected e-values, uses std::popcount for the subset size and for the overlap with a candidate rejection mask, and returns false at the first subset whose mean e-value times alpha is below the false discovery proportion.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the e-values are a List Float and a subset is a List Nat of indices. A pure function meanE takes the subset and returns the intersection e-value; admits takes alpha and a candidate rejected set and folds a Boolean and over all non-empty subsets, so the collection of admissible rejected sets is List.filter over the candidates and is the same value on every evaluation.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-multiple-testing-coherence",
      description: "Multiple testing coherence treats intersection hypotheses and the requirement that rejections be logically consistent across them, for familywise error methods and simultaneous false discovery proportion bounds; the e-Closure Principle builds its closed testing procedure on e-values for those same intersection hypotheses and reaches every expected-loss error rate, the false discovery rate included.",
    },
    {
      type: "dependency",
      targetId: "data-science-sequential-testing-by-betting",
      description: "Sequential testing by betting builds evidence as a wealth process with expectation at most one under the null; the e-Closure Principle uses e-values of the same kind as the local tests of every intersection hypothesis.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-local-false-discovery-rate",
      description: "The local false discovery rate assigns each test a posterior null probability under a two-groups model; the e-Closure Principle controls the expected false discovery proportion of a rejected set without a model for the non-null statistics.",
    },
    {
      type: "cross-reference",
      targetId: "stat-multiple-testing",
      description: "Multiple testing introduces the familywise error rate and why per-test error compounds over many tests; the e-Closure Principle shows that procedures controlling such expected-loss error rates all arise from one closed testing construction.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
