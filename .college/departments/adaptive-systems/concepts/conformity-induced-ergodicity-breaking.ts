/**
 * Conformity-Induced Ergodicity Breaking -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2507.06661 (2025).
 *
 * @module departments/adaptive-systems/concepts/conformity-induced-ergodicity-breaking
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 48 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const conformityInducedErgodicityBreaking: RosettaConcept = {
  id: "adaptive-systems-conformity-induced-ergodicity-breaking",
  name: "Conformity-Induced Ergodicity Breaking",
  domain: 'adaptive-systems',
  description:
    "Let each agent in a population hold one of two opinions and update by balancing imitation of peers against a noisy external signal. The peer term is positive feedback on the group's average opinion, and its strength, the social sensitivity, has a critical value: below it the average follows the signal whatever its history, which is the ergodic case; above it the group locks into a persistent consensus that survives a reversal of the signal, so its long-run behaviour depends on where it started. De Domenico, Caccioli and Livan (arXiv 2507.06661, 2025) present a stochastic imitation-based model in memory-less and memory-based forms and identify this threshold, separating an ergodic phase where agents collectively track the external signal from a non-ergodic phase with persistent consensus and reduced adaptability to external changes. Its analytical results and simulations reveal that memory in decision-making smooths the transition and lowers the critical threshold, and the transition is robust across network structures. Distinct from tool-reliance bistability, which finds two coexisting states in a single user-tool feedback loop; this concept adds a population-level conformity threshold beyond which a group stops tracking an external signal.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the population is a numpy array of +1 and -1 opinions. Each step one agent is redrawn with probability 1/(1+np.exp(-2*(s*m+h))) of holding +1, where m is the array mean, s the social sensitivity and h a signal whose sign flips on a schedule. A sweep over s records the fraction of time np.sign(m) equals np.sign(h); plotting it shows tracking near 1 at low s and a drop to one half once the group locks in.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the opinions sit in a std::vector<int8_t> with a running sum, so the mean costs nothing to maintain. A std::mt19937 with std::bernoulli_distribution redraws one agent per step from the peer term plus the signal. The program runs two replicas from all +1 and all -1 under the same signal schedule and prints the gap between their time-averaged means: near zero in the ergodic phase, large and persistent when history decides.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the mean-field rule is a closure: (make-rule s h) returns (lambda (m) (tanh (+ (* s m) h))). A fixed-point function iterates it with loop until successive values agree, and (tracks-p s h) compares the limits reached from 0.9 and -0.9 after the sign of h is reversed. mapcar over a list of s values returns T while the two limits coincide and NIL once they differ, marking the threshold for that signal strength.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "adaptive-systems-tool-reliance-bistability",
      description: "Tool-reliance bistability arises when a self-reinforcing loop between a user's reliance and competence creates coexisting states; here peer imitation is the self-reinforcing loop, and it locks a whole population away from an external signal.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-cross-inhibition-collective-decision",
      description: "Both study how the rule by which opinions change shapes a decentralized group decision: cross-inhibition concerns robustness to error-prone agents, while conformity strength decides whether the group can still follow outside information.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-mean-field-phase-transition-order",
      description: "The conformity threshold is a bifurcation in a population-level description of interacting units, comparable to the bifurcations from the uniform state that the mean-field phase transition concept studies for interacting-particle systems.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-trust-weighted-bregman-consensus",
      description: "Trust-weighted consensus treats agents pulling their separate estimates toward one another as the mechanism of agreement, whereas this concept shows that agreement reached through strong mutual influence can freeze responsiveness to an external signal.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-annealed-quenched-heterogeneity-equivalence",
      description: "Conformity-induced ergodicity breaking locates the social sensitivity beyond which two-opinion agents stop tracking an external signal; annealed quenched heterogeneity equivalence gives agents differing preferences between two update mechanisms and names a constraint under which their dynamics reduce to one dimension without oscillations.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-hierarchy-depth-stability-responsiveness",
      description: "In conformity-induced ergodicity breaking, social sensitivity above its critical value brings persistent consensus with reduced adaptability to external changes; hierarchy depth stability responsiveness shows a parallel trade, since hierarchy layers that avoid a crowd-feedback instability exponentially suppress signals travelling upward.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-local-rule-many-body-memory",
      description: "Conformity-induced ergodicity breaking finds that above a critical social sensitivity a population's long-run behaviour is decided by where it started; a local rule many-body memory keeps information about its initial state for thermodynamically long times by erasing islands of wrong cells.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-verdict-only-messaging-echo-chambers",
      description: "Both describe lock-in that stops a group tracking outside changes: conformity-induced ergodicity breaking finds memory in decision-making lowering the critical threshold, while verdict-only messaging echo chambers finds lock-in in models of neural circuits, insect colonies and animal groups.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
