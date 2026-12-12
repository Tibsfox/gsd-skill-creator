/**
 * Living Circuits Adaptive Dissipation -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2506.22017 (2025).
 *
 * @module departments/adaptive-systems/concepts/living-circuits-adaptive-dissipation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 53 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const livingCircuitsAdaptiveDissipation: RosettaConcept = {
  id: "adaptive-systems-living-circuits-adaptive-dissipation",
  name: "Living Circuits Adaptive Dissipation",
  domain: 'adaptive-systems',
  description:
    "A living circuit is a network that sets its own coupling to its energy source: each edge carries a flux, dissipates energy, and is strengthened or weakened according to the energy it dissipates, so structure and drive coevolve. The feedback runs from architecture to dissipation and back, and its failure mode is equilibrium death. The cited paper (arXiv 2506.22017, 2025) uses ecosystems as a model of adaptive systems and develops a framework of living circuits whose architecture changes adaptively with the energy dissipated in each circuit edge. It finds a phase transition from equilibrium death to a nonequilibrium dissipative state beyond a critical driving potential, emerging through a feedback mechanism that saves the weakest edges by routing dissipation through them, even though the adaptive rule locally rewards the strongest dissipating edges. Despite lacking any global optimization principle, living circuits achieve near-maximal dissipation, with higher drive promoting more complex circuits. Distinct from the tool-reliance bistability concept, which treats a reinforcing loop between a user's reliance and competence: this one adds a network whose architecture adapts to per-edge dissipation and a critical-drive transition out of equilibrium death.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds the circuit as a NumPy conductance vector g over the edges of a networkx graph. Each step pins the source and sink potentials, solves the reduced weighted Laplacian system with np.linalg.solve for the other potentials, computes per-edge dissipation g*(dV)**2, and updates g by an Euler step of a reward-minus-decay rule. Sweeping the source potential and plotting total dissipation at convergence shows a dead branch at zero and a dissipative one above a threshold.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps edges in a std::vector<Edge> of {from, to, conductance} and assembles an Eigen::SparseMatrix<double> Laplacian each step; Eigen::SimplicialLDLT solves for node potentials with source and sink pinned. A loop accumulates per-edge power, applies the adaptive update in place, and erases edges whose conductance falls below a tolerance, so the surviving edge count measures the circuit's complexity at that drive.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the circuit is an association list of ((from . to) . conductance) and the adaptive rule is a function passed to mapcar, so swapping reward rules is swapping a lambda. For one edge, a loop applies g <- g + dt*(k*P(g) - d*g) repeatedly; (remove-if #'dead-p edges) prunes extinct edges, and comparing (length edges) across drive values shows structure appearing only above the threshold.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-tool-reliance-bistability",
      description: "Both are self-reinforcing loops with a collapsed state: tool reliance couples a user's reliance and competence, while a living circuit couples each edge's strength to the dissipation it carries across a whole network.",
    },
    {
      type: "dependency",
      targetId: "math-effective-resistance-laplacian",
      description: "Per-edge dissipation in a circuit is computed from potentials and currents obtained by solving the graph Laplacian system, the same resistor-network calculation that defines effective resistance between two vertices.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-self-consistent-adaptive-equilibrium",
      description: "There a controller is updated from data produced by the dynamics it shapes; here edges are updated from dissipation produced by the architecture they form, so both rest states are self-consistent fixed points.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-mean-field-phase-transition-order",
      description: "Both locate a transition away from a trivial state as a control parameter grows: that concept studies bifurcations from the uniform state of interacting particles, this one the departure from equilibrium death at a critical drive.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
