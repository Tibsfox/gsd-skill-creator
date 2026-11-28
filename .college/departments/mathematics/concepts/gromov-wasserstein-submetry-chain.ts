/**
 * Gromov-Wasserstein Submetry Chain -- mathematics concept (August-2026 arXiv scan, Geometry wing).
 *
 * Source: arXiv:2608.11680 (2026).
 *
 * @module departments/mathematics/concepts/gromov-wasserstein-submetry-chain
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 44 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const gromovWassersteinSubmetryChain: RosettaConcept = {
  id: "math-gromov-wasserstein-submetry-chain",
  name: "Gromov-Wasserstein Submetry Chain",
  domain: 'mathematics',
  description:
    "A submetry is a map between metric spaces sending every closed ball of radius r onto the closed ball of radius r about the image point. Such a map is onto and 1-Lipschitz, and distances between image points equal distances between their fibres, so geometry transfers across it. The Gromov-Wasserstein distance compares metric measure spaces with no common ambient space by coupling their measures and penalising mismatched pairs of distances. The paper (arXiv 2608.11680, 2026) attaches to a metric space Z the nonlinear Lebesgue L^p space of Z-valued maps, the p-Gromov-Wasserstein space of Z-valued kernels and the p-Wasserstein space of probability measures on Z, and proves that the Lebesgue space maps via a submetry onto the Z-GW space, which in turn maps via a submetry onto the Wasserstein space. For 1 < p < infinity, geodesicity of Z is equivalent to geodesicity of each of the three; for p = 1 all three are geodesic even when Z is not. The paper also classifies their Alexandrov curvature bounds by the curvature of Z. Distinct from Optimal Transport, which covers the Wasserstein distance between measures on one common space, this concept adds the submetry chain carrying geodesics and Alexandrov curvature bounds between three families of spaces.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the POT library covers the classical case: ot.emd2(a, b, M) returns the transport cost between two histograms on one space, and ot.gromov.gromov_wasserstein(C1, C2, p, q) couples two spaces given only their distance matrices and weights. A few lines of numpy enumerate maps from a four-point space into Z, send each to its histogram, and confirm that the nearest map with a given histogram sits at the Wasserstein distance.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores each finite space as an Eigen::MatrixXd of pairwise distances with an Eigen::VectorXd of weights. The Gromov-Wasserstein objective is a quadruple loop summing |d1(i,k) - d2(j,l)|^p P(i,j) P(k,l), and a templated metric functor lets the ground space Z vary. A submetry check is a pair of loops over points and radii that compares the image of each ball, kept as a std::set of indices, with the ball about the image point.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a metric is a closure (lambda (x y) ...) and the submetry test is a higher-order predicate: (submetry-p f dx dy points radii) maps over points and radii, builds the image of each ball with remove-if-not and mapcar, and compares it as a set with the ball about (funcall f x) using set-difference in both directions. Composing two maps that pass the test and testing the composite shows why a chain of submetries is again a submetry.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-optimal-transport",
      description: "The Wasserstein space at the bottom of the chain is the optimal-transport metric on probability measures over Z, so this concept takes transport cost as a distance and then studies the geometry of that space.",
    },
    {
      type: "cross-reference",
      targetId: "math-entropic-curvature-displacement-convexity",
      description: "Entropic curvature detects Ricci-type lower bounds through convexity of entropy along Wasserstein geodesics, whereas this concept concerns Alexandrov curvature bounds of the Wasserstein, Gromov-Wasserstein and Lebesgue spaces themselves, read off from the base space Z.",
    },
    {
      type: "analogy",
      targetId: "math-contracting-transport-maps",
      description: "A contracting transport map is 1-Lipschitz and pushes one measure onto another to transfer inequalities; a submetry is 1-Lipschitz and also maps each ball onto a ball, which is what lets geodesics and curvature bounds transfer.",
    },
    {
      type: "cross-reference",
      targetId: "math-geometric-graph-manifold-recovery",
      description: "Manifold recovery measures convergence in Gromov-Hausdorff distance, the smallest worst-case distortion over correspondences; Gromov-Wasserstein distance is its measure-weighted relative, replacing the worst case by a p-th power average over couplings.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
