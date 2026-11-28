/**
 * Delone Set Bounded Displacement Equivalence try-session (September-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/delone-set-bounded-displacement-equivalence
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const deloneSetBoundedDisplacementEquivalenceSession: TrySessionDefinition = {
  id: "math-delone-set-bounded-displacement-equivalence-first-steps",
  title: "Delone Sets: How Far Is a Point Set from a Lattice?",
  description:
    "Match point sets on the line by hand, find the counting obstruction to a bounded-displacement bijection, and compare two substitution rules whose point counts behave in opposite ways.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take A = Z (the integers) and B = Z + 1/2. Check that both are Delone sets: find a separation distance r and a covering radius R for each. Then write down a bijection from A to B and its largest displacement. Can any bijection do better?",
      expectedOutcome:
        "Both sets have r = 1, and every closed interval of length 1 contains a point, so R = 1/2. The shift n -> n + 1/2 moves every point by exactly 1/2, and no bijection does better because the nearest point of B to any integer is 1/2 away. A and B are bounded-displacement (BD) equivalent.",
      hint: "Uniformly discrete: distinct points are at least r apart. Relatively dense: every ball of radius R holds a point.",
      conceptsExplored: ["math-delone-set-bounded-displacement-equivalence","math-optimal-transport"],
    },
    {
      instruction:
        "Compare A = Z with C = 2Z (the even integers). Show that n -> 2n is biLipschitz. Then count: a bijection f from Z to 2Z with |f(n) - n| <= c for all n must send the 100 integers in [0, 100) to even integers in [-c, 100 + c). How many even integers can that interval hold, and what does this force on c?",
      expectedOutcome:
        "The map n -> 2n multiplies every distance by exactly 2, so Z and 2Z are biLipschitz (BL) equivalent. The interval [-c, 100 + c) has length 100 + 2c and holds at most 51 + c even integers, so 100 <= 51 + c and c >= 49. With N in place of 100 the bound is c >= N/2 - 1 for every N, so no finite c works: Z and 2Z are BL but not BD equivalent, because their densities 1 and 1/2 differ.",
      hint: "A half-open interval of length L contains at most L/2 + 1 even integers.",
      conceptsExplored: ["math-delone-set-bounded-displacement-equivalence"],
    },
    {
      instruction:
        "Equal density is not enough. Let D be Z together with the extra points 2^k + 1/2 for k = 1, 2, 3, ... Check that D is Delone. Count the points of D in [0, 1025) and compare with the length 1025. How does the surplus grow with the interval, and why does that rule out a BD bijection from D to Z?",
      expectedOutcome:
        "D has r = 1/2 and R = 1/2, and density 1 because the extra points are sparse. The interval [0, 1025) holds the 1025 integers 0..1024 plus the 10 extras 2.5, 4.5, ..., 1024.5: 1035 points, a surplus of 10. On [0, 2^m + 1) the surplus is m, which is unbounded, whereas a bijection to Z moving points by at most c would keep every interval's surplus at most 2c + 1. So D is not BD equivalent to Z, although listing its points in increasing order shows it is BL equivalent to Z.",
      hint: "Count the k with 2^k + 1/2 < 1025. For the bound, the points of D in [a, b) must land on integers in [a - c, b + c).",
      conceptsExplored: ["math-delone-set-bounded-displacement-equivalence","math-combinatorial-discrepancy"],
    },
    {
      instruction:
        "Build the Fibonacci substitution a -> ab, b -> a. Starting from a, apply it five times and record each word, its length and its number of letters a. Write the substitution matrix M (column for a: one a and one b; column for b: one a) and find its eigenvalues.",
      expectedOutcome:
        "Words: a, ab, aba, abaab, abaababa, abaababaabaab, of lengths 1, 2, 3, 5, 8, 13 with 1, 1, 2, 3, 5, 8 letters a. M = [[1, 1], [1, 0]] has characteristic polynomial x^2 - x - 1 and eigenvalues phi = (1 + sqrt 5)/2 = 1.618 and -1/phi = -0.618. Lengths grow by a factor tending to phi, and the fraction of letters a tends to 1/phi = 0.618.",
      hint: "Each word is the previous word followed by the one before it.",
      conceptsExplored: ["math-delone-set-bounded-displacement-equivalence","math-perron-frobenius-centrality"],
    },
    {
      instruction:
        "Turn the 13-letter word into points on the half-line: start at x_0 = 0 and step right by phi = 1.618 for each a and by 1 for each b. The mean spacing is s = 3 - phi = 1.382. Tabulate x_k - k*s for k = 1..13 and find the largest absolute value. (Mirror the points through 0 to get a Delone set on the whole line.)",
      expectedOutcome:
        "The differences are 0.236, -0.146, 0.090, 0.326, -0.056, 0.180, -0.202, 0.034, 0.271, -0.111, 0.125, 0.361, -0.021; for instance x_13 = 8*phi + 5 = 17.944 against 13*s = 17.966. None exceeds 0.361 in size, and for the infinite word they stay between -0.237 and 0.382. Moving x_k to k*s is therefore a bounded displacement: the Fibonacci point set is BD equivalent to the lattice s*Z, that is, uniformly spread.",
      hint: "x_k = (number of a among the first k letters) * phi + (number of b among them). The spacing s is the average tile length: frequency 1/phi of a times phi, plus frequency 1/phi^2 of b times 1.",
      conceptsExplored: ["math-delone-set-bounded-displacement-equivalence"],
    },
    {
      instruction:
        "Contrast with the rule a -> aaab, b -> abbb, whose matrix is [[3, 1], [1, 3]]. Find its eigenvalues. Let P be the set of positions 0, 1, 2, ... at which the letter a occurs in the infinite word grown from a. Count the letters a among the first 4, 16 and 64 letters and compare with half the length.",
      expectedOutcome:
        "The eigenvalues are 4 and 2. The first 4^n letters contain (4^n + 2^n)/2 letters a: 3, 10, 36 against 2, 8, 32, a surplus of 1, 2, 4 = 2^(n-1), half the square root of the length. Every block aaab or abbb starts with a, so gaps in P are at most 4 and P (mirrored through 0) is a Delone set of density 1/2; but its surplus is unbounded, so by the counting argument of step 3 it is not BD equivalent to 2Z or to any other lattice. For the Fibonacci words of step 4, the number of letters a minus the length divided by phi is 0.382, -0.236, 0.146, ...: it shrinks by the factor -0.618 at each substitution step instead of doubling.",
      hint: "Apply the matrix to the count vector (a, b): (1, 0) -> (3, 1) -> (10, 6) -> (36, 28).",
      conceptsExplored: ["math-delone-set-bounded-displacement-equivalence","math-perron-frobenius-centrality"],
    },
    {
      instruction:
        "Step back. Laczkovich's criterion for dimension d replaces intervals by finite unions of unit cubes and allows a surplus proportional to the size of the region's boundary. Restate steps 2 to 6 in that language, then say which data of the two substitution rules tracked the outcome, and how the survey frames this.",
      expectedOutcome:
        "On the line an interval's boundary is its two endpoints, so the criterion becomes the bounded-surplus test you used. In your two examples the outcome tracked the substitution matrices: second eigenvalue -0.618 with shrinking deviations, against second eigenvalue 2 with doubling ones. The survey (arXiv 2609.01763, 2026) develops this theme: for Delone sets associated with substitution tilings, BL and BD equivalence can often be studied through the combinatorial and spectral properties of the substitution rules, alongside discrepancy and point-counting estimates and selected classes of cut-and-project sets.",
      hint: "Two examples illustrate a theme; they do not prove a general rule. The survey is the place to find the precise statements.",
      conceptsExplored: ["math-delone-set-bounded-displacement-equivalence","math-combinatorial-discrepancy"],
    },
  ],
};
