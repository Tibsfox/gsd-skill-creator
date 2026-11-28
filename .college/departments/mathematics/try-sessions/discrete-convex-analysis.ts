/**
 * Discrete Convex Analysis try-session (August-2026 arXiv scan).
 *
 * @module departments/mathematics/try-sessions/discrete-convex-analysis
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const discreteConvexAnalysisSession: TrySessionDefinition = {
  id: "math-discrete-convex-analysis-first-steps",
  title: "Discrete Convex Analysis: When a Local Minimum on a Lattice Is Global",
  description:
    "Find where ordinary convexity fails on integer points, repair it with the L-type and M-type neighbourhoods, compute a discrete conjugate by hand, and connect the exchange moves to the root systems of the cited paper.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start in one variable. Tabulate f(x) = x^2 - 5x for x = 0, 1, ..., 5 and compute the second differences f(x - 1) + f(x + 1) - 2 f(x). Call x a local minimum if f(x) <= f(x - 1) and f(x) <= f(x + 1). Which points are local minima, and are they global?",
      expectedOutcome:
        "The values are 0, -4, -6, -6, -4, 0 and every second difference equals 2, so f is convex on the integers. The local minima are x = 2 and x = 3, both with value -6, which is the global minimum. In one variable, non-negative second differences already make a local minimum global.",
      hint: "The second difference is the discrete stand-in for the second derivative.",
      conceptsExplored: ["math-discrete-convex-analysis"],
    },
    {
      instruction:
        "Move to two variables with f(x, y) = 2|x - 2y| + |y - 1| on integer points; it is the restriction of a convex function of real variables. Evaluate f at (0, 0) and at its four unit-step neighbours (1, 0), (-1, 0), (0, 1), (0, -1). Then evaluate f(2, 1).",
      expectedOutcome:
        "f(0, 0) = 1, while the four neighbours give 3, 3, 4 and 6, so (0, 0) beats every unit step. Yet f(2, 1) = 0. Convexity of the real extension does not make a unit-step local minimum global on the lattice, so a stronger notion of discrete convexity and a matching neighbourhood are needed.",
      hint: "The valley of this function runs along the line x = 2y, and no unit step from (0, 0) stays in it.",
      conceptsExplored: ["math-discrete-convex-analysis"],
    },
    {
      instruction:
        "Take g(x, y) = 2|x - y| + |x - 3| + |y - 3|. Check the discrete midpoint inequality g(p) + g(q) >= g(ceil((p + q)/2)) + g(floor((p + q)/2)) for p = (1, 0), q = (0, 1), rounding each coordinate. Test the function f of the previous step on p = (0, 0), q = (2, 1). Then start g at (0, 0): compare it with the unit-step neighbours and with (1, 1), and descend using moves that add or subtract the indicator vector of a subset of coordinates.",
      expectedOutcome:
        "For g the midpoint rounds up to (1, 1) and down to (0, 0), and 7 + 7 = 14 >= 4 + 6 = 10, so the inequality holds. For f the midpoint (1, 0.5) rounds to (1, 1) and (1, 0), and 1 + 0 = 1 is less than 2 + 3 = 5, so f violates it. At (0, 0), g = 6; the unit steps give 7, 7, 9 and 9, but (1, 1) gives 4. Descending along (1, 1) gives 6, 4, 2, 0 at (0, 0), (1, 1), (2, 2), (3, 3), and 0 is the global minimum. For functions satisfying the midpoint inequality, called L-natural-convex, optimality against every subset-indicator move is global optimality.",
      hint: "In two coordinates the subset-indicator moves are plus or minus (1, 0), (0, 1) and (1, 1): six moves in all.",
      conceptsExplored: ["math-discrete-convex-analysis"],
    },
    {
      instruction:
        "Now the dual class. On integer vectors (x1, x2, x3) with x1 + x2 + x3 = 3 let f(x) = x1^2 + x2^2 + x3^2; a sum of one-variable convex functions restricted to a plane of constant coordinate sum is M-convex. The allowed moves are exchanges x - e_i + e_j, which take one unit from coordinate i and give it to coordinate j. Count the exchange moves, then start at (3, 0, 0) and repeatedly take the best exchange until none improves.",
      expectedOutcome:
        "There are 6 exchange moves, one for each ordered pair of distinct coordinates, and each keeps the coordinate sum at 3. From (3, 0, 0) with f = 9 the best exchange reaches (2, 1, 0) or (2, 0, 1) with f = 5, and the next reaches (1, 1, 1) with f = 3. Every exchange from (1, 1, 1) lands on a rearrangement of (0, 1, 2) with f = 5, so the descent stops, and 3 is the global minimum on the plane. For M-convex functions, optimality against single exchanges is global optimality.",
      hint: "An exchange never leaves the plane x1 + x2 + x3 = 3. Squares reward spreading the units evenly.",
      conceptsExplored: ["math-discrete-convex-analysis","math-chip-firing-graph-riemann-roch"],
    },
    {
      instruction:
        "Compute a discrete Legendre-Fenchel conjugate by hand. For f(x) = x^2 on the integers and integer p, define the conjugate value at p as the maximum over integers x of p x - f(x). Tabulate it for p = 0, 1, ..., 5 and guess a closed form. Then conjugate again at x = 2: maximise 2p minus the conjugate value at p over integers p.",
      expectedOutcome:
        "The conjugate takes the values 0, 0, 1, 2, 4, 6, which is floor(p^2 / 4): the real maximiser x = p/2 is rounded to an integer. Conjugating again at x = 2 gives the maximum of 2p - floor(p^2 / 4), attained at p = 3, 4 and 5 with value 4 = f(2), so the second conjugate returns the original function there. Integer values go in and integer values come out, with no derivative taken anywhere.",
      hint: "For odd p the two integers nearest p/2 tie, giving (p^2 - 1)/4.",
      conceptsExplored: ["math-discrete-convex-analysis","math-bregman-projection","math-ultradiscretisation-cellular-automata"],
    },
    {
      instruction:
        "Watch the conjugate swap the two classes. Let f(x1, x2) = x1^2 on the line x1 + x2 = 0, an M-convex function of two variables, and let g(p1, p2) be the maximum over that line of p1 x1 + p2 x2 - f(x). Evaluate g(3, 0), g(4, 1) and g(5, 1), and compare g(p1 + 1, p2 + 1) with g(p1, p2).",
      expectedOutcome:
        "Writing x = (t, -t), g(p1, p2) is the maximum over integers t of (p1 - p2) t - t^2, which is floor((p1 - p2)^2 / 4). So g(3, 0) = 2, g(4, 1) = 2 and g(5, 1) = 4. Adding 1 to both coordinates changes nothing because the domain of f has coordinate sum 0, so g depends only on p1 - p2. A convex function of the difference p1 - p2 is a basic example of an L-convex function: conjugation turned an M-convex function into an L-convex one.",
      hint: "Reuse the closed form from the previous step with p replaced by p1 - p2.",
      conceptsExplored: ["math-discrete-convex-analysis","math-bregman-projection"],
    },
    {
      instruction:
        "Connect to root systems. List the six exchange vectors e_j - e_i in three coordinates; they are the roots of the type A root system A_2, and the integer vectors with coordinate sum 0 that they generate form its root lattice. The cited paper (arXiv 2608.16090, 2026) says the integer-lattice theory essentially corresponds to type A. State which domains the paper adopts for L-convexity and for M-convexity, and which two properties from your computations it establishes there.",
      expectedOutcome:
        "The six vectors are (1, -1, 0), (-1, 1, 0), (1, 0, -1), (-1, 0, 1), (0, 1, -1) and (0, -1, 1). The paper adopts the vertex set of the Euclidean Coxeter complex as the primal discrete domain for L-convexity and the root lattice as the dual discrete domain for M-convexity, in a theory over classical root systems. It shows that local optimality guarantees global optimality for these functions, as in the two descent steps, and that integral L-convex and integral M-convex functions correspond one-to-one via the discrete Fenchel-Legendre conjugate, as in the two conjugate steps.",
      hint: "The exchange move x - e_i + e_j adds the root e_j - e_i, so the M-type neighbourhood of a point is the point plus each root.",
      conceptsExplored: ["math-discrete-convex-analysis"],
    },
  ],
};
