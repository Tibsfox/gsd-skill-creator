/**
 * Frechet Barycenters CAT Kappa Spaces try-session (October-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/frechet-barycenters-cat-kappa-spaces
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const frechetBarycentersCatKappaSpacesSession: TrySessionDefinition = {
  id: "math-frechet-barycenters-cat-kappa-spaces-first-steps",
  title: "Frechet Barycenters on the Sphere: Unique Without Convexity",
  description:
    "Compute Frechet functions on a line, a circle and a sphere to see the mean generalise, uniqueness fail for antipodal masses, and a barycenter stay unique where the squared distance is no longer convex.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "On the real line put equal mass on the points 0, 1 and 5. Write the Frechet function F(x) = ((x - 0)^2 + (x - 1)^2 + (x - 5)^2)/3, find its minimiser, and rewrite F(x) as its minimum value plus a term in the distance from x to the minimiser.",
      expectedOutcome:
        "F(x) = (x - 2)^2 + 14/3. The minimiser is the ordinary mean 2, the minimum 14/3 (about 4.667) is the variance, and F exceeds its minimum by exactly the squared distance to the barycenter: in flat space the Frechet function is strongly convex.",
      hint: "Expand to x^2 - 4x + 26/3 and complete the square.",
      conceptsExplored: ["math-frechet-barycenters-cat-kappa-spaces","data-measures-of-center"],
    },
    {
      instruction:
        "On the unit circle, with arc length as distance, put equal mass at the angles 0 and pi. For theta between 0 and pi the Frechet function is F(theta) = (theta^2 + (pi - theta)^2)/2. Minimise it, then use symmetry for the other half of the circle.",
      expectedOutcome:
        "On the upper half the minimum is at theta = pi/2 with F = pi^2/4, about 2.467 (at theta = 0 or pi, F = pi^2/2, about 4.935). By reflection theta = -pi/2 is a second minimiser with the same value. The barycenter is not unique: antipodal support is too large.",
      hint: "dF/dtheta = 2*theta - pi.",
      conceptsExplored: ["math-frechet-barycenters-cat-kappa-spaces"],
    },
    {
      instruction:
        "On the unit sphere take two points A and B at great-circle distance D < pi, with equal mass. Use the triangle inequality d(x, A) + d(x, B) >= D and the inequality (u^2 + v^2)/2 >= ((u + v)/2)^2 to show that the midpoint M of the arc AB is the only barycenter. Evaluate F(M) for D = 2*pi/3.",
      expectedOutcome:
        "For every x, F(x) = (d(x, A)^2 + d(x, B)^2)/2 >= ((d(x, A) + d(x, B))/2)^2 >= D^2/4, with equality only when both distances equal D/2, which forces x to be the midpoint of the unique shortest arc. So the barycenter exists and is unique for every D < pi, and F(M) = D^2/4 = pi^2/9, about 1.097, when D = 2*pi/3. No convexity was used.",
      hint: "Equality in the second inequality needs u = v; equality in the triangle inequality puts x on the shortest arc.",
      conceptsExplored: ["math-frechet-barycenters-cat-kappa-spaces"],
    },
    {
      instruction:
        "Test convexity of the squared distance to the north pole N along a geodesic. Take P1 and P2 at angle 60 degrees from N, with longitudes 0 and 90 degrees; find the midpoint of the great-circle arc P1P2 by normalising P1 + P2, and compare d(mid, N)^2 with d(P1, N)^2. Repeat with P1 and P2 at angle 120 degrees from N.",
      expectedOutcome:
        "At 60 degrees the midpoint is 50.77 degrees from N: squared distance 0.785 against 1.097 at both endpoints, below the chord as convexity requires. At 120 degrees the midpoint is 129.23 degrees from N: squared distance 5.087 against 4.386 at both endpoints, above the chord, so the squared distance to N is not convex along this geodesic. On the unit sphere the squared distance to a point stops being convex beyond distance pi/2 from it.",
      hint: "For unit vectors d(x, N) = arccos of the z-coordinate of x. The arc between two points of equal latitude bows toward the nearer pole.",
      conceptsExplored: ["math-frechet-barycenters-cat-kappa-spaces"],
    },
    {
      instruction:
        "Return to the two-point measure of step 3 with D = 2*pi/3: put A and B on the equator at longitudes -60 and +60 degrees. Evaluate the Frechet function at B and at the points Q+ and Q- on the meridian of B at latitudes +30 and -30 degrees. B is the midpoint of the geodesic from Q- to Q+. What do the three values say?",
      expectedOutcome:
        "F(B) = (2*pi/3)^2/2, about 2.193. At Q+ and Q-, d(Q, B) = pi/6 and cos d(Q, A) = cos(30 degrees) * cos(120 degrees) = -0.433, so d(Q, A) is about 2.019 and F(Q) is about 2.175. The midpoint value 2.193 exceeds both endpoint values 2.175, so this Frechet function is not geodesically convex, although step 3 showed that its minimiser is unique. Uniqueness can outlive convexity.",
      hint: "Spherical law of cosines in latitude and longitude: cos d = sin(lat1) sin(lat2) + cos(lat1) cos(lat2) cos(difference of longitudes).",
      conceptsExplored: ["math-frechet-barycenters-cat-kappa-spaces"],
    },
    {
      instruction:
        "Estimate a barycenter recursively with a standard scheme, the inductive mean: set S_1 = X_1 and let S_n be the point a fraction 1/n of the way along the geodesic from S_(n-1) to X_n. Run it on the line with the samples 0, 1, 5. Then run it on the unit sphere with X_1 = (1, 0, 0), X_2 = (0, 1, 0), X_3 = (0, 0, 1), and compare with the symmetric point (1, 1, 1)/sqrt(3), which is the barycenter of these three points.",
      expectedOutcome:
        "On the line S_2 = 0.5 and S_3 = 0.5 + 4.5/3 = 2, exactly the mean. On the sphere S_2 = (1, 1, 0)/sqrt(2) and S_3 is 30 degrees along the 90 degree arc toward X_3: S_3 = (0.612, 0.612, 0.5), at latitude 30 degrees, while the barycenter sits at latitude 35.26 degrees with Frechet value about 0.913. The recursive estimate misses by 5.26 degrees and changes when the samples are reordered: in a curved space a recursive average and the minimiser of the empirical Frechet function are different estimators, and each needs its own error bound.",
      hint: "The arc from S_2 to X_3 is 90 degrees long, so one third of it is 30 degrees: S_3 = cos(30 degrees) S_2 + sin(30 degrees) X_3.",
      conceptsExplored: ["math-frechet-barycenters-cat-kappa-spaces"],
    },
    {
      instruction:
        "Connect to arXiv 2610.17909. Using steps 3 to 6, say in your own words which regime the paper works in, why arguments based on convexity are unavailable there, and which two estimators it bounds.",
      expectedOutcome:
        "The paper studies Frechet functions and barycenters in metric spaces with curvature bounded above by a positive constant in the sense of Alexandrov, in the regime where existence and uniqueness of the barycenter are guaranteed but convexity typically fails, as in step 5. Existing results typically rely on a support small enough that the squared distance, and thus the Frechet function, is strongly geodesically convex, which is the assumption missing here. The paper develops new geometric properties of these spaces, including a quantitative four-point inequality and a geodesic stability result, and using these tools establishes new finite sample error bounds for two statistical estimators, the empirical barycenter and the iterated barycenter, as well as new results on sparse representations and approximations of barycenters.",
      hint: "Step 3 gave uniqueness with no convexity at all, and step 5 showed the convexity failing for the same measure.",
      conceptsExplored: ["math-frechet-barycenters-cat-kappa-spaces"],
    },
  ],
};
