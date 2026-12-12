/**
 * Soft Update Equilibrium Selection -- adaptive-systems concept (Q4-2026 arXiv picks scan, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2611.33228 (2026).
 *
 * @module departments/adaptive-systems/concepts/soft-update-equilibrium-selection
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 28 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const softUpdateEquilibriumSelection: RosettaConcept = {
  id: "adaptive-systems-soft-update-equilibrium-selection",
  name: "Soft Update Equilibrium Selection",
  domain: 'adaptive-systems',
  description:
    "Agents learning in a shared game hold acting values that decide their play and periodically learn new targets from batches of experience. In a simple game (this concept's illustration, not the paper's), jumping straight to each new best response can make joint play cycle, and moving acting values only part of the way leaves the fixed points unchanged, since a partial step rests where the full step does, but changes the paths, and so which equilibrium each start reaches. Soft Decentralized Expected SARSA (arXiv 2611.33228, 2026) keeps persistent exploration and updates acting Q-values gradually. Its authors prove convergence to ε-greedy Nash equilibria in weakly acyclic stochastic games for sufficiently large batch sizes, and show in the repeated Prisoner's Dilemma with memory that soft updating can reshape basins of attraction without changing the equilibrium set; in the deterministic limit, basin bounds are governed by the Q-value differences between actions in the target policies, and reducing the policy learning rate can favor either cooperative or competitive equilibria. Distinct from self-consistent adaptive equilibrium, which couples one learner to its own data, this concept makes the update step of several learners the lever that selects the equilibrium.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python keeps each agent's acting Q-values in a NumPy array and applies the soft step q_act += beta * (q_target - q_act) after every batch, beta = 1 being the hard switch. A short script sweeps a grid of starting value differences for a 2x2 stag hunt, iterates up to a round cap, labels each start (S,S), (H,H) or cycle, and draws the basin map with matplotlib imshow for beta = 1, 0.5 and 0.1.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores each agent's acting values in a std::array<double, 2> and the payoffs in a constexpr 2x2 table, and runs the simultaneous soft update over a grid of initial conditions, writing each equilibrium label into a std::vector<int>. The step is a pure function of the state, so the sweep parallelises with std::for_each and std::execution::par, and diffing the grids for two values of beta shows which starts changed basin.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the soft step is a closure built by (make-soft-update beta) that returns (+ q (* beta (- target q))), and a joint step maps it over both agents' values. A recursive (run-until-stable state n) returns the greedy action pair once it stops changing, and mapcar over a list of starting pairs builds an association list from starts to equilibria, so the outcomes for two values of beta can be compared with set-difference.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-self-consistent-adaptive-equilibrium",
      description: "Both study learners whose updates shape what they later learn from; self-consistent equilibrium couples one learner to its own data distribution, while soft updating lets the step size select among several learners' equilibria.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "Soft updating reads a learning rule as a dynamical system: the partial step toward a target is a first-order filter whose gain shapes the trajectory, and the trajectory decides the basin.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-tool-reliance-bistability",
      description: "Both are feedback loops with two stable outcomes reached according to the starting point; reliance bistability gets its basins from a reinforcing loop, while here the update rate redraws the basin boundary.",
    },
    {
      type: "analogy",
      targetId: "math-hamiltonian-large-deviations-quasipotential",
      description: "Both ask which of several stable states a process ends in: the quasipotential ranks equilibria by the cost of noise-driven escape, while soft updating reshapes the basins through the step size.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-berk-nash-misspecified-model-equilibrium",
      description: "Soft update equilibrium selection steers learners among ε-greedy Nash equilibria through their update step, leaving the equilibrium set unchanged; Berk-Nash misspecified model equilibrium steers learners through what they observe, a designer distorting observations to move a resting point that can differ from Nash.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "Soft update equilibrium selection shows the update step reshaping basins of attraction in the repeated Prisoner's Dilemma, while equilibrium guarantees versus learning dynamics calls for dynamically grounded metrics, as discrete-time learning in non-atomic congestion games can destabilize the unique equilibrium into chaos.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-hopfield-potential-game-equivalence",
      description: "Soft-update equilibrium selection reshapes basins of attraction through the update step, leaving the equilibrium set unchanged; Hopfield potential game equivalence makes that set the design object, since writing a symmetric Hopfield network's couplings designs its pure Nash equilibria, which are its memories.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
