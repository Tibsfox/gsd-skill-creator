/**
 * Combinatorial Discrepancy try-session (July-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/combinatorial-discrepancy
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const combinatorialDiscrepancySession: TrySessionDefinition = {
  id: "math-combinatorial-discrepancy-first-steps",
  title: "Combinatorial Discrepancy: Balancing Every Set at Once",
  description:
    "Two-colour small set systems by hand, find where perfect balance is impossible, and compare what random colourings give with what careful ones achieve. The last step reads the problem as convex geometry, the viewpoint the cited monograph develops.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the universe {1, 2, 3} and the three sets {1,2}, {1,3}, {2,3}. A colouring gives each element +1 or -1; a set's imbalance is the absolute value of the sum of its elements' signs, and the colouring's discrepancy is the largest imbalance over the sets. List all 8 colourings and record the discrepancy of each. What is the smallest value you can reach?",
      expectedOutcome:
        "Every one of the 8 colourings has discrepancy exactly 2, so the discrepancy of this family is 2: with three elements and two colours, two elements must share a colour, and the set containing that pair has signed sum +2 or -2.",
      hint: "Pigeonhole: three elements, two colours. A two-element set has signed sum 0 only when its elements get opposite signs.",
      conceptsExplored: ["math-combinatorial-discrepancy"],
    },
    {
      instruction:
        "Now take the universe {1, ..., 6} and the family of all 21 intervals {i, i+1, ..., j}. Colour the elements alternately +1, -1, +1, -1, +1, -1 and compute the signed sum of several intervals. Then count how many of the 64 colourings do as well as the alternating one.",
      expectedOutcome:
        "Under the alternating colouring every interval has signed sum -1, 0 or +1, so the discrepancy is 1, and it cannot be 0 because single-element intervals have imbalance 1. Only 2 of the 64 colourings reach 1 (the alternating one and its negative); any colouring with two equal adjacent signs has an interval of imbalance 2.",
      hint: "The running totals of the alternating colouring are 1, 0, 1, 0, 1, 0, and an interval's signed sum is a difference of two running totals (counting a total of 0 before the first element).",
      conceptsExplored: ["math-combinatorial-discrepancy"],
    },
    {
      instruction:
        "Write the triangle family from step 1 as a 0/1 incidence matrix A with one row per set (rows for {1,2}, {1,3}, {2,3}) and one column per element. For the colouring x = (1, 1, -1) compute A x, and check that it equals column 1 plus column 2 minus column 3. Which norm of A x is the discrepancy of x?",
      expectedOutcome:
        "A has rows (1,1,0), (1,0,1), (0,1,1) and A x = (2, 0, 0). The same vector is the signed sum of the columns, (1,1,0) + (1,0,1) - (0,1,1), so colouring elements is the same as signing column vectors. The discrepancy of x is the largest absolute entry (the infinity norm) of A x, here 2, and the discrepancy of the family is its minimum over all sign vectors.",
      hint: "Each entry of A x adds the signs of the elements in one set. Reading A by columns instead of rows gives the vector-balancing form of the problem.",
      conceptsExplored: ["math-combinatorial-discrepancy"],
    },
    {
      instruction:
        "The Fano plane has points 1 to 7 and seven lines: {1,2,3}, {1,4,5}, {1,6,7}, {2,4,6}, {2,5,7}, {3,4,7}, {3,5,6}. Check that each point lies on exactly 3 lines. Then try to two-colour the points so that no line is all one colour, by hand or by looping over all 128 colourings. Compare the result with the Beck-Fiala bound 2t - 1, where t is the largest number of sets containing any one element.",
      expectedOutcome:
        "Each point is on 3 lines, so t = 3 and Beck-Fiala guarantees discrepancy at most 5. Every one of the 128 colourings leaves some line monochromatic, so the discrepancy is exactly 3: the bound holds with room to spare, and it used only t, not the number of points or lines.",
      hint: "A three-point line has signed sum 1 or -1 when split two against one, and 3 or -3 when monochromatic. In code, pack a colouring into the bits of an integer from 0 to 127.",
      conceptsExplored: ["math-combinatorial-discrepancy"],
    },
    {
      instruction:
        "Analyse a uniformly random colouring. For one set of k elements the signed sum has mean 0 and standard deviation sqrt(k), and Hoeffding's inequality says the chance that its absolute value reaches L is at most 2 exp(-L^2 / (2k)). For n sets on n elements, add this bound over the n sets (a union bound) and find the L at which the total drops to 1. Evaluate it for n = 100.",
      expectedOutcome:
        "A 100-element set has standard deviation 10. The union bound 2n exp(-L^2 / (2n)) equals 1 at L = sqrt(2 n ln(2n)), so colourings with discrepancy no larger than about that value exist: random colouring gives order sqrt(n log n). For n = 100 this is sqrt(200 ln 200), about 32.6.",
      hint: "Each set has at most n elements, so use k = n in every term. Solve 2n exp(-L^2 / (2n)) = 1 for L; ln 200 is about 5.298.",
      conceptsExplored: ["math-combinatorial-discrepancy","math-expected-value","stat-multiple-testing"],
    },
    {
      instruction:
        "Spencer's theorem says n sets on n elements always admit a colouring of discrepancy at most 6 sqrt(n). Compare this with the random bound sqrt(2 n ln(2n)) from step 5: compute both at n = 100, write their ratio as a function of n, and find the n at which the two bounds cross.",
      expectedOutcome:
        "At n = 100 Spencer's bound is 60 and the random bound is about 32.6, so the explicit constant makes Spencer's bound the larger one for small n. The ratio of the random bound to Spencer's is sqrt(2 ln(2n)) / 6, which grows without limit and passes 1 at n = e^18 / 2, about 3.3 x 10^7. The theorem's content is the growth rate: sqrt(n) with the logarithm removed.",
      hint: "Set sqrt(2 ln(2n)) = 6, so ln(2n) = 18. Asymptotic statements compare growth rates, not values at small n.",
      conceptsExplored: ["math-combinatorial-discrepancy"],
    },
    {
      instruction:
        "Read discrepancy as convex geometry. For the triangle family, the set K(L) of real vectors x for which every entry of A x lies between -L and L is a symmetric convex body, and a colouring of discrepancy at most L is a corner of the cube [-1, 1]^3 lying inside K(L). Check which of the 8 corners lie in K(1) and in K(2). Then read the abstract of the monograph (arXiv 2608.00140, 2026) and note what it says has driven the field's recent transformation.",
      expectedOutcome:
        "No cube corner lies in K(1), because every corner has two equal coordinates whose set has signed sum 2 or -2, while all 8 corners lie in K(2). Finding a good colouring means finding a cube corner inside a convex body, which is where optimization and convex geometry enter. The monograph attributes the transformation to new algorithmic techniques and a rich interplay between probability, optimization, and convex geometry, leading to new constructive proofs of foundational theorems.",
      hint: "The fractional point x = (0, 0, 0) is inside K(L) for every L; the difficulty is reaching a corner of the cube without leaving the body.",
      conceptsExplored: ["math-combinatorial-discrepancy"],
    },
  ],
};
