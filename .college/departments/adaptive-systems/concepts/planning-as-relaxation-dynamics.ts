/**
 * Planning as Relaxation Dynamics -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2609.13219 (2026).
 *
 * @module departments/adaptive-systems/concepts/planning-as-relaxation-dynamics
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 116 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const planningAsRelaxationDynamics: RosettaConcept = {
  id: "adaptive-systems-planning-as-relaxation-dynamics",
  name: "Planning as Relaxation Dynamics",
  domain: 'adaptive-systems',
  description:
    "A recurrent network can plan by settling: with weights encoding transition probabilities between represented states, walls as zero weights and the goal unit clamped, activity relaxes to a fixed field whose rise across neighbours gives the next step. The guarantee is linearly-solvable control: when a policy pays a state cost q plus the KL divergence of its transitions from passive dynamics P, the desirability z = exp(-value) obeys the linear equation z = exp(-q) P z off the goal and the optimal transition is P tilted by z, so a plan is a linear fixed point. The cited work (arXiv 2609.13219, 2026) proves that the goal-locked field of a hippocampal network, with connectivity written by behavioral-timescale synaptic plasticity (BTSP) during goal-free exploration, is the desirability field of a linearly-solvable Markov decision process, the exact optimum of Todorov's KL-regularized objective; a weak-cost limit returns the Green's function of the recurrent Laplacian, and simulations show near-shortest routes, an identity that survives the loss of 80% of place cells, and an anytime transient. Distinct from risk-sensitive control, which treats control as divergence minimization over trajectory measures, this concept computes the plan by settling and reads the next step from the log-gradient.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python writes the passive dynamics as a scipy.sparse transition matrix P over grid cells, leaving out entries that cross a wall. With the goal clamped, the interior desirability solves (I - diag(exp(-q)) P_II) z_I = diag(exp(-q)) P_IG z_G, which scipy.sparse.linalg.spsolve returns at once and Jacobi sweeps z = exp(-q) * (P @ z), goal reset each time, reach step by step; np.log(z) differences between neighbours give the next move.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the maze as an Eigen::SparseMatrix<double> of transition weights with wall entries left empty and the desirability as an Eigen::VectorXd. Each relaxation sweep sets z = expNegQ.cwiseProduct(P * z) and then resets the goal entry to its clamp. Logging the neighbour with the largest weight times z after every sweep shows when the next move stops changing, which can be well before z converges: the anytime property.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the map is an adjacency alist of cells, each paired with its (neighbour . weight) entries, with walls simply absent. (relax z) maps every cell to (* (exp (- q)) (sum of weight times z of neighbour)), holding the goal at its clamp, and repeats until changes fall below a tolerance; (next-step cell) returns the neighbour maximizing (* weight z), the mode of the optimal next-step distribution.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-risk-sensitive-control-renyi-divergence",
      description: "Both write control costs as divergences: risk-sensitive control minimizes divergence over trajectory measures, while the linearly-solvable case makes the exponentiated value satisfy a linear equation that a goal-clamped recurrent network solves by relaxing.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-variational-posterior-target-separation",
      description: "That concept places KL-regularized control in one variational hierarchy with filtering and smoothing; planning by relaxation takes the KL-regularized first-exit problem and computes its desirability as the settled activity of a recurrent network.",
    },
    {
      type: "analogy",
      targetId: "math-effective-resistance-laplacian",
      description: "The same graph linear algebra: effective resistance is read from an inverse of the graph Laplacian, and the weak-cost limit of the goal-locked field returns the Green's function of the recurrent Laplacian, another inverse of a Laplacian operator.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-recurrent-lyapunov-functions",
      description: "A Lyapunov function certifies that a dynamical system settles; planning by relaxation relies on that settling, since the plan is the fixed point the clamped network reaches and the transient already carries a usable action.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
