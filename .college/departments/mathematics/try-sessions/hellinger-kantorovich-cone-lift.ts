/**
 * Hellinger-Kantorovich Cone Lift try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/mathematics/try-sessions/hellinger-kantorovich-cone-lift
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const hellingerKantorovichConeLiftSession: TrySessionDefinition = {
  id: "math-hellinger-kantorovich-cone-lift-first-steps",
  title: "Hellinger-Kantorovich: Unequal Masses as Transport on a Cone",
  description:
    "Compute the Hellinger-Kantorovich distance between point masses by hand, see mass and position trade off on the cone, and connect the picture to the result that the cone lift preserves local Riemannian geometry.",
  estimatedMinutes: 23,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Put a point mass of size 1 and a point mass of size 4 at the same location x. Explain why a Wasserstein distance between them is not defined, then compute the squared Hellinger-type cost (sqrt(a) - sqrt(b))^2 of changing one mass into the other in place.",
      expectedOutcome:
        "A coupling needs both marginals to have the same total mass, and 1 is not 4, so no transport plan exists. The in-place cost is (1 - 2)^2 = 1: masses are compared through their square roots.",
      hint: "Kantorovich's row and column sums must both add up to the same total.",
      conceptsExplored: ["math-hellinger-kantorovich-cone-lift","math-optimal-transport","math-information-geometry"],
    },
    {
      instruction:
        "Build the cone. A cone point is (x, r) with r >= 0, standing for mass r^2 at x, and the squared cone distance is r0^2 + r1^2 - 2 r0 r1 cos(min(d, pi)) with d the base distance. Lift the two masses of step 1 and compute their cone distance. Then compute the cone distance between (x, 1) and (y, 1) when d(x, y) = pi/3.",
      expectedOutcome:
        "The lifts are (x, 1) and (x, 2); with d = 0 the squared distance is 1 + 4 - 4 = 1, matching step 1. For two radius-1 points at angle pi/3 it is 1 + 1 - 2*(1/2) = 1, so the cone distance is 1: the chord of a unit circle subtending 60 degrees.",
      hint: "This is the law of cosines: the cone over a short arc is a flat sector of the plane in polar coordinates.",
      conceptsExplored: ["math-hellinger-kantorovich-cone-lift"],
    },
    {
      instruction:
        "Use the two-point formula HK^2 = a + b - 2 sqrt(ab) cos(min(d, pi/2)) (in the convention where the cone distance above is used). Compute HK for a = b = 1 at d = pi/3 and compare with the Wasserstein-2 distance between the same unit masses. Then compute HK for a = 1, b = 4 at d = pi/3.",
      expectedOutcome:
        "For a = b = 1: HK^2 = 2 - 2*(1/2) = 1, so HK = 1, less than the Wasserstein-2 distance pi/3, about 1.047. For a = 1, b = 4: HK^2 = 1 + 4 - 2*2*(1/2) = 3, so HK = sqrt(3), about 1.732.",
      hint: "sqrt(ab) = 2 when a = 1 and b = 4; cos(pi/3) = 1/2.",
      conceptsExplored: ["math-hellinger-kantorovich-cone-lift","math-optimal-transport"],
    },
    {
      instruction:
        "Move the two unit masses far apart: d = 2, which exceeds pi/2. Compute HK and the Wasserstein-2 distance, and say what the optimal strategy must be.",
      expectedOutcome:
        "min(d, pi/2) = pi/2 and cos(pi/2) = 0, so HK^2 = 1 + 1 = 2 and HK = sqrt(2), about 1.414, against a Wasserstein-2 distance of 2. Beyond pi/2 nothing is transported: the source mass is destroyed (cost 1) and the target mass created (cost 1), and the distance stops growing with d.",
      hint: "The cost a + b is the Hellinger-type cost of sending each mass to zero through the apex of the cone.",
      conceptsExplored: ["math-hellinger-kantorovich-cone-lift"],
    },
    {
      instruction:
        "Return to two unit masses at d = pi/3. The lifted geodesic is the straight chord between the cone points, drawn in the flat sector. Find the radius of the chord's midpoint and the mass it represents.",
      expectedOutcome:
        "The midpoint of two unit vectors at angle pi/3 has length cos(pi/6), about 0.866, so the mass at the halfway time is 0.866^2 = 0.75. The travelling mass sits halfway between x and y and has shrunk from 1 to 0.75 before growing back: position and mass change together.",
      hint: "|(u + v)/2|^2 = (1 + cos(theta))/2 for unit vectors at angle theta.",
      conceptsExplored: ["math-hellinger-kantorovich-cone-lift","math-entropic-curvature-displacement-convexity"],
    },
    {
      instruction:
        "Parallel transport on this flat sector is trivial in Cartesian coordinates: a vector stays constant. Take the vector that points radially outward with length 1 at angle 0 and transport it to a point at angle pi/3. Give its radial and angular components there.",
      expectedOutcome:
        "The vector is still the Cartesian (1, 0). At angle pi/3 its radial component is cos(pi/3) = 0.5 and its angular component is -sin(pi/3), about -0.866. A direction that meant pure mass growth at the start has become mostly spatial motion: parallel transport on the cone mixes the mass and space directions.",
      hint: "Project (1, 0) onto the radial unit vector (cos t, sin t) and the angular unit vector (-sin t, cos t) at t = pi/3.",
      conceptsExplored: ["math-hellinger-kantorovich-cone-lift"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2605.24329). From the abstract, state what is preserved by the cone representation and along what, what the constructive procedure yields, how parallel transport on HK space is then approximated, and what the simulations reveal. Relate the last point to steps 5 and 6.",
      expectedOutcome:
        "You state: the cone representation of the HK geometry via the Wasserstein metric preserves the local Riemannian geometry along a class of lifted geodesics; the procedure produces a Wasserstein geodesic on the cone and an explicit isometry of tangent spaces between HK geodesics and their Wasserstein lifts; parallel transport is approximated by lifting to the cone and applying Wasserstein parallel transport tools, circumventing the high-dimensional PDE arising from the HK covariant derivative; simulations reveal that the HK geometry couples spatial and mass variation through the geometry of the cone, as the 0.75 midpoint mass and the rotated vector illustrate in the smallest case.",
      hint: "The abstract also reports closed-form expressions for the covariant derivative and parallel transport on Euclidean metric cones, using the theory of warped-product manifolds.",
      conceptsExplored: ["math-hellinger-kantorovich-cone-lift"],
    },
  ],
};
