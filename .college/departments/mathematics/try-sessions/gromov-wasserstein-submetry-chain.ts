/**
 * Gromov-Wasserstein Submetry Chain try-session (August-2026 arXiv scan).
 *
 * @module departments/mathematics/try-sessions/gromov-wasserstein-submetry-chain
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const gromovWassersteinSubmetryChainSession: TrySessionDefinition = {
  id: "math-gromov-wasserstein-submetry-chain-first-steps",
  title: "Gromov-Wasserstein Submetry Chain: Carrying Geometry Down a Ladder of Spaces",
  description:
    "Test the ball-onto-ball definition of a submetry by hand, watch the map from Z-valued maps to their laws pass that test on a two-point space, and see the p = 1 and 1 < p < infinity cases split the way the cited paper proves in general.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "On the real line with distance |x - y|, take f(x) = |x| into the half-line [0, infinity). A submetry must send the closed ball of radius r about x onto the closed ball of radius r about f(x). Check this for x = 3, r = 1 and for x = 0.5, r = 1. Then run the same test on g(x) = x/2 from the line to itself with x = 0, r = 1.",
      expectedOutcome:
        "For f, the ball [2, 4] maps onto [2, 4], and the ball [-0.5, 1.5] maps onto [0, 1.5], which is exactly the ball of radius 1 about 0.5 inside the half-line, so f passes both tests. For g, the ball [-1, 1] maps onto [-0.5, 0.5], strictly smaller than the ball [-1, 1] about g(0) = 0, so g is 1-Lipschitz but not a submetry.",
      hint: "A 1-Lipschitz map sends a ball into the ball of the same radius; a submetry must also fill it.",
      conceptsExplored: ["math-gromov-wasserstein-submetry-chain"],
    },
    {
      instruction:
        "Compose two submetries: project the plane onto the line by (x, y) -> x, then apply x -> |x|. Follow the closed disc of radius 1 about (0.5, 7) through both maps. Then, for the composite map (x, y) -> |x|, compute the distance in the plane between the fibre over 2 and the fibre over 5.",
      expectedOutcome:
        "The disc projects onto [-0.5, 1.5], which folds onto [0, 1.5], the ball of radius 1 about 0.5 in the half-line, so the composite is again a submetry. The fibre over 2 is the pair of vertical lines x = 2 and x = -2, the fibre over 5 is the pair x = 5 and x = -5, and the closest two lines are 3 apart, equal to |2 - 5|. Distance downstairs is distance between fibres upstairs.",
      hint: "A fibre is the set of all points sent to one value. Compare all four pairs of lines and keep the smallest gap.",
      conceptsExplored: ["math-gromov-wasserstein-submetry-chain","math-contracting-transport-maps"],
    },
    {
      instruction:
        "Let Z be two points 0 and 1 at distance 1, and let the base space be four points of weight 1/4 each. A Z-valued map is then a string of four bits, and the L^p distance between two maps is (h/4)^(1/p), where h counts the positions where they differ. Send each map to its law, the pair (fraction of zeros, fraction of ones). For f = 1100 and g = 0111 compute the L^1 distance and the Wasserstein-1 distance between the laws, then find a map with the same law as g that is as close to f as possible.",
      expectedOutcome:
        "f and g differ in 3 positions, so their L^1 distance is 3/4. Their laws are (1/2, 1/2) and (1/4, 3/4); moving mass 1/4 across distance 1 gives Wasserstein-1 distance 1/4, which is smaller, as a 1-Lipschitz map requires. The map 1110 (1101 works equally) has law (1/4, 3/4) and differs from f in 1 position, at L^1 distance exactly 1/4. The Wasserstein distance is attained by a map in the fibre over the target law, which is the ball-onto-ball property.",
      hint: "Here the Wasserstein distance between two laws is the smallest L^p distance between maps having those laws. Rearranging the bits of g never changes its law.",
      conceptsExplored: ["math-gromov-wasserstein-submetry-chain","math-optimal-transport"],
    },
    {
      instruction:
        "Z = {0, 1} has no midpoint between its two points, so it is not a geodesic space. Its Wasserstein space is the set of laws (1 - t, t) for t in [0, 1], and the distance between the laws with parameters s and t is |s - t|^(1/p). For p = 1 find a midpoint of the laws t = 0 and t = 1. For p = 2 show that no midpoint exists. Then, on the base space [0, 1] with length measure, let f_t equal 1 on [0, t) and 0 elsewhere, and compute the L^1 distance between f_s and f_t.",
      expectedOutcome:
        "For p = 1 the distance is |s - t|, so the Wasserstein space is a copy of the interval [0, 1] and t = 1/2 is a midpoint, at distance 1/2 from both ends. For p = 2 the end laws are at distance 1, and a midpoint with parameter m would need sqrt(m) = 1/2 and sqrt(1 - m) = 1/2, forcing m = 1/4 and m = 3/4 at once; the candidate t = 1/2 sits at about 0.707 from each end. The maps f_s and f_t differ on a set of length |s - t|, so their L^1 distance is |s - t|, and t -> f_t is a geodesic of Z-valued maps lying over the Wasserstein geodesic.",
      hint: "A midpoint m of a and b satisfies d(a, m) = d(m, b) = d(a, b)/2. The cheapest plan moves mass |s - t| across distance 1. The four-point base of the previous step is too coarse to hold midpoints; an interval is not.",
      conceptsExplored: ["math-gromov-wasserstein-submetry-chain","math-optimal-transport"],
    },
    {
      instruction:
        "Now compare two spaces that share no ambient space. X has two points at distance 1 and Y has two points at distance 2, each with weights (1/2, 1/2). A coupling is a 2 x 2 matrix P with diagonal entries a and off-diagonal entries 1/2 - a. The Gromov-Wasserstein objective for p = 2 is the sum over all pairs (i, j), (k, l) of (d_X(i, k) - d_Y(j, l))^2 P(i, j) P(k, l). Evaluate it for the matching a = 1/2 and for the independent coupling a = 1/4.",
      expectedOutcome:
        "With b = 1/2 - a the sum equals 1/2 + 16ab. The matching a = 1/2 gives 1/2: the only mismatched pairs set distance 1 against distance 2, with total weight 1/2. The independent coupling gives 1/2 + 1 = 3/2. The minimum over couplings is 1/2, reached at a = 1/2 and a = 0, with square root about 0.707; conventions differ on a final factor of 1/2, so quote the sum itself. Only the internal distances of X and Y were used, never a map between them.",
      hint: "There are 16 terms; those with (i, j) = (k, l) vanish. Group the rest by whether i = k and whether j = l.",
      conceptsExplored: ["math-gromov-wasserstein-submetry-chain","math-geometric-graph-manifold-recovery"],
    },
    {
      instruction:
        "Assemble the ladder. The cited paper (arXiv 2608.11680, 2026) attaches to a metric space Z the nonlinear Lebesgue L^p space of Z-valued maps, the p-Gromov-Wasserstein space of Z-valued kernels and the p-Wasserstein space of probability measures on Z. State its first main result, then say which of your earlier computations illustrate the consequences it draws for geodesics.",
      expectedOutcome:
        "The paper proves that the nonlinear Lebesgue space maps via a submetry onto the Z-GW space, which in turn maps via a submetry onto the Wasserstein space; by the second step the composite is a submetry too. It proves that for 1 < p < infinity geodesicity of Z is equivalent to geodesicity of each of the three spaces, while for p = 1 all three are geodesic even when Z is not, matching the two-point example at p = 2 and at p = 1. It also characterizes geodesics in the Z-GW space as generalized interpolations and classifies Alexandrov curvature bounds for these spaces in terms of the curvature of Z.",
      hint: "The law map of the third step went straight from maps to measures; the paper places the Z-GW space between those two levels.",
      conceptsExplored: ["math-gromov-wasserstein-submetry-chain","math-optimal-transport","math-entropic-curvature-displacement-convexity"],
    },
  ],
};
