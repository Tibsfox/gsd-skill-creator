/**
 * Guess-Guided Test Ordering -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2510.14488 (2025).
 *
 * @module departments/data-science/concepts/guess-guided-test-ordering
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 96 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const guessGuidedTestOrdering: RosettaConcept = {
  id: "data-science-guess-guided-test-ordering",
  name: "Guess-Guided Test Ordering",
  domain: 'data-science',
  description:
    "Many causal discovery algorithms learn a graph from conditional independence tests. The PC algorithm starts from a complete undirected graph and deletes an edge once some conditioning set makes its endpoints independent; under faithfulness and with every test answered correctly, the result is the right equivalence class whatever order the tests run in. With finite samples tests err, and the order decides which tests each edge faces. The idea is to let an untrusted source, an expert or a language model, choose that order without settling any edge, so the guarantee survives however wrong the guesses are. Hiremath, Janzing, Faller, Blöbaum, Kirschbaum, Kasiviswanathan and Gan (arXiv 2510.14488, 2025) propose the Guess2Graph framework, which uses expert guesses to guide the sequence of statistical tests rather than replacing them, through PC-Guess and gPC-Guess. Both preserve correctness regardless of expert error, gPC-Guess provably outperforms its non-augmented counterpart in finite samples when experts are \"better than random,\" and empirically both improve monotonically with expert accuracy, with gPC-Guess achieving significantly stronger gains. Distinct from causal-graph confidence regions, which perturb PC's tests to report uncertainty about the learned graph, this concept folds unreliable guesses into the test order while keeping consistency.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a hand-written PC loop over itertools.combinations of conditioning sets, using Fisher's z test of partial correlation from numpy and scipy.stats.norm, can sort candidate edges and conditioning sets by an expert's guessed scores before testing. Comparing the structural Hamming distance to the true graph across repeated simulated datasets, with and without the guesses, shows what the order buys.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the working graph can be an adjacency matrix in a std::vector<std::vector<bool>>, with pending tests in a std::priority_queue keyed by an expert's guessed score so likely removals are tried first. Each test computes a partial correlation with Eigen and applies a Fisher z cut-off; an edge changes only on a test verdict, so guesses affect order and running time but never decide an edge.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a PC step can be a pure function from a graph and a test result to a new graph, with the independence test supplied through an ability so one handler runs a real statistical test and another a perfect oracle. The expert's guesses only sort the list of pending tests, and a property test can check that under the oracle handler every ordering returns the same graph.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-causal-graph-confidence-regions",
      description: "Causal graph confidence regions perturb the tests inside PC to report how uncertain the learned graph is; guess-guided ordering leaves every test intact and changes only which tests run first.",
    },
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "PC treats each accepted conditional independence as a d-separation statement in the unknown graph, so guess-guided ordering inherits the graphical criterion that tells which tests can remove which edges.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-prediction-powered-inference",
      description: "Prediction-powered inference keeps validity by correcting machine predictions with a labeled sample; guess-guided ordering keeps validity differently, by letting predictions schedule the tests but never enter their verdicts.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-markov-boundary-causal-discovery",
      description: "Markov boundary causal discovery reaches the same kind of output as PC, a CPDAG for the equivalence class, but identifies each Markov boundary without conditional independence tests; guess-guided ordering stays inside test-based discovery, keeping PC's tests and letting untrusted guesses set only the order in which they run.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
