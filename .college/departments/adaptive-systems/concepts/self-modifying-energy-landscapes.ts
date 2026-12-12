/**
 * Self-Modifying Energy Landscapes -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2607.10903 (2026).
 *
 * @module departments/adaptive-systems/concepts/self-modifying-energy-landscapes
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 88 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const selfModifyingEnergyLandscapes: RosettaConcept = {
  id: "adaptive-systems-self-modifying-energy-landscapes",
  name: "Self-Modifying Energy Landscapes",
  domain: 'adaptive-systems',
  description:
    "An energy landscape assigns each configuration a height that agents descend into attractor basins, and it is usually held fixed or moved by an external schedule. In a self-modifying landscape the feedback closes: how many agents occupy an attractor modulates that attractor's basin, so the agents' own motion reshapes the surface that steers them, and branching and the approach to bifurcations arise with no prescribed parameter path. Nacer Eddine Boukacem, Madhav Mani and Paul François derive such sandscapes from a minimal model of interacting Hopfield units (arXiv 2607.10903, 2026). Sandscapes spontaneously generate sequential symmetry breaking and differentiation trees, with local branching described by coupled Ising dynamics. Driven by local proliferation and analysed with catastrophe theory, they self-organize toward flip bifurcations, which the authors suggest as a generic mechanism for binary cell-fate decisions, and starting from terminal states alone they reconstruct realistic hematopoietic differentiation trees with multiple layers of intermediate progenitor states. Distinct from attractor-bifurcation memory formation, where learning pushes the weights along a path through bifurcations from outside, here basins are set by their own occupancy, so branching trees and the approach to flip bifurcations come from the agents themselves, through their motion and local proliferation.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, store binary patterns as a NumPy array and agents as rows of a spin matrix. Each sweep computes overlaps with the patterns, counts occupancy with np.bincount of each agent's best match, rescales each pattern's weight in the Hebbian coupling sum from those counts, then updates spins asynchronously. Logging occupancy across sweeps shows which attractors split, deepen or empty as the agents reshape their own landscape.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, hold patterns in an Eigen::MatrixXi and agents in a std::vector of spin vectors, recompute a per-pattern occupancy std::vector<int> after every sweep, and rebuild the weighted coupling matrix from it. Asynchronous single-spin updates pick units with std::mt19937, and a branching event is logged when one attractor's agents divide between two sub-patterns, building a tree of parent-child std::pair links.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, the feedback loop is a fold: each step computes an occupancy alist from the agents, builds the landscape as a closure over that alist, and maps a descent function over the agents with it, so the landscape is data regenerated from the population every step. Branching events are pushed onto a nested list, which prints directly as the differentiation tree with each parent before its children.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-attractor-bifurcation-memory-formation",
      description: "Attractor-bifurcation memory formation moves a recurrent network's landscape through bifurcations along a learning path imposed on the weights; in a self-modifying landscape the occupancy of each attractor sets its basin, so bifurcations come from the agents' motion.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-hopfield-potential-game-equivalence",
      description: "Sandscapes are derived from interacting Hopfield units, whose symmetric couplings define an energy that asynchronous updates descend like best responses in a potential game; occupancy feedback then makes that potential itself move with the agents.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-selection-mutation-self-organized-criticality",
      description: "Both reach a critical point without anyone tuning a parameter: selection and mutation drive learners to self-organized criticality, while proliferation and occupancy feedback drive a sandscape toward flip bifurcations.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-self-consistent-adaptive-equilibrium",
      description: "Both close a loop in which a distribution of states shapes the rule that moves it: a controller trained on data its own closed-loop dynamics produce, and a landscape whose basins are set by the agents it steers.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
