/**
 * Behavioral Fiber PAC-Bayes Decomposition try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/behavioral-fiber-pac-bayes-decomposition
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const behavioralFiberPacBayesDecompositionSession: TrySessionDefinition = {
  id: "data-science-behavioral-fiber-pac-bayes-decomposition-first-steps",
  title: "Charging for Behavior, Not for Parameters: Splitting the PAC-Bayes KL",
  description:
    "Work a four-configuration example by hand to split a PAC-Bayes KL divergence into a behavior part and a within-fiber part, find the cheapest posterior with the same behavior, and watch parameter-space KL overcharge as redundancy grows.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take four configurations t1, t2, t3, t4 with a uniform prior P = (1/4, 1/4, 1/4, 1/4). A behavior map sends t1 and t2 to behavior b1 and t3 and t4 to behavior b2, so each pair predicts identically. For the posterior Q = (1, 0, 0, 0), compute KL(Q||P) in bits.",
      expectedOutcome:
        "KL(Q||P) = 1 x log2(1/(1/4)) = log2 4 = 2 bits; the zero-mass terms contribute nothing.",
      hint: "KL(Q||P) is the sum over configurations of q log(q/p), with 0 log 0 taken as 0.",
      conceptsExplored: ["data-science-behavioral-fiber-pac-bayes-decomposition"],
    },
    {
      instruction:
        "Push both distributions through the behavior map: P gives (1/2, 1/2) over (b1, b2) and Q gives (1, 0). Compute the behavior KL. Then, inside fiber b1, compare Q conditioned on b1 with P conditioned on b1, weight that KL by Q's mass on b1, and add the two parts.",
      expectedOutcome:
        "Behavior KL = log2(1/(1/2)) = 1 bit. In fiber b1, Q conditional is (1, 0) and P conditional is (1/2, 1/2), a KL of 1 bit, weighted by Q's mass 1 on b1 gives 1 bit. Total 1 + 1 = 2 bits, matching step 1: the chain rule splits KL(Q||P) exactly into a behavior part and a within-fiber part.",
      hint: "Fiber b2 carries no posterior mass, so its within-fiber term gets weight 0.",
      conceptsExplored: ["data-science-behavioral-fiber-pac-bayes-decomposition","data-science-disintegration-measure-zero-conditioning"],
    },
    {
      instruction:
        "Find the posterior with the same behavior distribution (1, 0) and the smallest KL from P. Try Q* = (1/2, 1/2, 0, 0). Compute KL(Q*||P), and argue why no posterior with behavior distribution (1, 0) can do better. Compute the gap between Q's total KL and the behavior KL.",
      expectedOutcome:
        "KL(Q*||P) = 2 x (1/2) log2((1/2)/(1/4)) = 1 bit, equal to the behavior KL. Since the within-fiber term is non-negative and vanishes only when Q follows P's conditional inside every fiber that carries posterior mass (uniform here only because the prior is uniform), 1 bit is the minimum. Q and Q* make the same predictions, yet Q pays 2 bits; the gap is 2 - 1 = 1 bit, and its negative is the Z-information of Q in the cited paper's sense.",
      hint: "Q* keeps Q's choice of behavior and copies the prior's spread within the fiber.",
      conceptsExplored: ["data-science-behavioral-fiber-pac-bayes-decomposition","logic-without-loss-generality-equivariant-extension"],
    },
    {
      instruction:
        "Now take Q = (1/2, 0, 1/2, 0). Compute its total KL, its behavior distribution and behavior KL, and its within-fiber term. What does it predict compared with the prior?",
      expectedOutcome:
        "Total KL = 2 x (1/2) log2(2) = 1 bit. Its behavior distribution is (1/2, 1/2), the same as the prior's, so the behavior KL is 0 and the whole 1 bit is within-fiber (each fiber contributes 1 bit, weighted 1/2 each). It predicts exactly as the prior does, yet parameter-space KL charges it 1 bit for a choice among equivalent realizations.",
      hint: "A randomized predictor's risk depends only on its behavior distribution, so this posterior and the prior have the same true risk.",
      conceptsExplored: ["data-science-behavioral-fiber-pac-bayes-decomposition"],
    },
    {
      instruction:
        "Scale up the redundancy: each of the two behaviors is realized by m configurations, the prior is uniform over all 2m, and Q is a point mass on one configuration. Write the total KL, the behavior KL and the within-fiber term as functions of m, evaluate them at m = 1024, and convert to nats. Then compare the KL part of a penalty of the form sqrt(KL/(2n)) at n = 1000, leaving out the confidence term a full bound adds.",
      expectedOutcome:
        "Total KL = log2(2m) bits, behavior KL = 1 bit, within-fiber = log2 m bits; at m = 1024 these are 11, 1 and 10 bits. In nats, 11 bits = 11 x ln 2 = about 7.62 and 1 bit = about 0.693. The KL part of the penalty is sqrt(7.62/2000) = about 0.062 against sqrt(0.693/2000) = about 0.019: more redundant configurations inflate the parameter-space charge without changing a single prediction.",
      hint: "PAC-Bayes bounds use natural logarithms, so multiply bits by ln 2 = 0.693 before plugging in.",
      conceptsExplored: ["data-science-behavioral-fiber-pac-bayes-decomposition","adaptive-systems-pac-bayes-controller-learning"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2608.11465, 2026). State what it proves about the classical PAC-Bayes KL divergence, what it calls Z-information, and which posterior attains the behavior-selection term. Explain in your own words when the prior pushed through the behavior map is still a legitimate data-independent prior over behaviors.",
      expectedOutcome:
        "The paper shows an exact decomposition of the classical PAC-Bayes KL divergence into a behavior-selection term and a realization-level term given by an expected conditional KL within fibers; Z-information is the negative of this realization-level contribution; and the behavior-selection term is the minimum KL among all posteriors inducing the same distribution over predictive behaviors, attained by a canonical fiber-symmetrized representative. The pushed-forward prior is computed from P and the behavior map alone, so it stays data-independent provided the behavior map itself is fixed without looking at the sample.",
      hint: "According to the paper, symmetry, behavior-preserving directions, fiber geometry, and invariance under fiber-preserving perturbations arise naturally from the same behavior-map structure.",
      conceptsExplored: ["data-science-behavioral-fiber-pac-bayes-decomposition","data-science-predictively-oriented-posterior"],
    },
  ],
};
