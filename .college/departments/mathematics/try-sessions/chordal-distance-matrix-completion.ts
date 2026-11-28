/**
 * Chordal Distance Matrix Completion try-session (September-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/chordal-distance-matrix-completion
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const chordalDistanceMatrixCompletionSession: TrySessionDefinition = {
  id: "math-chordal-distance-matrix-completion-first-steps",
  title: "Chordal Completion: When Local Distance Data Extend Globally",
  description:
    "Complete a three-by-three partial matrix by hand, watch a four-cycle defeat completion while every local test passes, and see why chordal patterns are exactly the ones where that cannot happen, before meeting the hyperbolic version.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a symmetric 3x3 matrix with ones on the diagonal, entry (1,2) equal to 0.6, entry (2,3) equal to 0.8, and entry (1,3) unknown; call it x. The specified entries sit on the path graph 1-2-3. Expand the determinant as a function of x and find every x that makes the matrix positive semidefinite.",
      expectedOutcome:
        "The determinant is 1 + 2(0.6)(0.8)x - 0.36 - 0.64 - x^2 = x(0.96 - x), so the matrix is positive semidefinite exactly for x between 0 and 0.96. A completion exists, and in fact a whole interval of them.",
      hint: "For unit diagonal and off-diagonal entries a, b, x the determinant is 1 + 2abx - a^2 - b^2 - x^2. The 2x2 minors 0.64, 0.36 and 1 - x^2 must also be non-negative.",
      conceptsExplored: ["math-chordal-distance-matrix-completion"],
    },
    {
      instruction:
        "Among those completions pick the one with the largest determinant. Then compute the (1,3) cofactor of the matrix, which is the numerator of the (1,3) entry of the inverse, and evaluate it at your chosen x.",
      expectedOutcome:
        "x(0.96 - x) peaks at x = 0.48 with determinant 0.2304. The (1,3) cofactor is (0.6)(0.8) - x = 0.48 - x, which vanishes exactly there: the maximum-determinant completion is the one whose inverse has a zero in the unspecified position. Note that 0.48 = 0.6 times 0.8 and 0.2304 = 0.64 times 0.36.",
      hint: "The cofactor is the determinant of the 2x2 block in rows 2,3 and columns 1,2. With the diagonal fixed, maximising the log-determinant is a Bregman projection of the identity matrix.",
      conceptsExplored: ["math-chordal-distance-matrix-completion","math-bregman-projection"],
    },
    {
      instruction:
        "Now use the 4-cycle 1-2-3-4-1 as the pattern: unit diagonal, entries (1,2), (2,3), (3,4) all equal to 1 and entry (4,1) equal to -1; entries (1,3) and (2,4) are unknown. First check that each specified 2x2 block is positive semidefinite. Then call the (1,3) entry c and compute the determinants of the 3x3 blocks on vertices {1,2,3} and on {1,3,4}.",
      expectedOutcome:
        "Every specified 2x2 block has determinant 1 - 1 = 0 and is positive semidefinite, so the data pass every local test. But block {1,2,3} has determinant -(c - 1)^2, which forces c = 1, while block {1,3,4} has determinant -(c + 1)^2, which forces c = -1. No value of c works: the data are locally consistent yet admit no completion.",
      hint: "Gram-vector view: unit vectors with inner product 1 are equal, so the four vectors would all coincide, contradicting the inner product -1 between the fourth and the first.",
      conceptsExplored: ["math-chordal-distance-matrix-completion"],
    },
    {
      instruction:
        "A graph is chordal when every cycle of four or more vertices has a chord, an edge joining two non-consecutive vertices of the cycle. Is the path of step 1 chordal? Is the 4-cycle? Add the chord 1-3 to the 4-cycle, so that the (1,3) entry becomes part of the specified data, and redo the local consistency test, which now includes the two triangles.",
      expectedOutcome:
        "The path has no cycles, so it is chordal (every tree is); the 4-cycle is not. With the chord the pattern is two triangles glued along an edge, which is chordal, and the local test now demands that both triangles be positive semidefinite. By step 3 no chord value satisfies both triangles, so on the chordal pattern the data already fail locally: the hidden global obstruction has become a visible local one.",
      hint: "On a chordal pattern, passing every fully specified block guarantees a completion. A chordless cycle is where an obstruction can hide from all local tests.",
      conceptsExplored: ["math-chordal-distance-matrix-completion"],
    },
    {
      instruction:
        "Move to hyperbolic distances. In one standard sign convention, points of hyperbolic space lie on a hyperboloid in Lorentz space, each point has Lorentz square -1, and two points at distance d have Lorentz inner product -cosh(d). Write the 2x2 Lorentz-Gram matrix of two points at distance ln 2 and find its eigenvalues and determinant.",
      expectedOutcome:
        "cosh(ln 2) = (2 + 1/2)/2 = 1.25, so the matrix has -1 on the diagonal and -1.25 off it. Its eigenvalues are 0.25 and -2.25 and its determinant is -0.5625. The matrix is indefinite, so positive semidefinite completion theory cannot be applied to raw hyperbolic Gram data as it stands.",
      hint: "A symmetric 2x2 matrix with diagonal p and off-diagonal q has eigenvalues p + q and p - q.",
      conceptsExplored: ["math-chordal-distance-matrix-completion"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2609.10403 and match its statements to what you did. Which steps are the prototype of its chordality criterion, which step is the prototype of its canonical completion, and what does the paper do about the indefiniteness you met in step 5?",
      expectedOutcome:
        "You report that the paper uses an anchoring procedure that transforms the indefinite data into a positive semidefinite kernel; that chordality of the specification graph is shown to be the necessary and sufficient condition for local Lorentz-Gram data to admit global completion (steps 3 and 4 are the positive semidefinite prototype); and that its canonical completion is characterized by sparsity of its inverse and by a maximum-absolute-determinant principle (step 2 is the prototype). You also note that the abstract gives explicit constructions for trees and for chordal graphs along clique-trees, and applications to exact recovery from sparse hyperbolic measurements and to hierarchical and phylogenetic data.",
      hint: "Trees are chordal, so a tree of measured distances is a pattern covered by the criterion. Contrast geometric graph manifold recovery, where a global metric is recovered only in a large-sample limit.",
      conceptsExplored: ["math-chordal-distance-matrix-completion","math-geometric-graph-manifold-recovery"],
    },
  ],
};
