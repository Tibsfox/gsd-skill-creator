/**
 * Berk-Nash Misspecified Model Equilibrium -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2603.17157 (2026).
 *
 * @module departments/adaptive-systems/concepts/berk-nash-misspecified-model-equilibrium
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 33 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const berkNashMisspecifiedModelEquilibrium: RosettaConcept = {
  id: "adaptive-systems-berk-nash-misspecified-model-equilibrium",
  name: "Berk-Nash Misspecified Model Equilibrium",
  domain: 'adaptive-systems',
  description:
    "A Berk-Nash equilibrium is where learners with a wrong model of their world come to rest. Each agent holds a restricted family of subjective models, acts optimally for its belief, and refits the belief to signals its own actions help generate; at rest every agent's belief is concentrated on the members of its family closest in Kullback-Leibler divergence to the true signal distribution under the play, and play is optimal for those beliefs. Because the best-fitting wrong model depends on the actions taken, this fixed point can differ from Nash. Quanyan Zhu and Zhengye Han (arXiv 2603.17157, 2026) characterize it in linear-quadratic network games where agents read noisy aggregate signals through constant or mean-field conjectures, give conditions under which it diverges from Nash, quantify the divergence with a Value of Misspecification metric, and introduce cognitive arbitrage: a designer shapes conjectures via minimal observation distortions, posed as a Stackelberg optimization with closed-form solutions and a two-time-scale learning algorithm proven to converge to the optimal Berk-Nash equilibrium. Distinct from soft-update equilibrium selection, which chooses among equilibria of a correctly specified game: this adds the misspecified learners' equilibrium, its gap from Nash, and steering through observations, not incentives.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python finds the equilibrium as a fixed point of fit-then-act. With numpy, draw signals y = 1 + d*a_other - g*a_own + noise, fit the agent's constant model by y.mean() (the Kullback-Leibler minimizer for Gaussian noise), set the action to that estimate and repeat. Comparing the limit with the Nash action from np.linalg.solve on the true first-order conditions gives the gap that misspecification creates.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ writes the network version as two linear solves. With Eigen, the Nash profile solves (I*(1+2*g) - d*G)*a = 1 for adjacency matrix G, while the Berk-Nash profile under constant conjectures solves (I*(1+g) - d*G)*a = 1; Eigen::PartialPivLU handles both. The program prints (a_bne - a_nash).norm() and repeats with an added observation offset to show how a designer moves the second solution.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp an agent is a pair of closures, (fit signals) returning a belief and (act belief) returning an action, so a misspecified agent differs from a correct one only in the fit closure it carries. (fixed-point (lambda (a) (act (fit (observe a)))) 0.0) iterates to the equilibrium; swapping in a designer's (distort signals) wrapper around observe steers the result without touching act or the payoff.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-soft-update-equilibrium-selection",
      description: "Soft-update equilibrium selection asks which equilibrium of a correctly specified game the update rate reaches; Berk-Nash changes the set of resting points itself, because agents best-respond to the best-fitting member of a wrong model family.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-self-consistent-adaptive-equilibrium",
      description: "Both are fixed points of a loop in which data depend on the behaviour being learned: there a controller and its state distribution evolve as one system, here beliefs and the signals that play generates must agree.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-inference-under-performativity",
      description: "Under performativity the data distribution depends on the deployed model; a Berk-Nash belief is fitted to signals whose distribution depends on the agents' own actions, so the fitted model and the data move together.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-social-gradient-incentive-flow",
      description: "Social-gradient incentive flow has a planner steer self-interested agents by updating incentives; cognitive arbitrage steers the same kind of agents by distorting what they observe, acting on representations and leaving incentives alone.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-capacity-bound-misspecified-model-persistence",
      description: "Learners refitting wrong models to signals their actions help generate come to rest at a Berk-Nash equilibrium, which distorted observations can steer; capacity-bound misspecified model persistence shows a complexity cap sustaining misspecified model classes by suppressing choices that would reveal their errors.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
