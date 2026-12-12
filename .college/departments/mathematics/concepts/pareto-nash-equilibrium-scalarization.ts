/**
 * Pareto-Nash Equilibrium Scalarization -- mathematics concept (arXiv 18-month scan 2025-2026, Algebra wing).
 *
 * Source: arXiv:2509.23026 (2025).
 *
 * @module departments/mathematics/concepts/pareto-nash-equilibrium-scalarization
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 83 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const paretoNashEquilibriumScalarization: RosettaConcept = {
  id: "math-pareto-nash-equilibrium-scalarization",
  name: "Pareto-Nash Equilibrium Scalarization",
  domain: 'mathematics',
  description:
    "A multi-objective game pays each player a vector, so outcomes are only partially ordered: one outcome dominates another when it is at least as good in every objective and strictly better in one. A Pareto-Nash equilibrium (PNE) is a strategy profile at which no player has a unilateral deviation that dominates its current outcome. Linear scalarization turns the vector game into an ordinary one by paying each player a weighted sum of its objectives. For the Multi-Objective Markov Game, a Markov game in which each agent receives a vector of rewards, the cited paper (arXiv 2509.23026, 2025) shows that PNEs always exist and coincide with the Nash equilibria of the linearly scalarized games with strictly positive weights, so standard single-objective Markov-game solvers suffice to compute them. It also defines the Weak Pareto-Nash Equilibrium, which excludes only unilateral deviations that strictly improve all objectives at once; its gap is zero exactly at such equilibria and never exceeds the Nash gap of any linearly scalarized game. Distinct from monotone allocation with critical payments, which characterises truthful mechanisms for single-valued agents: this adds an equilibrium concept for vector payoffs and its reduction to weighted scalar games.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy a two-player vector game is an array U of shape (players, rows, cols, objectives). A dominance test is np.all(a >= b) and np.any(a > b); looping over profiles and unilateral deviations lists the pure Pareto-Nash equilibria. Scalarizing is one contraction, np.einsum('prco,po->prc', U, W), after which an ordinary best-response check, or nashpy's support enumeration, finds the Nash equilibria of the weighted game for comparison.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores each payoff as std::array<double, K> and writes dominance as a small predicate using std::equal with std::greater_equal plus one strict comparison. Profiles are indices into a flat std::vector, and two nested loops test every unilateral deviation. A scalarize function takes std::inner_product of each payoff with a weight array, reducing the game to the double-valued tables an existing Nash solver already accepts.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a payoff is a list and dominance is (and (every #'>= a b) (some #'> a b)). A profile is a Pareto-Nash equilibrium when (notany #'dominates-current-p deviations) holds for every player. Scalarization is a higher-order function: (scalarize game weights) maps (reduce #'+ (mapcar #'* w payoff)) over the table and returns a scalar game, so any single-objective solver composes with it unchanged.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-monotone-allocation-critical-payment",
      description: "Monotone allocation with critical payments characterises truthful mechanisms when each agent has one scalar private value; Pareto-Nash equilibrium is a different game-theoretic notion, an equilibrium for agents whose payoffs are vectors.",
    },
    {
      type: "cross-reference",
      targetId: "math-proximal-regret-correlated-equilibria",
      description: "Proximal regret links a no-regret learning guarantee to an equilibrium notion in convex games with scalar payoffs; scalarization is what makes such single-objective equilibrium machinery applicable to vector-payoff games.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-soft-update-equilibrium-selection",
      description: "Soft-update equilibrium selection studies which of several Nash equilibria learning agents reach; in a multi-objective game the choice of scalarization weights is a further selection among Pareto-Nash equilibria.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "That concept warns that static solution concepts describe where learning could rest and not how it moves; Pareto-Nash equilibrium is one more static concept, reached in practice through a scalarized learner.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
