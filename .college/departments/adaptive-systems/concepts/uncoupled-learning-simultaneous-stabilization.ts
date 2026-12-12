/**
 * Uncoupled Learning Simultaneous Stabilization -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2506.10874 (2025).
 *
 * @module departments/adaptive-systems/concepts/uncoupled-learning-simultaneous-stabilization
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 67 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const uncoupledLearningSimultaneousStabilization: RosettaConcept = {
  id: "adaptive-systems-uncoupled-learning-simultaneous-stabilization",
  name: "Uncoupled Learning Simultaneous Stabilization",
  domain: 'adaptive-systems',
  description:
    "An uncoupled learner in a repeated game updates its mixed strategy from its own payoffs alone, without the other players' utilities; a higher-order learner may also carry auxiliary internal states, like those of a dynamic controller. Asking them to converge to a mixed Nash equilibrium is then decentralized feedback stabilization: the game is the plant, each player's rule is a local controller that reads only its own payoff channel, and learning means the equilibrium is a locally stable rest point of the closed loop. Toonsi and Shamma (arXiv 2506.10874, 2025) establish this link and use it both ways. For any finite game with an isolated completely mixed-strategy NE, there exist higher-order uncoupled learning dynamics that lead (locally) to that NE, yet through simultaneous stabilization they construct two games such that any higher-order dynamics that learn the completely mixed-strategy NE of one can never learn that of the other. They also relate the Asymptotic Best Response property to an internal stability condition. Distinct from the guarantees-versus-learning-dynamics concept, which warns that an equilibrium guarantee need not describe where learners go, this gives per-game existence of stabilizing learners and rules out any universal rule.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, write matching-pennies replicator dynamics as a function for scipy.integrate.solve_ivp and evaluate its Jacobian at (0.5, 0.5); numpy.linalg.eigvals returns +i and -i, a center. Give one player an auxiliary filter state that estimates the rate of change of its own payoff signal and the eigenvalues move into the left half-plane. With the python-control package, close one controller around two plants and test both pole sets.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, make each player a class holding its strategy and private auxiliary states, with an update method that receives only that player's own payoffs, so the type signature enforces uncoupledness. An RK4 loop advances all players together, and Eigen::EigenSolver on the linearized closed loop reports whether the mixed equilibrium is locally stable. Looping one controller over a std::vector of plants tests simultaneous stabilization.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, each learner is a closure built with let over lambda: its auxiliary state lives in the let and the lambda accepts only the learner's own payoff, so no learner can read another's utilities. The game loop funcalls every closure each tick. To test simultaneous stabilization, mapcar one controller over a list of plants, form each closed-loop characteristic polynomial, and ask with every whether all are stable.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "Builds on the warning that an equilibrium guarantee does not say an update rule goes there; this concept answers with decentralized control, showing suitable higher-order uncoupled dynamics exist, locally, for each finite game with an isolated completely mixed equilibrium, but none works for all games.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "Optimization algorithms as feedback systems reads an optimizer's update as a linear system driven by gradients; this concept makes the same move for game learners, reading each player's rule as a controller driven by its own payoffs.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-decentralized-marl-stationarity-limit",
      description: "Both limit what agents acting on local information can achieve: decentralized MARL restricts each policy to k-hop information under one shared objective, while uncoupled learners see only their own payoffs and meet the simultaneous-stabilization obstruction.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-uniform-stability-collective-rationality",
      description: "Both ask when a mixed Nash equilibrium is stable under learning dynamics; uniform stability links such stability to weak Pareto optimality, while this concept asks whether any uncoupled dynamics can stabilize the equilibrium at all.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
