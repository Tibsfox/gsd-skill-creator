/**
 * Local Rule Many-Body Memory -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2508.15726 (2025).
 *
 * @module departments/adaptive-systems/concepts/local-rule-many-body-memory
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 106 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const localRuleManyBodyMemory: RosettaConcept = {
  id: "adaptive-systems-local-rule-many-body-memory",
  name: "Local Rule Many-Body Memory",
  domain: 'adaptive-systems',
  description:
    "A many-body memory is a lattice of cells, each updated by a rule that reads only nearby cells, which keeps information about its initial state, such as whether it began mostly 0 or mostly 1, for thermodynamically long times, times that grow without bound with system size, even under arbitrary perturbations. The feedback is local error correction: the rule must erase islands of wrong cells faster than noise creates them, though no cell sees the global state. Plain majority voting lets small islands freeze, while Toom's rule, the majority of a cell and its north and east neighbours, erodes every finite island. Pajouheshgar, Bhardwaj, Selub and Lake explore this landscape by combining rigorous proofs and machine learning methods (arXiv 2508.15726, 2025). In two dimensions, where Toom's rule was the only well-studied memory, they find the landscape quite vast: memories that correct errors in ways qualitatively distinct from Toom's rule, have ordered phases stabilized by fluctuations, and preserve information only in the presence of noise. Distinct from conformity-induced ergodicity breaking, where a mean-field population locks into a consensus that remembers its start against one external signal, this concept covers local rules that withstand arbitrary perturbations.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the lattice is a numpy uint8 array on a torus, and one synchronous Toom update is a single vectorized majority of x, np.roll(x, 1, axis=0) (the north neighbour) and np.roll(x, -1, axis=1) (the east neighbour). Setting cells where np.random.random(x.shape) < p models noise, and tracking x.mean() over thousands of steps from the all-zero start shows whether the initial bit is remembered or lost.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the lattice is a flat std::vector<std::uint8_t> with wraparound indexing, double-buffered so every cell reads the previous generation. One loop computes (self + north + east) >= 2 for Toom's rule or a five-cell vote for symmetric majority; a seeded std::mt19937 with std::bernoulli_distribution injects flips, and the erosion time of an L by L island is counted by stepping until no wrong cell remains.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the rule is data: a neighbourhood is a list of offsets such as ((0 0) (-1 0) (0 1)) and a vote is (lambda (bits) (if (> (count 1 bits) (/ (length bits) 2)) 1 0)), so Toom's rule and the five-cell symmetric majority differ only in the offset list. A do loop writing into a fresh 2D array runs either rule on the same island, so rules can be generated and compared as ordinary values.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "adaptive-systems-conformity-induced-ergodicity-breaking",
      description: "Both remember an initial majority by breaking ergodicity through positive feedback; conformity does it in a mean-field population facing one external signal, many-body memories do it with strictly local rules against arbitrary perturbations.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-nonlinear-filter-stability-duality",
      description: "Filter stability asks whether a Bayesian filter forgets its initial prior, the desired outcome there; a many-body memory is built for the opposite outcome, never forgetting its initial state despite continual perturbation.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-predictive-record-maintenance-cost",
      description: "Both concern physical memories that must suppress false records; record maintenance prices that suppression for a predictive memory of a switching environment, while many-body memory asks which local lattice rules achieve it at all.",
    },
    {
      type: "cross-reference",
      targetId: "math-ultradiscretisation-cellular-automata",
      description: "Ultradiscretisation derives cellular automata as integer limits of difference equations; many-body memory studies cellular automata from the other side, asking which local update rules retain their initial information under noise for thermodynamically long times.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
