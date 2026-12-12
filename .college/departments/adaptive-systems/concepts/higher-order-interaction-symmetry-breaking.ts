/**
 * Higher-Order Interaction Symmetry Breaking -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2510.00853 (2025).
 *
 * @module departments/adaptive-systems/concepts/higher-order-interaction-symmetry-breaking
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 49 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const higherOrderInteractionSymmetryBreaking: RosettaConcept = {
  id: "adaptive-systems-higher-order-interaction-symmetry-breaking",
  name: "Higher-Order Interaction Symmetry Breaking",
  domain: 'adaptive-systems',
  description:
    "A population choosing among several equally good options is a symmetric dynamical system: uncommitted agents discover options on their own, and committed agents recruit others. When recruitment acts pairwise, an option's growth is proportional to its current support, so with independent discovery the evenly split state is stable, small leads are not amplified, and the group stays deadlocked. When recruitment needs a group of like-minded agents, growth is faster than proportional, so once independent discovery is weak enough relative to group recruitment a small lead feeds itself, the even split loses stability, and the population commits to one option. The paper (arXiv 2510.00853, 2025) introduces a decision model inspired by social insects, with multiple mutually exclusive options and separate pairwise and higher-order social influences, and shows by simulations and analytical mean-field solutions that pairwise communication alone can cause decision deadlock, but adding group interactions allows the system to overcome stalemates and reach consensus. Distinct from cross-inhibition collective decision, which locates deadlock in the rule by which an agent's opinion changes; this adds the order of the interaction, pairs versus groups, as the symmetry-breaking mechanism.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python integrates the mean-field equations with scipy.integrate.solve_ivp: the state is a NumPy array of committed fractions x_i, the uncommitted share is 1 - x.sum(), and the rate is (a + b*x + c*x**2)*u - r*x. A short program starts from a nearly even split, runs once with c = 0 and once with b = 0, and prints x.max() - x.min(): close to zero for the pairwise run, large for the group run.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ runs the agent-level version: a std::vector<int> holds each agent's option (or -1 for uncommitted) and std::mt19937 draws partners. One update samples either a single committed agent or a pair, and recruits only if the sampled pair agrees when the group rule is on. A loop over many updates fills a std::array of option counts; the program reports the largest share among committed agents, near 1/n under deadlock and near 1 under consensus.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the model is a rate function over an association list of option shares: (rate x u) returns (- (* (+ a (* b x) (* c x x)) u) (* r x)), and mapcar applies it to every option. A small function linearizes around the even split by finite differences and returns the growth rate of the difference between two options, negative for pairwise, positive for groups.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-cross-inhibition-collective-decision",
      description: "Both explain deadlock in decentralized choice by the form of the social interaction: there the rule by which an opinion changes, here whether influence acts through pairs or through groups.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-conformity-induced-ergodicity-breaking",
      description: "Both have a population lock into one outcome once social influence is strong enough: there, past a critical social sensitivity, the group stops tracking a noisy external signal; here the lock-in is the desired consensus.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-mean-field-phase-transition-order",
      description: "The deadlock-to-consensus change is a bifurcation of a mean-field stationary state, the kind of transition from a uniform state that the phase-transition-order concept classifies for interacting-particle systems.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-tool-reliance-bistability",
      description: "Both rest on a self-reinforcing feedback loop that creates several stable outcomes; there reliance erodes competence, here an option's lead recruits further support for the same option.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-information-diversity-update-rules",
      description: "Higher-order interaction symmetry breaking traces consensus to group recruitment, which lets a small lead feed itself; the information diversity update-rule framework derives a closed-form weak-selection condition for cooperation in multiplayer social dilemmas on homogeneous hypergraphs, where higher information diversity promotes cooperation.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-repetition-detection-plurality-consensus",
      description: "Under higher-order interaction symmetry breaking, pairwise recruitment alone leaves an evenly split population deadlocked; repetition detection plurality consensus uses an individual rule needing only the ability to detect a repeated opinion, no counters or sample size, and stays competitive with h-majority.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
