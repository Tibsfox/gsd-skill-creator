/**
 * Proximal Regret Correlated Equilibria -- mathematics concept (arXiv 18-month scan 2025-2026, Calculus wing).
 *
 * Source: arXiv:2511.01852 (2025).
 *
 * @module departments/mathematics/concepts/proximal-regret-correlated-equilibria
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 79 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const proximalRegretCorrelatedEquilibria: RosettaConcept = {
  id: "math-proximal-regret-correlated-equilibria",
  name: "Proximal Regret Correlated Equilibria",
  domain: 'mathematics',
  description:
    "Regret measures how much better a learner could have done in hindsight against a class of deviations. External regret compares cumulative loss with the best single fixed action; swap regret compares it with the best rule that replaces each action played by another. The class of deviations fixes the equilibrium reached: in a finite game, when every player has vanishing external regret the empirical distribution of play approaches the coarse correlated equilibria, and vanishing swap regret gives correlated equilibria. Proximal regret is based on proximal operators, the maps that send a point to the minimiser of a function plus a squared-distance penalty. The paper (arXiv 2511.01852, 2025) introduces it as lying strictly between external and swap regret and shows that no-proximal-regret play in a general convex game converges to proximal correlated equilibria, a refinement of coarse correlated equilibria. Its main result is that classic Online Gradient Descent, without modification, achieves an optimal O(sqrt(T)) bound on proximal regret; the analysis extends to Mirror Descent and Optimistic Gradient Descent. Distinct from the resolvent and Moreau duality concept, which teaches the proximal map as a building block of splitting algorithms: this adds a regret notion and its equilibrium refinement.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy a regret notion is a function of a loss matrix and a play sequence: external regret is losses[range(T), plays].sum() minus losses.sum(axis=0).min(), and swap regret maximises over maps of actions with one argmin per action played. A short script runs projected gradient descent x = np.clip(x - eta * g, -1, 1) on linear losses and prints the regret after each round beside the sqrt(T) curve.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the loss table in a std::vector<double> of size T times the number of actions and accumulates per-action totals in one pass, so external regret costs one std::min_element call and swap regret one per action played. The proximal step is a small functor, for example soft-thresholding with std::copysign and std::max, passed as a template parameter to the online-descent loop so the same loop serves any regulariser.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a deviation is a first-class function from actions to actions, so one higher-order (regret plays losses deviations) covers every notion: pass the constant functions for external regret and all action maps for swap regret, and take the maximum gain. A class of deviations between those two is a list of closures, and (empirical-distribution plays) returns the association list that the equilibrium conditions are tested on.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-resolvent-moreau-algorithm-duality",
      description: "The proximal map taught there as the resolvent of a subdifferential is the operator on which proximal regret is based, here used to define a regret notion instead of a splitting step.",
    },
    {
      type: "dependency",
      targetId: "math-bregman-projection",
      description: "The paper extends its gradient descent analysis to Mirror Descent in the Bregman setting, where the Bregman divergence of a convex potential replaces the squared Euclidean distance in each update.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "Proximal correlated equilibria are a static solution concept reached through a regret bound, the kind of guarantee that concept says describes where learning could rest and not what the dynamics do.",
    },
    {
      type: "analogy",
      targetId: "math-pareto-nash-equilibrium-scalarization",
      description: "Both define a game-theoretic equilibrium by fixing which unilateral deviations count: proximal deviations here, improvements in one objective without sacrificing another in the Pareto-Nash setting.",
    },
    {
      type: "cross-reference",
      targetId: "math-disc-game-latent-embedding",
      description: "Proximal regret shows no-proximal-regret play in a convex game converging to proximal correlated equilibria; the disc game latent embedding gives coordinates where replicator dynamics of a symmetric zero-sum game reduce to Hamiltonian oscillators exhibiting Poincaré recurrence.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
