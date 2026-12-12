/**
 * Bounded Synapse Memory Horizon try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/bounded-synapse-memory-horizon
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const boundedSynapseMemoryHorizonSession: TrySessionDefinition = {
  id: "adaptive-systems-bounded-synapse-memory-horizon-first-steps",
  title: "Bounded Synapse Memory Horizon: Forgetting the Oldest to Keep the Newest",
  description:
    "Follow one coupling as patterns are written into it, first with no bound and then clipped, and compute how much of each write survives as a function of its age. The toy shows a horizon that grows with the bound while noise grows too, the trade-off analysed in arXiv 2611.08258.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Model one coupling J that starts at 0 and receives a step x = +1 or -1, each with probability 1/2, for every stored pattern. With no bound, after t patterns compute the signal of any one pattern, E[x J], and the variance of J. Call a pattern retrievable when signal divided by the standard deviation of J is at least 0.25. How many patterns are retrievable at t = 16 and at t = 17?",
      expectedOutcome:
        "Every pattern has signal 1 whatever its age, and the variance of J is t, so the ratio is 1/sqrt(t) for all of them. At t = 16 the ratio is 0.25 and all 16 are retrievable; at t = 17 it is about 0.243 and none is. The unbounded memory fails all at once.",
      hint: "J is a sum of t independent steps; each step correlates only with itself.",
      conceptsExplored: ["adaptive-systems-bounded-synapse-memory-horizon"],
    },
    {
      instruction:
        "Now clip: after each step J is forced back into the range -1 to 1, so J takes the values -1, 0, 1. Check that the uniform distribution over the three values is unchanged by a step, and compute the variance of J and the signal E[x J] of the pattern just written.",
      expectedOutcome:
        "Each value receives probability 1/2 from each of two sources, so the uniform distribution is stationary. The variance is 2/3. After a step x = +1 the three starting values become 0, 1, 1, with mean 2/3, so the fresh signal is 2/3: clipping costs a third of the signal at once.",
      hint: "From 1 an upward step stays at 1; from -1 a downward step stays at -1.",
      conceptsExplored: ["adaptive-systems-bounded-synapse-memory-horizon"],
    },
    {
      instruction:
        "Still with bound 1, show that the expected value of J one step later, given J = j now, is j/2. Use it to write the signal of a pattern of age k (k later patterns written after it), and the ratio of signal to standard deviation for ages 0, 1 and 2. With the 0.25 threshold, what is the largest retrievable age?",
      expectedOutcome:
        "From -1 the next value is -1 or 0, mean -1/2; from 0 the mean is 0; from 1 it is 1/2. So the signal at age k is (2/3)(1/2)^k: 2/3, 1/3, 1/6. Dividing by sqrt(2/3), about 0.816, gives ratios of about 0.816, 0.408 and 0.204. The horizon is age 1: old patterns fade, and the newest are always readable however many were stored.",
      hint: "The expectation halves at every step, so the trace of an old write decays geometrically.",
      conceptsExplored: ["adaptive-systems-bounded-synapse-memory-horizon","math-exponential-decay"],
    },
    {
      instruction:
        "Raise the bound to 2, so J ranges over -2, -1, 0, 1, 2 (uniform when stationary). Compute the variance, then the signal at ages 0 to 4 by iterating the expected value f(j) of J: start from f = (-2, -1, 0, 1, 2), replace f(j) by the average of f at the two values reachable from j, and after k rounds average f over the post-write values -1, 0, 1, 2, 2.",
      expectedOutcome:
        "The variance is 2, standard deviation about 1.414. The signals are 0.8, 0.6, 0.5, 0.4 and 0.325, giving ratios of about 0.566, 0.424, 0.354, 0.283 and 0.230. The horizon is age 3, up from age 1 with bound 1.",
      hint: "After one round f = (-1.5, -1, 0, 1, 1.5); after two, (-1.25, -0.75, 0, 0.75, 1.25); after three, (-1, -0.625, 0, 0.625, 1).",
      conceptsExplored: ["adaptive-systems-bounded-synapse-memory-horizon"],
    },
    {
      instruction:
        "Compare the two bounds age by age, and say which quantity depends on age and which does not. Then compute the fresh ratio for bound 7, using fresh signal 2A/(2A+1) and variance A(A+1)/3.",
      expectedOutcome:
        "At age 0 bound 1 wins (0.816 against 0.566); from age 1 on bound 2 wins. Only the signal falls with age; the variance of J is the same whichever pattern is being read. For bound 7 the fresh signal is 14/15, about 0.933, the standard deviation is sqrt(56/3), about 4.32, and the ratio is about 0.216, below 0.25: nothing is retrievable. The horizon rises with the bound and then collapses, so the best bound is intermediate.",
      hint: "A larger bound lengthens the memory through the signal and shortens it through the noise.",
      conceptsExplored: ["adaptive-systems-bounded-synapse-memory-horizon"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2611.08258 and match each feature of the toy to a statement in it. Name what the paper computes that the toy cannot.",
      expectedOutcome:
        "The age-dependent signal matches a Hopfield model whose patterns are weighted according to their age; the age-independent variance matches the noise being the same for patterns of every age, with forgetting acting on the signal alone; the rise and collapse of the horizon matches a horizon maximal at an intermediate bound. The paper solves the full network at the replica symmetric level at finite temperature, obtains its phase diagram and finds the optimal bound essentially insensitive to temperature, supported by Monte Carlo simulations; the toy's threshold and numbers are illustrative only.",
      hint: "The toy follows one coupling; retrieval in the network depends on the fields summed over all couplings and on temperature.",
      conceptsExplored: ["adaptive-systems-bounded-synapse-memory-horizon","adaptive-systems-consolidation-granularity"],
    },
  ],
};
