/**
 * Entropic Curvature Displacement Convexity try-session (July-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/entropic-curvature-displacement-convexity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const entropicCurvatureDisplacementConvexitySession: TrySessionDefinition = {
  id: "math-entropic-curvature-displacement-convexity-first-steps",
  title: "Entropic Curvature: Entropy Along a Transport Path",
  description:
    "Measure how entropy bends while mass is transported, first on the line, then with a Gaussian weight, then on tiny graphs, and connect that bend to the global graph curvature introduced in the cited paper.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "On the real line, transport the uniform density on [0, 1] to the uniform density on [3, 5] by the increasing map T(x) = 3 + 2x. At time t each point sits at (1 - t) x + t T(x). Find the interval carrying the mass at time t and the entropy E(t), defined as the integral of rho ln(rho) with the natural logarithm. Compare E(1/2) with the chord value, the average of E(0) and E(1).",
      expectedOutcome:
        "The mass is uniform on [3t, 1 + 4t], an interval of width 1 + t, so E(t) = -ln(1 + t). Then E(0) = 0, E(1) = -ln 2 = -0.693, the chord value at the midpoint is -0.347, and E(1/2) = -ln 1.5 = -0.405, which lies below the chord. Entropy is convex along the transport path: the flat line passes the test with K = 0.",
      hint: "A uniform density on an interval of width w has height 1/w, so its integral of rho ln(rho) is -ln(w).",
      conceptsExplored: ["math-entropic-curvature-displacement-convexity","math-optimal-transport"],
    },
    {
      instruction:
        "Now weight the line with the standard Gaussian as reference measure. The relative entropy of a unit-variance Gaussian centred at a, taken against the standard Gaussian, is a^2 / 2. Transport the Gaussian centred at 0 to the one centred at 2 by translation, so the midpoint is centred at 1 and the Wasserstein-2 distance is W = 2. Compute the entropy at both ends and at the midpoint, the gap below the chord, and solve gap = (K/8) W^2 for K.",
      expectedOutcome:
        "The entropies are 0 and 2 at the ends and 0.5 at the midpoint. The chord value at the midpoint is 1, so the gap is 0.5. With W^2 = 4 the equation 0.5 = (K/8) * 4 gives K = 1. The bound comes from the Gaussian weight and not from the line, which is flat: this is why the definition is stated for a space together with its reference measure.",
      hint: "K-convexity at time t says E(t) is at most (1 - t) E(0) + t E(1) - (K/2) t (1 - t) W^2; at t = 1/2 the last coefficient is K/8.",
      conceptsExplored: ["math-entropic-curvature-displacement-convexity","math-bakry-emery-curvature-dimension","math-optimal-transport"],
    },
    {
      instruction:
        "Check two consequences of K = 1 on the Gaussian line. Transport-entropy: W^2 is at most (2/K) times the relative entropy; test it for the Gaussian centred at 2. Poincare: the variance of f is at most (1/K) times the average of the squared derivative of f; test it under the standard Gaussian for f(x) = x and for f(x) = x^2.",
      expectedOutcome:
        "Transport-entropy: W^2 = 4 and 2 * 2 = 4, so equality holds. Poincare for f(x) = x: the variance is 1 and the average squared derivative is 1, equality again. For f(x) = x^2: the variance is 3 - 1 = 2 and the average of (2x)^2 is 4, so the inequality holds with room to spare, 2 against 4. A positive curvature constant controls both how far measures can sit apart and how much a function can vary.",
      hint: "For a standard Gaussian the second moment is 1 and the fourth moment is 3.",
      conceptsExplored: ["math-entropic-curvature-displacement-convexity"],
    },
    {
      instruction:
        "Move to graphs, with entropy the sum of p ln(p) over vertices, and use a toy midpoint version of the convexity test (an illustration, not the definition used in the cited paper): the gap below the chord must be at least (K/8) W^2. On the path 0 - 1 - 2, transport a unit point mass at vertex 0 to a unit point mass at vertex 2. Each point mass has entropy 0 and the distance is W = 2. What is the midpoint measure, what is its entropy, and what does the test allow for K?",
      expectedOutcome:
        "The only shortest path passes through vertex 1, so the midpoint is the point mass at 1, with entropy 0. The gap below the chord is 0, and a gap of 0 being at least (K/8) * 4 forces K to be at most 0. With a single route the mass has nowhere to spread, and this pair certifies no positive curvature.",
      hint: "The chord value is 0 because both endpoint entropies are 0. The endpoints are at even distance so that an exact midpoint exists.",
      conceptsExplored: ["math-entropic-curvature-displacement-convexity","math-optimal-transport"],
    },
    {
      instruction:
        "Repeat on the 4-cycle with vertices 0, 1, 2, 3 in order, again from the point mass at 0 to the point mass at 2. There are now two shortest paths. Put half the mass on each middle vertex, compute the entropy of that midpoint and the largest K the pair allows. Then suppose 0 and 2 were joined by m two-step routes instead of two, and repeat for m = 4.",
      expectedOutcome:
        "The midpoint puts 1/2 on vertex 1 and 1/2 on vertex 3; its entropy is -ln 2 = -0.693, so the gap is 0.693 and K is at most 8 * 0.693 / 4 = 2 ln 2 = 1.386. With m routes the entropy is -ln m and K is at most 2 ln m, which is 2.773 for m = 4. Parallel routes that fan out and rejoin, like meridians between the poles of a sphere, are what positive curvature looks like in this test.",
      hint: "Check it is a true midpoint: every middle vertex is at distance 1 from both ends, so its squared Wasserstein-2 distance to each end is 1.",
      conceptsExplored: ["math-entropic-curvature-displacement-convexity"],
    },
    {
      instruction:
        "Contrast local with global. On a path with ten vertices 0 to 9, list which vertices can enter the Ollivier-Ricci computation for the edge (4, 5), which compares the one-step random-walk measures at its two endpoints. Then say which vertices are involved when the entropy test transports a point mass at 0 to a point mass at 8.",
      expectedOutcome:
        "The edge computation only sees the endpoints and their neighbours: vertices 3, 4, 5 and 6, four of the ten. The entropy test between 0 and 8 moves mass through every vertex from 0 to 8, with the midpoint at vertex 4. An edge-level curvature is blind to anything beyond one step from the edge, while a transport-based test can involve pairs at any distance.",
      hint: "A one-step walk from vertex 4 can reach only 3 and 5, plus 4 itself if the walk is lazy.",
      conceptsExplored: ["math-entropic-curvature-displacement-convexity","mathematics-ollivier-ricci-curvature"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2607.22381 and connect it to your calculations. What does it say existing graph curvatures fail to certify? What object does it introduce, what proxy makes it tractable, and in which direction does the proxy bound the curvature? Name the three results derived from the proxy and explain why a lower bound is the useful direction.",
      expectedOutcome:
        "You report that Ollivier-Ricci and Forman curvature rely almost exclusively on local edge-level comparisons and therefore fail to certify how information actually propagates over long distances. The paper introduces Entropic Curvature, a global, transport-based curvature, and a tractable Weak Entropic Curvature proxy that lower-bounds it. From the proxy it derives a Poincare-type inequality controlling oversmoothing, a transport-entropy generalization bound, and an expansion paradox: sparsity, strong spectral expansion, and positive entropic curvature cannot coexist in large graphs. A lower bound is the useful direction because, as in step 3, the consequences need curvature of at least K.",
      hint: "The paper also turns the theory into three mechanisms: the E-Gate aggregator, the ENT structural encoding and Midpoint-Completion Rewiring (MCR).",
      conceptsExplored: ["math-entropic-curvature-displacement-convexity","mathematics-ollivier-ricci-curvature","math-bakry-emery-curvature-dimension"],
    },
  ],
};
