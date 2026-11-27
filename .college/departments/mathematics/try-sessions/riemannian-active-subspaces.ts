/**
 * Riemannian Active Subspaces try-session (July-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/riemannian-active-subspaces
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const riemannianActiveSubspacesSession: TrySessionDefinition = {
  id: "math-riemannian-active-subspaces-first-steps",
  title: "Active Subspaces: From Averaged Gradients to the Sphere",
  description:
    "Compute the averaged gradient outer product for three small functions in the plane, then move to the unit sphere and see why gradients must be transported to a common tangent space before they can be averaged.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take f(x, y) = 3x + 4y on the plane. Its gradient is the same at every point. Form the 2 by 2 matrix C as the average of the outer product of the gradient with itself, and find its eigenvalues and eigenvectors.",
      expectedOutcome:
        "The gradient is (3, 4), so C = [[9, 12], [12, 16]] with eigenvalues 25 and 0. The eigenvector for 25 is (0.6, 0.8): f changes only along that direction, and moving along the perpendicular direction (0.8, -0.6) leaves f unchanged. The active subspace is one-dimensional.",
      hint: "For a rank-one matrix built as the outer product of g with itself, the nonzero eigenvalue is the squared length of g and its eigenvector is g normalised.",
      conceptsExplored: ["math-riemannian-active-subspaces"],
    },
    {
      instruction:
        "Now let f(x, y) = x^2 + y/2 with (x, y) uniform on the square where each coordinate runs from -1 to 1. The gradient (2x, 1/2) varies from point to point, so average the outer product over the square. Which direction is more active, and what do the eigenvalues measure?",
      expectedOutcome:
        "C = [[4/3, 0], [0, 1/4]], because the average of x^2 is 1/3 and the average of x is 0. The eigenvalues are about 1.333 along x and 0.25 along y. Each is the mean squared directional derivative along its eigenvector, so x is the more active direction and the ordering of the eigenvalues ranks the directions.",
      hint: "The outer product is [[4x^2, x], [x, 1/4]]. Average each entry separately over the square.",
      conceptsExplored: ["math-riemannian-active-subspaces","math-expected-value"],
    },
    {
      instruction:
        "Take the ridge function f(x, y) = (x + 2y)^2 on the same square. Compute C exactly, then estimate it in code: sample 1000 points, stack the gradients as rows of G, form the product of G transposed with G divided by 1000, and call an eigen-solver.",
      expectedOutcome:
        "The gradient is 2(x + 2y) times (1, 2), so C = (20/3) [[1, 2], [2, 4]], because the average of (x + 2y)^2 is 5/3. The eigenvalues are 100/3 (about 33.3) and exactly 0, with active direction (1, 2)/sqrt(5), about (0.447, 0.894). The sampled estimate has a top eigenvalue near 33 and a second eigenvalue that is 0 up to rounding: the method recovers the ridge direction.",
      hint: "The average of (x + 2y)^2 is 1/3 + 4/3, since x and y are independent with mean 0. Every gradient is a multiple of (1, 2), so C has rank one.",
      conceptsExplored: ["math-riemannian-active-subspaces","math-polynomial-spectral-projectors"],
    },
    {
      instruction:
        "Move to the unit sphere and the function f(p) = x, the first coordinate of p. The Riemannian gradient at p is the part of (1, 0, 0) tangent to the sphere: (1, 0, 0) minus x times p. Evaluate it at the north pole N = (0, 0, 1) and at p = (sin 0.5, 0, cos 0.5), which is at geodesic distance 0.5 from N. Can the two gradients be averaged entry by entry?",
      expectedOutcome:
        "At N the gradient is (1, 0, 0). At p, about (0.479, 0, 0.878), it is about (0.770, 0, -0.421), with length cos 0.5, about 0.878. The first lies in the horizontal tangent plane at N and the second in the tilted tangent plane at p, so they belong to different vector spaces, and an averaged outer product is not defined until both are brought to a common tangent space.",
      hint: "Check tangency: the gradient at p has zero dot product with p. Its nonzero components are cos^2(0.5) and -sin(0.5) cos(0.5).",
      conceptsExplored: ["math-riemannian-active-subspaces"],
    },
    {
      instruction:
        "Parallel transport is the intrinsic way to move a tangent vector along a curve. Start at N with the vector (1, 0, 0). Carry it down the great circle to A = (1, 0, 0), along the equator to B = (0, 1, 0), and back up the great circle to N, keeping its angle to each great-circle arc fixed. Compare what returns with what left.",
      expectedOutcome:
        "The vector leaves as (1, 0, 0) and returns as (0, 1, 0), rotated by 90 degrees. That angle, pi/2 radians, equals the area of the octant triangle on the unit sphere. Transport depends on the path because of curvature, so any construction of this kind has to fix a common tangent space and a rule for the path, such as the geodesic from each sample point to a centre.",
      hint: "On the first leg the vector is tangent to the path and arrives at A pointing south, (0, 0, -1). It still points south at B. On the last leg it points opposite to the direction of travel.",
      conceptsExplored: ["math-riemannian-active-subspaces"],
    },
    {
      instruction:
        "As a toy comparison, bring the step 4 gradient at p to the tangent plane at N in two ways. Intrinsic: parallel transport along the great circle from p to N, which keeps its length and keeps it tangent to that circle. Extrinsic: treat it as a vector in three-space and project it orthogonally onto the horizontal plane. Compare the two results and the squares of their first entries, then repeat the comparison of squares at geodesic distance 0.1.",
      expectedOutcome:
        "Transport gives (0.878, 0, 0); projection gives (0.770, 0, 0). Their squared first entries, the contributions to C, are about 0.770 and 0.593, a ratio of cos^2(0.5), about 0.770. At distance 0.1 the ratio is cos^2(0.1), about 0.990. In this toy the relative mismatch is sin^2(r): about 0.23 at r = 0.5 and about 0.01 at r = 0.1, shrinking like the square of the geodesic radius.",
      hint: "The gradient at p is cos(r) times the unit tangent to the great circle, so transport gives length cos(r) and projection gives cos^2(r). Halving r from 0.5 to 0.25 cuts sin^2(r) from about 0.230 to about 0.061, a factor of about 3.8.",
      conceptsExplored: ["math-riemannian-active-subspaces"],
    },
    {
      instruction:
        "Connect the toy to the cited paper (arXiv 2607.25163, 2026). Its abstract compares an intrinsic, parallel-transport formulation with the extrinsic, embedding-based gradient average, both restricted to mean-centered geodesic balls. State its comparison result and say what steps 5 and 6 have in common with it.",
      expectedOutcome:
        "The paper reports that the two formulations are not identical: on the central tangent space, eigenvalues agree to second order in the geodesic radius of the sampled domain, while dominant eigenspaces agree at the same order relative to the spectral gap. Its numerical examples over the 2-sphere include the derived ridge recovery at a curvature-limited quadratic rate. The toy shares the qualitative picture: curvature is what separates transport from projection, and the separation is controlled by the geodesic radius and vanishes as the ball shrinks.",
      hint: "Keep the paper's statement and the toy apart: the toy compares one gradient at one point, while the paper compares eigenvalues and eigenspaces of averages over a geodesic ball.",
      conceptsExplored: ["math-riemannian-active-subspaces"],
    },
  ],
};
