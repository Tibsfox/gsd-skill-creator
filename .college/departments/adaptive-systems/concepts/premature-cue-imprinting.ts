/**
 * Premature Cue Imprinting -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2605.22254 (2026).
 *
 * @module departments/adaptive-systems/concepts/premature-cue-imprinting
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 61 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const prematureCueImprinting: RosettaConcept = {
  id: "adaptive-systems-premature-cue-imprinting",
  name: "Premature Cue Imprinting",
  domain: 'adaptive-systems',
  description:
    "An associative memory that keeps adjusting its stored couplings while it is being read faces a trade-off. In a Hopfield-type network the state relaxes toward a stored pattern while a Hebbian update writes the current activity into the couplings. Near the target that update deepens the target's attractor; early on the state is still the imperfect cue, so a strong update stores the cue's errors. Hara and Kabashima derive a dynamical mean-field theory for a fully connected network with online activity-dependent plasticity and extensively many stored random patterns, reducing it to an effective single-site stochastic process with colored Gaussian crosstalk noise and delayed feedback terms (arXiv 2605.22254, 2026). They find that moderate plasticity enlarges the basin of attraction and increases the maximum retrievable memory load by generating a positive delayed feedback, whereas excessively strong plasticity imprints the imperfect initial cue, leading to spurious attractors and degraded retrieval, so an optimal plasticity strength emerges. Distinct from agent memory consolidation, which lists reconsolidation of records modified at retrieval as one operation; this concept adds how the strength of a write during reading decides whether recall is stabilized or corrupted.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds the couplings as a NumPy matrix J and the state as a vector of +1 and -1. A loop alternates the write J += eta/N * np.outer(s, s), diagonal zeroed by np.fill_diagonal, with the read s = np.sign(J @ s). Sweeping eta and recording the final overlap s @ xi / N from cues with a fixed fraction of flipped bits shows whether retrieval quality rises before it falls, and at which strength it is best for that cue.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores J in an Eigen::MatrixXd and the state in an Eigen::VectorXd, and makes the interleaving explicit: one function computes the local fields J * s and takes signs, another applies the rank-one update J += (eta / N) * s * s.transpose() and clears the diagonal. Calling them in a loop on one cue, the program prints the overlap with the stored pattern after each step for several values of eta.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the read step and the write step are two pure functions over a list of rows, and the schedule is data: (run '(write read write read) j s) folds the named steps over the pair of couplings and state. Rebinding eta in a let shows the same cue retrieved or imprinted, and (overlap s xi) sums the elementwise products with mapcar and reduce and divides by the length, giving 1 only for perfect recall.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-consolidation-granularity",
      description: "Consolidation granularity concerns how experience is compressed into slowly changing variables, while cue imprinting concerns what goes wrong when those stored variables are changed during the read itself, before the retrieved state is trustworthy.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-short-term-plasticity-trampoline-recall",
      description: "Both let plasticity act during retrieval: the trampoline uses a fast, temporary plasticity to trap dynamics near a stored memory, while cue imprinting marks the strength at which a write during retrieval makes the cue itself an attractor.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-self-consistent-adaptive-equilibrium",
      description: "A controller updated from data produced by the dynamics it shapes mirrors couplings updated from the states they produce; in both, parameters and state evolve as one system whose fixed points need not be the intended ones.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dreaming-data-computation-tradeoff",
      description: "Dreaming modifies an associative memory in an offline phase that attenuates interference, whereas plasticity during retrieval modifies it online, where the same kind of update can reinforce the target or imprint the cue's errors.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
