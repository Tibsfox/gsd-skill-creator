/**
 * Learning Repair Phase Separation -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2611.22070 (2026).
 *
 * @module departments/adaptive-systems/concepts/learning-repair-phase-separation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 111 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const learningRepairPhaseSeparation: RosettaConcept = {
  id: "adaptive-systems-learning-repair-phase-separation",
  name: "Learning Repair Phase Separation",
  domain: 'adaptive-systems',
  description:
    "A physical learner that adapts through local changes to its own parts, such as a spring network that stiffens or softens individual bonds to perform tasks, can lose its ability to keep learning: as successive tasks make individual units more specialized, the capacity to acquire new tasks shrinks. Repair can come from inside, since random internal perturbations let each unit estimate how dominant it is and adjust itself. The failure mode is interference: forces applied during active learning bias those local self-measurements and interfere with restoration. Elmeligy, Pashine and Schwarz train a disordered spring network on a sequence of mechanical allosteric tasks (arXiv 2611.22070, 2026). They identify an exact algebraic relationship between the polarization of bond dominance and the network's remaining learning capacity, and show that separating learning and repair into wake-like and sleep-like phases removes this interference and improves continual-learning performance, suggesting that the need for offline restorative phases can emerge from the mechanics of physical learning, even in systems without biological components. Distinct from dreaming as a data-computation trade-off, which uses an offline phase to damp interference among stored patterns, this concept uses one to restore lost learning capacity, and explains why that repair belongs in a phase apart from learning.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a spring network is a numpy array of bond stiffnesses plus an edge list, and scipy.sparse.linalg.spsolve on the assembled stiffness matrix gives the response to a source strain. A short script trains a target response by local stiffness updates, scores each bond's dominance by a toy measure, its share of elastic energy under small random forces, and compares repair run during training with repair run in a separate phase.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the bonds are a std::vector of structs (node pair, stiffness, rest length) assembled into an Eigen::SparseMatrix<double>, and Eigen::SimplicialLDLT solves for node displacements. A wake loop applies the local learning rule with the target clamped; a separate sleep loop injects forces drawn from std::normal_distribution, accumulates each bond's energy share and rescales bonds whose share is too large.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp each bond is a property list such as (:nodes (3 7) :k 1.0) and each phase is a function from network to network, so a training schedule is plain data like (wake wake sleep wake). A (defun sleep-phase (net) ...) maps over bonds, estimates dominance from responses to random kicks and returns a rebalanced network; folding the schedule with reduce lets two orderings of learning and repair be run and compared.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dreaming-data-computation-tradeoff",
      description: "Dreaming runs an offline phase that damps interference modes among stored patterns, whereas learning-repair separation runs one to restore lost learning capacity, because learning forces bias the local dominance measurements that repair relies on.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-drift-stability-plasticity-signature",
      description: "The drift signature reads which mechanism protects old behaviour from how internal representations change, while learning-repair separation tracks the other side of the trade-off, the loss of capacity to learn new tasks as units specialize.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-local-homeostatic-criticality-regulation",
      description: "Both restore a global property with purely local rules: there each synapse adjusts from its postsynaptic neuron's activity to steer the network toward criticality, and here each bond adjusts its stiffness from its own estimated dominance.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-living-circuits-adaptive-dissipation",
      description: "A living circuit strengthens or weakens each edge according to the energy at that edge; a spring-network learner likewise changes each bond from a locally available mechanical quantity, which during repair is its own estimated dominance.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
