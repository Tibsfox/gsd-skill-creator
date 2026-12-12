/**
 * Dual Variable Consensus Constraint Coordination -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2605.30461 (2026).
 *
 * @module departments/adaptive-systems/concepts/dual-variable-consensus-constraint-coordination
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 40 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const dualVariableConsensusConstraintCoordination: RosettaConcept = {
  id: "adaptive-systems-dual-variable-consensus-constraint-coordination",
  name: "Dual Variable Consensus Constraint Coordination",
  domain: 'adaptive-systems',
  description:
    "Dual-variable consensus coordinates agents that share a resource limit but evolve independently. A coupled constraint is priced by a Lagrange multiplier: given the price, each agent's best response depends only on its own state, and the right price is the lowest at which the responses' total is feasible. With no coordinator, each agent averages its copy of the multiplier with its neighbours' copies; their disagreement, the consensus error, measures how far the group is from one price. In Amaya-Corredor, Calvo-Fullana and Jonsson (arXiv 2605.30461, 2026) each agent learns offline a single policy conditioned on its local state and the dual variable, and agents agree on that variable at execution by local communication alone. They prove that under mild connectivity assumptions the multipliers' consensus error is bounded, giving a bounded constraint violation decreasing with graph connectivity and the number of consensus rounds. The method scales linearly in training and execution; in smart grid experiments, agents without consensus satisfy capacity only by indefinitely postponing demand, while with consensus they also fulfil demand, scaling to thousands of agents where CTDE baselines are limited to dozens. Distinct from trust-weighted Bregman consensus, where agents agree on parameter estimates; here they agree on a price enforcing a coupled constraint.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds the multipliers in a NumPy vector lam, and one consensus round is lam = W @ lam for a symmetric doubly stochastic weight matrix W built from a networkx graph. Each agent's response x_i(lam_i) is a function of its own state and price, so a script computes x.sum() - capacity after k rounds and plots violation against k; np.linalg.eigvalsh(W), which needs that symmetry, lists the eigenvalues whose second-largest modulus sets the decay rate.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the graph in compressed adjacency arrays and each agent as a struct holding its state, its multiplier and a policy callable that takes both. A consensus round is one sparse pass that writes each weighted neighbour sum into a second std::vector, which is then swapped in, so the cost is linear in the number of edges. The program prints the spread of the multipliers and total resource use minus capacity per round.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp an agent is a closure over its state that maps a price to an action, so conditioning a policy on the dual variable is ordinary function application: (funcall agent price). A consensus round is a mapcar of a weighted average over an association list of neighbours, iterated with loop repeat k. Summing the actions with reduce and subtracting the capacity gives the violation as the agents' prices converge.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-trust-weighted-bregman-consensus",
      description: "The repeated weighted averaging that trust-weighted consensus reduces to in its squared-Euclidean case is the same iteration, here run among neighbours, but the quantity agreed on changes from a parameter estimate to a Lagrange multiplier, so the consensus error now measures constraint violation instead of estimation disagreement.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-transport-separation-cooperative-marl",
      description: "Both exploit independent agent dynamics to avoid learning joint behaviour; that concept splits a shared objective, while this one handles a shared resource constraint by pricing it with a multiplier the agents agree on.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-drift-plus-penalty-continual-learning",
      description: "A virtual queue that accumulates constraint deviations and weights a penalty plays the same role as the Lagrange multiplier here: a running price that turns a long-run constraint into a term in each local decision.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-social-gradient-incentive-flow",
      description: "Both steer independent or self-interested agents with an incentive signal instead of joint control: there a planner adjusts incentives centrally, here the price is computed by the agents themselves through neighbour consensus.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
