/**
 * Permutons and Permutation Limits try-session (November-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/permutons-permutation-limits
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const permutonsPermutationLimitsSession: TrySessionDefinition = {
  id: "math-permutons-permutation-limits-first-steps",
  title: "Permutons: From One Permutation to a Measure on the Square",
  description:
    "Turn small permutations into measures on the unit square, count and sample patterns, and watch sequences of permutations converge to a limit measure that can itself generate random permutations.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Draw the unit square with a 2-by-2 grid. For the permutation 21 (1 goes to 2, 2 goes to 1) shade the top-left and bottom-right cells and give each mass 1/2, spread uniformly. Check that the mass in every vertical strip of width w is w. Then decide whether the uniform measure on the left half of the square is a permuton.",
      expectedOutcome:
        "The shaded measure has density 2 on two cells of area 1/4, total mass 1, and both marginals are uniform, so it is a permuton: the step permuton of 21. The uniform measure on the left half is not: its horizontal marginal has density 2 on the interval from 0 to 1/2 and 0 beyond.",
      hint: "Uniform marginals means that projecting the mass onto either axis gives the uniform distribution on the unit interval.",
      conceptsExplored: ["math-permutons-permutation-limits"],
    },
    {
      instruction:
        "Count patterns in a permutation, in the combinatorial sense. For 132 and for 2413 (one-line notation) list all pairs of positions and say what fraction are in increasing order (pattern 12) and what fraction in decreasing order (pattern 21).",
      expectedOutcome:
        "132 has 3 pairs: 2 increasing and 1 decreasing, so the density of 12 is 2/3 and of 21 is 1/3. 2413 has 6 pairs: 3 increasing (24, 23, 13) and 3 decreasing (21, 41, 43), so both densities are 1/2.",
      hint: "A permutation of size n has n(n-1)/2 pairs of positions.",
      conceptsExplored: ["math-permutons-permutation-limits"],
    },
    {
      instruction:
        "Sample from a permuton. Draw two independent points from the step permuton of 21 and call the result pattern 21 when the point further left is higher. Compute the probability of pattern 21, and compare it with the combinatorial density of 21 in the permutation 21.",
      expectedOutcome:
        "Both points fall in the same cell with probability 1/2, and then they form 21 with probability 1/2; in different cells they always form 21. The probability is 1/2 * 1/2 + 1/2 * 1 = 3/4, while the combinatorial density is 1. In general the step permuton of a size-n permutation gives 1/(2n) + (1 - 1/n) times the combinatorial density, so the two agree as n grows.",
      hint: "Two samples land in the same cell with probability 1/n; inside one cell the points are uniform, so either order is equally likely.",
      conceptsExplored: ["math-permutons-permutation-limits"],
    },
    {
      instruction:
        "Take the identity permutations of size n. Use the formula from step 3 to get the probability of pattern 21 in their step permutons for n = 10 and as n grows. Name the limit measure and say which permutations it generates when sampled.",
      expectedOutcome:
        "The combinatorial density of 21 is 0, so the probability is 1/(2n): 0.05 for n = 10, tending to 0. The step permutons converge to the uniform measure on the diagonal y = x, and sampling k points from that limit always gives the identity permutation of size k.",
      hint: "The n shaded cells sit along the diagonal and shrink onto it.",
      conceptsExplored: ["math-permutons-permutation-limits"],
    },
    {
      instruction:
        "Generate a uniformly random permutation of size 1000 in code and compute the fraction of decreasing pairs. Then take Lebesgue measure on the square as a permuton and give the probability that 3 sampled points form any one fixed pattern of size 3.",
      expectedOutcome:
        "The fraction of decreasing pairs is close to 1/2, with a standard deviation of about 0.011 from run to run. Under Lebesgue measure the two coordinates are independent, so all 6 patterns of size 3 are equally likely, each with probability 1/6, about 0.167. Lebesgue measure is the limit of uniformly random permutations.",
      hint: "A permutation of size 1000 has 499,500 pairs; a double loop is fast enough.",
      conceptsExplored: ["math-permutons-permutation-limits"],
    },
    {
      instruction:
        "Build the X permuton: half the mass uniform on the diagonal y = x and half on the anti-diagonal y = 1 - x. Check that it is a coupling of two uniform variables, compute the probability that two sampled points form pattern 21, and decide whether a sample of 4 points can form the pattern 2143.",
      expectedOutcome:
        "Both marginals are uniform. The probability of 21 is 1/4 * 0 + 1/4 * 1 + 1/2 * 1/2 = 1/2, the same as for Lebesgue measure. Yet 2143 has probability 0 under the X permuton and 1/24 under Lebesgue measure, so the two are different permutons: densities of all patterns are needed, not only those of size 2.",
      hint: "A point (a, a) and a point (b, 1 - b) are in decreasing order exactly when a lies between b and 1 - b, which has probability 1/2. Sampled points on the diagonal increase and those on the anti-diagonal decrease, and 2143 cannot be split into one increasing and one decreasing subsequence.",
      conceptsExplored: ["math-permutons-permutation-limits","math-optimal-transport"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2611.12104. Point to the steps above that showed a permuton as a limit of permutations and as a generator of random permutations, and note what the survey says about the space of all permutons.",
      expectedOutcome:
        "Steps 4 and 5 showed limits and steps 3 and 6 showed generation, matching the abstract: each permuton is not only a limit of permutations but also a generator of random permutations. The abstract adds that the compact space of permutons completes the set of permutations of all sizes under a natural topology, and that the survey reviews the fundamentals, sometimes providing new, shorter proofs, and concludes with a long list of open problems.",
      hint: "Completion means that every convergent sequence of permutations has its limit inside the space of permutons.",
      conceptsExplored: ["math-permutons-permutation-limits"],
    },
  ],
};
