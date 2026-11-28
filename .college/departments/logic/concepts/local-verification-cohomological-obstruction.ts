/**
 * Local Verification Cohomological Obstruction -- logic concept (August-2026 arXiv scan, Applied Logic wing).
 *
 * Source: arXiv:2608.11252 (2026).
 *
 * @module departments/logic/concepts/local-verification-cohomological-obstruction
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 34 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const localVerificationCohomologicalObstruction: RosettaConcept = {
  id: "logic-local-verification-cohomological-obstruction",
  name: "Local Verification Cohomological Obstruction",
  domain: 'logic',
  description:
    "Cover a space of contexts by overlapping patches; draw a vertex per patch, an edge per pairwise overlap and a triangle per triple overlap, giving the nerve. Evidence carrying a conclusion between neighbouring patches is a number on each oriented edge, a 1-cochain, and chaining evidence adds those numbers along a path. The total is the same along every path exactly when the cochain is exact, the difference of one potential on the vertices. The Hodge decomposition splits a cochain into a gradient part, a curl part visible as a non-zero sum around a filled triangle, and a harmonic part that passes every triangle test yet, unless zero, has a non-zero sum around some loop enclosing a hole. One 2026 theory (arXiv 2608.11252, 2026) models agent evidence this way and proves that no family of simplex-supported consistency checks can distinguish omega from omega+h for harmonic h, which nonetheless generates non-zero disagreement between valid paths; detection requires a statistic on a cycle basis. Distinct from hourglass persistence, which uses persistent homology to rate load-bearing paths, this concept states a local-to-global obstruction: where the nerve has a hole, checks on single steps and overlaps cannot certify path-independence.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python builds the vertex-to-edge incidence matrix B1 and the edge-to-triangle matrix B2 as numpy arrays, with the evidence as a vector w over oriented edges. np.linalg.lstsq against B1 gives the potential and the gradient part, a second fit against B2.T gives the curl part, and the remainder is harmonic. networkx.cycle_basis lists independent loops; summing w around each gives the statistic that the triangle test B2 @ w cannot see.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the complex as Eigen::SparseMatrix incidence operators, D0 from vertices to edges and D1 from edges to triangles, with the evidence in an Eigen::VectorXd. Eigen::LeastSquaresConjugateGradient projects it onto the columns of D0 for the gradient part and of D1 transposed for the curl part; the residual is harmonic. Each non-tree edge of a spanning tree closes one cycle, and the evidence summed around it is a cycle statistic.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares type Edge = Edge Text Text Float for source, target and weight, and keeps the evidence network as a List Edge. A pure function integrate folds weights along a path, negating any edge walked backwards, so two paths with the same endpoints can be compared directly. A breadth-first spanning tree assigns potentials, each remaining edge closes one cycle, and the list of cycle sums is the report.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "mathematics-hourglass-persistence",
      description: "Hourglass persistence follows the longest-lived one-dimensional homology feature of a filtered complex to rate load-bearing paths; here a one-dimensional class carries harmonic evidence that makes valid reasoning paths disagree while every local check passes.",
    },
    {
      type: "cross-reference",
      targetId: "logic-local-completeness-abstract-interpretation",
      description: "Local completeness certifies a program analysis at one precondition so that results compose; this concept marks a limit on composing local certificates, since evidence consistent on every overlap can still disagree around a loop.",
    },
    {
      type: "analogy",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "A runtime monitor that sees only a finite prefix must sometimes answer inconclusive about a property of infinite traces; checks confined to single simplices are similarly unable to decide path-independence, a property of whole cycles.",
    },
    {
      type: "cross-reference",
      targetId: "math-chip-firing-graph-riemann-roch",
      description: "Chip firing works with the graph Laplacian and the genus |E| - |V| + 1, which counts the independent cycles of a connected graph; on a nerve without triangles that count is the dimension of the harmonic evidence space.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
