/**
 * Learning Cycle Spectral Stability -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2602.11315 (2026).
 *
 * @module departments/adaptive-systems/concepts/learning-cycle-spectral-stability
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 69 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const learningCycleSpectralStability: RosettaConcept = {
  id: "adaptive-systems-learning-cycle-spectral-stability",
  name: "Learning Cycle Spectral Stability",
  domain: 'adaptive-systems',
  description:
    "Learning dynamics in a game, such as fictitious play, best-response dynamics or the replicator dynamic, move each player toward strategies that currently pay more, and in general N-player games they need not converge; the simplest alternative is cyclical behaviour, in which play keeps revisiting a periodic sequence of strategy profiles. Whether play started near such a cycle keeps following it is a stability question about the dynamics, not about any equilibrium. Biggar and Papadimitriou give a complete and computational answer for the two best-studied dynamics (arXiv 2602.11315, 2026): a periodic sequence of profiles is stable under fictitious play/best-response dynamics if and only if it is stable under the replicator dynamic, and a polynomial-time spectral stability test decides it. Their structural sufficient condition: every cycle that is a sink equilibrium of the game's preference graph is stable and is an attractor of the replicator dynamic, generalizing theorems of Shapley (1964) and Jordan (1993). Distinct from equilibrium guarantees versus learning dynamics, which warns that learners may cycle or be chaotic so equilibrium bounds can mislead, this concept decides which cycles are stable, with one verdict shared by both dynamics.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, networkx builds the preference graph: itertools.product lists the pure profiles and an arc joins two profiles differing in one player's action when that player strictly gains. nx.condensation with out_degree() == 0 lists the sink components, the sink equilibria; a sink of size one is a pure Nash equilibrium. numpy.linalg.eigvals on a product of segment matrices shows the textbook loop check.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, profiles are mixed-radix integers indexing a std::vector of payoff tuples, and the preference graph is an adjacency list built by changing one player's action at a time. Tarjan's algorithm finds the strongly connected components; a component with no arc leaving it is a sink equilibrium. For the textbook loop check, Eigen multiplies the segment matrices around a loop and Eigen::EigenSolver gives eigenvalues to compare with 1.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a profile is a list such as (h t h), and (deviations profile player) returns the profiles reached by changing that player's entry. The preference graph is an association list from each profile to its improving deviations; a recursive reachability walk marks a set as a sink equilibrium when it is strongly connected and reaches nothing outside it. A reduce of matrix products gives the textbook loop map.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "Equilibrium guarantees versus learning dynamics establishes that learners may cycle instead of converging; this concept builds on that warning by deciding which periodic cycles of strategy profiles are stable under fictitious play and the replicator dynamic.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-chain-recurrence-complete-lyapunov-functions",
      description: "Chain recurrence names the sets where dynamics fail to be gradient-like, made of points that return to themselves under arbitrarily small jumps; a cycle of strategy profiles is one such recurrent set, and this concept decides in polynomial time whether a given cycle is stable.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-oscillatory-evolutionarily-stable-state",
      description: "Both extend stability from fixed points to cycles in game dynamics: an oscillatory evolutionarily stable state resists invasion by rare mutants along a periodic population path, while this concept tests whether a cycle of profiles is stable.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-hopfield-potential-game-equivalence",
      description: "In a potential game such as a symmetric Hopfield network every improving deviation raises the potential, so the preference graph has no cycles and every sink equilibrium is a single pure Nash equilibrium, never a cycle.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
