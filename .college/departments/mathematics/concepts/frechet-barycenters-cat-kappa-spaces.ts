/**
 * Frechet Barycenters CAT Kappa Spaces -- mathematics concept (October-2026 arXiv, Geometry wing).
 *
 * Source: arXiv:2610.17909 (2026).
 *
 * @module departments/mathematics/concepts/frechet-barycenters-cat-kappa-spaces
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 67 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const frechetBarycentersCatKappaSpaces: RosettaConcept = {
  id: "math-frechet-barycenters-cat-kappa-spaces",
  name: "Frechet Barycenters CAT Kappa Spaces",
  domain: 'mathematics',
  description:
    "The Frechet function of a probability measure on a metric space sends each point x to its mean squared distance from a point drawn from the measure, and a barycenter minimises it; in Euclidean space this is the ordinary mean. A CAT(kappa) space is a geodesic metric space whose small triangles are no fatter than triangles in the model surface of constant curvature kappa, Alexandrov's form of an upper curvature bound. For kappa at most zero the squared distance is strongly geodesically convex and barycenters are unique; for positive kappa, as on a sphere, convexity needs small supports, and antipodal masses show uniqueness can fail. The paper (arXiv 2610.17909, 2026) works in the sharper regime where existence and uniqueness of the barycenter are guaranteed but convexity typically fails, develops a quantitative four-point inequality and a geodesic stability result, and establishes finite sample error bounds for the empirical barycenter and the iterated barycenter, with results on sparse representations and approximations. Distinct from measure quantization, which chooses n points in Euclidean space where, under squared distortion, each cell's optimum is its ordinary mean; this is one average in a curved space under an upper curvature bound.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, points on the unit sphere are numpy unit vectors and the geodesic distance is arccos(clip(x @ p, -1, 1)). The Frechet function is the mean of squared distances over a sample array; the empirical barycenter comes from iterating a Riemannian gradient step with log and exp maps (geomstats packages this as FrechetMean), and a recursive estimate is a running slerp toward each new point with weight 1/n.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds sphere points as Eigen::Vector3d and computes distance with std::acos of a clamped dot product. Log and exp maps are small inline functions, and a fixed-step loop x = exp_x(mean of log_x(p_i)) descends the Frechet function with no heap allocation. A templated Manifold policy class supplying dist, log and exp lets the same barycenter routine run on a sphere or a hyperbolic model.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the space is passed as closures: (frechet dist points) returns the function sending x to its mean squared distance, and (barycenter exp-map log-map points x0) repeats a gradient step until the update is small. The recursive mean is a reduce over the sample list that moves the running point toward each new one by the fraction 1/n, so changing the space means changing three functions, not the algorithm.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-measure-quantization",
      description: "Measure quantization summarises a measure on Euclidean space by n points, where under squared distortion each cell's best point is its ordinary mean; the Frechet barycenter is the one-point summary in a curved metric space, where convexity can fail.",
    },
    {
      type: "cross-reference",
      targetId: "math-bakry-emery-curvature-dimension",
      description: "Bakry-Emery curvature-dimension conditions express a lower Ricci bound as an operator inequality; a CAT(kappa) condition is an upper curvature bound stated by comparing triangles, and it governs uniqueness and stability of barycenters.",
    },
    {
      type: "cross-reference",
      targetId: "math-optimal-transport",
      description: "Optimal transport makes probability measures into a metric space under the Wasserstein distance, and averaging measures there is a Frechet barycenter problem with the same minimise-mean-squared-distance definition used here.",
    },
    {
      type: "dependency",
      targetId: "data-measures-of-center",
      description: "The arithmetic mean is the minimiser of the sum of squared deviations; the Frechet barycenter keeps that variational definition and replaces differences by distances, so it reduces to the mean in Euclidean space.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-trust-weighted-bregman-consensus",
      description: "A Frechet barycenter minimises mean squared distance to points drawn from a measure and is the ordinary mean in Euclidean space; trust-weighted Bregman consensus revises each agent's estimate to a weighted divergence-minimising barycenter, which for squared Euclidean distance is the weighted average.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
