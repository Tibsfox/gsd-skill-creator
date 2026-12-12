/**
 * Uniform Stability Collective Rationality -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2510.14907 (2025).
 *
 * @module departments/adaptive-systems/concepts/uniform-stability-collective-rationality
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 68 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const uniformStabilityCollectiveRationality: RosettaConcept = {
  id: "adaptive-systems-uniform-stability-collective-rationality",
  name: "Uniform Stability Collective Rationality",
  domain: 'adaptive-systems',
  description:
    "When every player in a repeated game follows an individually utility-seeking rule such as smoothed best response, an equilibrium may or may not be a stable rest point of the joint dynamics, and stability by itself promises nothing about welfare: in the prisoner's dilemma such learners settle at or near the strict equilibrium of mutual defection although both players would gain by cooperating. So and Ma (arXiv 2510.14907, 2025) study uniform stability, a non-asymptotic notion concerned with equilibria of individually utility-seeking dynamics, and find it closely tied to collective rationality: up to strategic equivalence, if a mixed equilibrium is uniformly stable, then it is weakly Pareto optimal, so there is no way for all players to improve by jointly deviating, which rules out the behaviours of the prisoner's dilemma and the tragedy of the commons. They also show that uniform stability determines the last-iterate convergence behavior for the family of incremental smoothed best-response dynamics. Distinct from the guarantees-versus-learning-dynamics concept, which shows that static equilibrium and regret guarantees can fail to describe learning trajectories, this builds a positive bridge the other way, from stability under individual learning to a welfare property of the mixed equilibrium.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, store each player's payoffs in a NumPy matrix and compute the logit response as scipy.special.softmax(beta * A @ y). Iterating the incremental update x += eta * (softmax(beta * A @ y) - x) exposes the last iterate, and a finite-difference Jacobian passed to numpy.linalg.eigvals gives local stability. A grid over mixed profiles tests weak Pareto optimality: no profile may give every player strictly more.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, keep the payoff matrices in Eigen::Matrix2d, write the logit response as a small function of beta and the opponent's mix, and run the incremental smoothed best-response loop at a fixed step size, printing the final iterate. Eigen::EigenSolver on the Jacobian at the rest point gives the local eigenvalues, and nested loops over a grid of mixed profiles flag any profile where both players earn strictly more than at equilibrium.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, a game is a list of payoff functions and a profile a list of mixing probabilities. (logit-response beta payoff opponent) returns a mix, and a loop with an eta step runs the incremental dynamics to a last iterate. Weak Pareto optimality is checked with some over candidate profiles, and a payoff change that keeps best responses is a higher-order function adding a term that depends only on the opponent's action.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "That concept shows static equilibrium and regret guarantees can fail to describe learning trajectories; this one runs a positive bridge the other way, from stability of a mixed equilibrium under individual learning to weak Pareto optimality.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-soft-update-equilibrium-selection",
      description: "Soft-update equilibrium selection explains which equilibrium learners reach through their update rule; uniform stability adds a welfare reading, since a uniformly stable mixed equilibrium is weakly Pareto optimal up to strategic equivalence.",
    },
    {
      type: "cross-reference",
      targetId: "math-pareto-nash-equilibrium-scalarization",
      description: "Both rest on Pareto dominance: the scalarization concept orders a player's vector payoffs in a multi-objective game, while weak Pareto optimality here compares outcomes across players and rules out a joint deviation that improves everyone.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-uncoupled-learning-simultaneous-stabilization",
      description: "Both study when learning dynamics stabilize a mixed Nash equilibrium: uncoupled stabilization asks whether any higher-order dynamics can and finds no universal rule, while uniform stability says what the stable equilibria guarantee about welfare.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
