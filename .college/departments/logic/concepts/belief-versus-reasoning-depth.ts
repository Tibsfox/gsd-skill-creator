/**
 * Belief Versus Reasoning Depth -- logic concept (arXiv 18-month scan 3 2025-2026, Arguments & Reasoning wing).
 *
 * Source: arXiv:2506.19737 (2025).
 *
 * @module departments/logic/concepts/belief-versus-reasoning-depth
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 84 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const beliefVersusReasoningDepth: RosettaConcept = {
  id: "logic-belief-versus-reasoning-depth",
  name: "Belief Versus Reasoning Depth",
  domain: 'logic',
  description:
    "In level-k models, a level-0 player is nonstrategic and a level-k player best responds to a level-(k-1) opponent; Cognitive Hierarchy instead lets a level-k player best respond to a mix of all lower levels. Epistemic game theory measures depth another way: strategies surviving k rounds of eliminating never-best responses are those a rational player can choose while holding (k-1)th-order mutual belief in rationality. One choice can come from deeper reasoning about one anchor or shallower reasoning from another belief. Liu and Ziegler (arXiv 2506.19737, 2025) argue that level summaries conflate a player's type, its beliefs about opponents' types, with the depth of higher-order reasoning about rationality. They lift static complete-information games into incomplete-information versions, representing bounded reasoning about types by transparent first-order belief restrictions and depth by bounds on belief in rationality, and analyze downward rationalizability, a robust baseline, and two refinements, L- and C-rationalizability, which provide epistemic foundations, with an important nuance, for classic level-k and Cognitive Hierarchy, respectively, clarifying what level-k behavior can and cannot reveal about reasoning. Distinct from dynamic epistemic logic, which models what agents know and how events update it, this concept separates first-order type beliefs from the bounded depth of belief in rationality.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python computes level-k guesses in the two-thirds beauty contest by iterating guess = (2/3) * guess from a level-0 mean of 50, and Cognitive Hierarchy guesses by weighting the lower levels with scipy.stats.poisson probabilities renormalised below k. For a finite matrix game, scipy.optimize.linprog tests whether a strategy is a best response to some belief, and repeating the test traces rounds of elimination.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores each player's payoff matrix as an Eigen::MatrixXd or nested std::vector<double> and runs iterated elimination in a while loop, deleting each round every surviving row of player 1 and column of player 2 strictly dominated by another surviving strategy of the same player, and recording the round it falls, a pure-strategy simplification of the never-best-response test. A second loop uses std::max_element on expected payoffs to trace level-k best responses.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison keeps the two dimensions apart in the types: a record holding the first-order belief, either a level-0 anchor of type Float or a list of (level, weight) pairs, and a Nat for the depth of belief in rationality. A pure recursive function computes a guess from both arguments, and a test> watch expression can confirm that two different (belief, depth) pairs produce the same guess.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Dynamic epistemic logic supplies possible-worlds models of higher-order knowledge and its updates; this concept applies higher-order belief to opponents' rationality in games and bounds its depth separately from first-order beliefs about types.",
    },
    {
      type: "cross-reference",
      targetId: "logic-graded-knowledge-of-strategies",
      description: "Graded knowledge of strategies specifies first-order, higher-order or common knowledge of what strategies others use; this concept grades instead the order of belief in rationality and keeps beliefs about opponents' types as a separate parameter.",
    },
    {
      type: "dependency",
      targetId: "log-decision-making",
      description: "Choosing the option with the best expected outcome under a belief is the best-response step every level from 1 upward performs; this concept stacks that step into orders of belief about whether opponents also choose that way.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-berk-nash-misspecified-model-equilibrium",
      description: "A Berk-Nash equilibrium has agents optimize against a restricted family of subjective models; a first-order belief restriction likewise fixes which opponent types a player entertains before any reasoning about rationality begins.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
