/**
 * Social Gradient Incentive Flow -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2604.11346 (2026).
 *
 * @module departments/adaptive-systems/concepts/social-gradient-incentive-flow
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 58 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const socialGradientIncentiveFlow: RosettaConcept = {
  id: "adaptive-systems-social-gradient-incentive-flow",
  name: "Social Gradient Incentive Flow",
  domain: 'adaptive-systems',
  description:
    "A planner sets incentives p for self-interested agents whose strategies settle at a Nash equilibrium x*(p), and wants that equilibrium to minimise a social cost S(x) of the joint action. The usual route differentiates the planner's objective S(x*(p)) through the equilibrium, which needs the sensitivity of x* to p and therefore the agents' private cost functions. The social-gradient flow drops that term: move the incentive against the gradient of S at the observed joint action, slowly enough that the agents' own learning keeps their strategies near equilibrium. The paper (arXiv 2604.11346, 2026) proves that the social cost gradient is a descent direction for the planner's objective, irrespective of the agent cost landscape; that the flow converges to the unique socially optimal incentive when equilibrium responses are observable; and that, when they are not, the flow emerges as the slow-timescale limit of a two-timescale interaction whose joint strategy-incentive dynamics converge to the social optimum for any agent learning rule that asymptotically tracks the equilibrium. Distinct from extremum seeking control, which optimises a measured performance map of one plant by dither-based slope estimation: here the plant is a game of learners, the social-cost gradient replaces the unavailable hypergradient, and timescale separation carries the convergence.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the agents are a function best_response(p) the planner may call but not differentiate. With numpy, a loop p -= eta * grad_S(best_response(p)) is the whole incentive law; a second loop that also updates x by a few gradient-play steps per incentive step gives the two-timescale version. Plot S against iteration for several hidden agent cost matrices and check it falls in every run, with eta small enough, without the planner code changing.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ with Eigen the hidden game is a struct holding a matrix M and vector a, exposing only VectorXd respond(const VectorXd& p), which solves M x = a + p with a PartialPivLU. The planner owns p and a callable grad_S and never sees M. A short program steps p -= eta * grad_S(respond(p)) and asserts that S decreases each step, then repeats with a different M to show the planner code needs no knowledge of M, only a step eta small enough for the agents' sensitivity.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the planner is a higher-order function: (social-gradient-step p respond grad-s eta) returns (mapcar (lambda (p-i g-i) (- p-i (* eta g-i))) p (funcall grad-s (funcall respond p))). Because respond is passed in as an opaque closure over the agents' private costs, the code makes the information asymmetry literal. Iterating the step with (loop repeat n) and collecting S values shows the descent for any closure supplied, given a small enough eta.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-extremum-seeking-control",
      description: "Extremum seeking climbs a measured performance map of one plant by estimating its slope with a dither, whereas the social-gradient flow needs no slope estimate of the equilibrium map because the social-cost gradient already descends.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-self-consistent-adaptive-equilibrium",
      description: "Both study an updater whose data come from dynamics it shapes; there state distribution and parameters evolve as one coupled system, here incentives and agent strategies do, with the incentive deliberately made the slow variable.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-two-time-scale-population-selection",
      description: "Both obtain a clean reduced dynamics from strong timescale separation: fast noisy learning averaged out under slow selection there, fast strategy adjustment replaced by its equilibrium under a slow incentive update here.",
    },
    {
      type: "cross-reference",
      targetId: "math-monotone-allocation-critical-payment",
      description: "Both are incentive design under private information, but there a monotone allocation rule with critical payments makes truthful reporting a dominant strategy for each agent's report, while the social-gradient flow adjusts incentives continuously from observed joint actions without eliciting any report.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
