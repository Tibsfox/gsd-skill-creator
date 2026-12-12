/**
 * Critical Patch Size Nonlocal Dispersal -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2601.06681 (2026).
 *
 * @module departments/adaptive-systems/concepts/critical-patch-size-nonlocal-dispersal
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 104 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const criticalPatchSizeNonlocalDispersal: RosettaConcept = {
  id: "adaptive-systems-critical-patch-size-nonlocal-dispersal",
  name: "Critical Patch Size Nonlocal Dispersal",
  domain: 'adaptive-systems',
  description:
    "A population living in a finite habitat gains individuals by growth inside it and loses them as dispersal carries them across its edge. Boundary losses weigh most in small habitats, so persistence has a threshold: below a critical patch size losses win and extinction follows whatever the starting population. Tadej, Martinez-Garcia and Hecht analyse a generalized Klausmeier model of vegetation in water-limited ecosystems with non-local plant dispersal and identify a critical patch size governed by the trade-off between local growth and boundary losses; habitats smaller than this threshold lead to inevitable extinction (arXiv 2601.06681, 2026). They also derive a critical maximal biomass density below which the population collapses to a desert state, regardless of the domain size, and determine stability criteria for stationary solutions, describing the emergence of stable, non-trivial biomass distributions. Numerical experiments comparing sub-Gaussian and super-Gaussian kernels confirm that non-local dispersal, particularly with fat tails, lets vegetation persist in smaller, fragmented habitats than classical local diffusion models predict. Distinct from Yaglom limits, which describe the law of the trajectories that survive in a system with a hole, this concept gives a deterministic persistence threshold for the whole population, plus a density threshold that no habitat size can rescue.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, split the habitat into N cells, build the growth-and-dispersal matrix R times K restricted to the patch with numpy, dropping individuals that land outside, and take its largest eigenvalue with numpy.linalg.eigvals; the population persists when it exceeds 1. Sweeping N for a nearest-neighbour kernel and for a peaked, long-reaching kernel of equal variance locates the critical patch size of each.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, store the dispersal kernel as a std::vector<double> of jump probabilities and assemble the patch matrix in an Eigen::MatrixXd, zeroing jumps that leave the habitat. Power iteration, multiplying a positive Eigen::VectorXd repeatedly and normalizing, converges to the dominant eigenvalue; a loop over patch sizes stops at the first size whose growth-scaled eigenvalue exceeds 1.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, a kernel is an association list from jump distance to probability, such as ((0 . 0.5) (1 . 0.25) (-1 . 0.25)), and one generation is a function that multiplies a list of cell densities by the growth factor, redistributes them by the kernel and discards mass landing outside the patch. Iterating that function and watching whether total mass grows or shrinks gives the persistence verdict, and a loop over patch lengths finds the threshold.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "math-yaglom-limits-open-dynamical-systems",
      description: "A habitat edge that removes dispersing individuals acts like the hole of an open system; Yaglom limits give the law of the surviving trajectories, while the critical patch size decides whether the population grows at all.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-invasion-criteria-backward-bifurcation",
      description: "In linearized patch models the threshold sits where the principal eigenvalue of growth and dispersal crosses zero; invasion criteria backward bifurcation warns that such principal-eigenvalue invasion rates are local conditions that need not settle long-run outcomes.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-growth-extinction-hedging-tradeoff",
      description: "Both separate growth from extinction: hedging balances average growth against extinction risk in a switching environment, while the critical patch size is a spatial threshold below which boundary losses make extinction inevitable.",
    },
    {
      type: "dependency",
      targetId: "math-perron-frobenius-centrality",
      description: "On a lattice habitat, persistence is decided by the dominant eigenvalue of the non-negative growth-and-dispersal matrix restricted to the patch, the eigenvalue Perron-Frobenius theory makes well defined for non-negative matrices.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
