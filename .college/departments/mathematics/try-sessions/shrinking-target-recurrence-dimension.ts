/**
 * Shrinking Target Recurrence Dimension try-session (October-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/shrinking-target-recurrence-dimension
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const shrinkingTargetRecurrenceDimensionSession: TrySessionDefinition = {
  id: "math-shrinking-target-recurrence-dimension-first-steps",
  title: "Shrinking Targets and Recurrence: Counting Intervals for the Doubling Map",
  description:
    "Work out the level sets of a shrinking target set and of a recurrence set for the doubling map by hand, bound their Hausdorff dimension with a covering sum, and contrast with a rotation, where the two problems separate.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the doubling map T(x) = 2x mod 1 on the circle [0, 1). Compute the orbit of x = 1/7 and of x = 1/3. Then write T^n(x) = 2^n x mod 1 and solve T^n(x) = x to find all points whose period divides n.",
      expectedOutcome:
        "The orbit of 1/7 is 1/7, 2/7, 4/7, 1/7 (period 3) and the orbit of 1/3 is 1/3, 2/3, 1/3 (period 2). T^n(x) = x means (2^n - 1)x is an integer, so the solutions are the 2^n - 1 points k/(2^n - 1) with k = 0, ..., 2^n - 2.",
      hint: "In binary T deletes the first digit: 1/7 = 0.001001001..., so three shifts bring it back.",
      conceptsExplored: ["math-shrinking-target-recurrence-dimension"],
    },
    {
      instruction:
        "Fix the centre y = 0 and the radii r_n = 2^(-n). The level-n target event is A_n = {x : T^n(x) lies within r_n of 0, measured around the circle}. Describe A_2 and A_3 as unions of intervals: how many intervals, where are their centres, and what is the total length? Then give the count and length for general n.",
      expectedOutcome:
        "A_2 is 4 intervals of radius 1/16 centred at 0, 1/4, 1/2, 3/4, with total length 1/2. A_3 is 8 intervals of radius 1/64 centred at the points k/8, with total length 1/4. In general A_n is 2^n intervals of length 2^(1-2n), centred at the points k/2^n that T^n sends to 0, with total length 2^(1-n).",
      hint: "T^n stretches lengths by 2^n, so a ball of radius r_n pulls back to 2^n balls of radius r_n / 2^n.",
      conceptsExplored: ["math-shrinking-target-recurrence-dimension"],
    },
    {
      instruction:
        "The shrinking target set W is the set of x that lie in A_n for infinitely many n. First show W has length zero by adding the lengths of A_n over n >= N. Then cover W by all the intervals of A_n with n >= N and form the sum of (interval length)^s. For which s does the sum converge, and what does that say about the Hausdorff dimension of W?",
      expectedOutcome:
        "The lengths 2^(1-n) for n >= N add up to 2^(2-N), which tends to zero, so W has Lebesgue measure zero (Borel-Cantelli). The covering sum is the sum over n of 2^n * 2^((1-2n)s) = 2^s times the sum of 2^(n(1-2s)), a geometric series that converges exactly when s > 1/2. So the Hausdorff dimension of W is at most 1/2; the known value for this map is exactly 1/2, but the matching lower bound needs a separate construction.",
      hint: "If the covering sum converges, its tails tend to zero, and that forces the s-dimensional Hausdorff measure of W to be zero.",
      conceptsExplored: ["math-shrinking-target-recurrence-dimension","math-fractal-geometry"],
    },
    {
      instruction:
        "Now the recurrence version with the same radii: R_n = {x : T^n(x) lies within 2^(-n) of x}. Use T^n(x) - x = (2^n - 1)x mod 1 to describe R_2 and R_3, give the general count and length, and repeat the covering sum of the previous step.",
      expectedOutcome:
        "R_2 is 3 intervals of radius 1/12 centred at the points 0, 1/3, 2/3 fixed by T^2, with total length 1/2. R_3 is 7 intervals of radius 1/56 centred at the points k/7, with total length 1/4. In general R_n is 2^n - 1 intervals of length 2^(1-n)/(2^n - 1), total length 2^(1-n), the same as A_n. The covering sum again behaves like the sum of 2^(n(1-2s)), so the bound is the same: dimension at most 1/2. Target intervals sit at preimages of the centre, return intervals sit at periodic points, and for this expanding map the two counts, 2^n and 2^n - 1, differ by one while the total lengths, and with them the dimension bound, agree.",
      hint: "x is within r of returning when (2^n - 1)x is within r of an integer; divide by 2^n - 1.",
      conceptsExplored: ["math-shrinking-target-recurrence-dimension"],
    },
    {
      instruction:
        "Change the system to a rotation T(x) = x + alpha mod 1 with alpha irrational. Compute T^n(x) - x. What does the answer say about the recurrence set for any radii r_n? Then describe the level-n target event for a centre y, and bound the dimension of the target set for r_n = n^(-3) by a covering sum.",
      expectedOutcome:
        "T^n(x) - x = n*alpha mod 1 for every x, so each level-n return event is the whole circle or empty and the recurrence set is everything or nothing, decided by how well alpha is approximated by rationals and not by x. The level-n target event is one interval of length 2n^(-3) centred at y - n*alpha, so the target set is a genuine limsup set; its covering sum is 2^s times the sum of n^(-3s), which converges exactly when s > 1/3, so its dimension is at most 1/3. For rotations the two problems separate completely.",
      hint: "A rotation is an isometry: it moves every point by the same amount.",
      conceptsExplored: ["math-shrinking-target-recurrence-dimension"],
    },
    {
      instruction:
        "Back to the doubling map, ask the opposite question: which orbits never come near the centre 0? Consider the x whose binary expansion contains neither 000 nor 111. Show that every orbit point T^n(x) then lies in [1/8, 7/8]. Count the allowed binary words of length 1 to 5 and find their growth rate.",
      expectedOutcome:
        "T^n(x) begins with three digits that are neither 000 nor 111, so it lies between 1/8 and 7/8 and stays at circle distance at least 1/8 from 0. The allowed words number 2, 4, 6, 10, 16, each the sum of the previous two, so they grow like the golden ratio 1.618 to the power n. Out of 2^n words that is a vanishing fraction, so the set has measure zero, yet its box-counting dimension is log(1.618)/log(2), about 0.694: a set of badly approximating orbits that is small in measure and large in dimension.",
      hint: "An allowed word is a string of runs of length 1 or 2 with alternating digits, and a word of length n ends in a run of length 1 or of length 2.",
      conceptsExplored: ["math-shrinking-target-recurrence-dimension","math-fractal-geometry"],
    },
    {
      instruction:
        "Read the abstract of the survey arXiv 2610.19546 and match it to the steps above: which step is a shrinking target set, which a recurrence set, where is the comparison, and which of its system classes did you try? List what the survey covers that this session did not. Finish with one sentence on how a limsup set differs from a level set of Birkhoff averages.",
      expectedOutcome:
        "Steps 2 and 3 are a shrinking target set (orbits approaching a prescribed centre), step 4 is a recurrence set (orbits returning close to their initial points), and steps 4 and 5 are the comparison of the two classes of limsup sets that the survey names as a central theme. The doubling map is an expanding conformal system and step 5 an irrational rotation; step 6 is a first example of the badly approximating orbits on which the survey reviews results. Not covered in this session: affine iterated function systems and matrix transformations, Hausdorff measure results that refine the dimension theory, non-recurrent sets, and the survey's attention to winning properties and intersections with self-conformal and self-affine sets. A level set of Birkhoff averages constrains the long-run average along the whole orbit, while a limsup set asks only for infinitely many exceptional times.",
      hint: "The covering sum of step 3 says nothing at s = 1/2 itself; statements at the critical exponent are where Hausdorff measure results refine the dimension.",
      conceptsExplored: ["math-shrinking-target-recurrence-dimension","math-thermodynamic-formalism-birkhoff-spectrum"],
    },
  ],
};
