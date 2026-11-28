/**
 * Metric Dimension Entropy Bound try-session (August-2026 arXiv scan).
 *
 * @module departments/mathematics/try-sessions/metric-dimension-entropy-bound
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const metricDimensionEntropyBoundSession: TrySessionDefinition = {
  id: "math-metric-dimension-entropy-bound-first-steps",
  title: "Metric Dimension: How Few Landmarks Identify Every Vertex?",
  description:
    "Find resolving sets by hand on a path, a cycle and a complete graph, then use entropy to prove that graphs with one dominant distance class need many landmarks, the principle behind the cited bounds for finite geometries.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Draw the path with vertices 1, 2, 3, 4, 5 in a row. Choose vertex 1 as the only landmark and write each vertex distance to it. Then try vertex 3 as the only landmark instead. Which choice tells all five vertices apart?",
      expectedOutcome:
        "From vertex 1 the distances are 0, 1, 2, 3, 4, all different, so {1} is a resolving set and the metric dimension of the path is 1. From vertex 3 the distances are 2, 1, 0, 1, 2: vertices 1 and 5 collide, as do 2 and 4, so {3} does not resolve.",
      hint: "A set resolves the graph when no two vertices have the same list of distances to the landmarks.",
      conceptsExplored: ["math-metric-dimension-entropy-bound"],
    },
    {
      instruction:
        "Take the 6-cycle with vertices 0 to 5. Show that one landmark is never enough, then test the landmark pairs {0, 1} and {0, 3} by writing the pair of distances for every vertex.",
      expectedOutcome:
        "From vertex 0 the distances are 0, 1, 2, 3, 2, 1, so vertices 1 and 5 collide and one landmark fails. With {0, 1} the pairs are (0,1), (1,0), (2,1), (3,2), (2,3), (1,2), all distinct, so the metric dimension of the 6-cycle is 2. The antipodal pair {0, 3} fails: vertices 1 and 5 both read (1,2), and vertices 2 and 4 both read (2,1).",
      hint: "By symmetry every single landmark looks like vertex 0. A reflection of the cycle that fixes both landmarks swaps vertices the landmarks cannot tell apart.",
      conceptsExplored: ["math-metric-dimension-entropy-bound"],
    },
    {
      instruction:
        "Now the complete graph K_8, in which every two vertices are adjacent. What distance list does a vertex outside the landmark set have? Use this to find the metric dimension.",
      expectedOutcome:
        "Every non-landmark is at distance 1 from every landmark, so all non-landmarks share the all-ones list and at most one vertex can be left out. Seven landmarks do work, since each landmark has a single 0 in its own position, so the metric dimension of K_8 is 7, and of K_n it is n - 1. All vertices of K_8 are pairwise at one common distance, an equilateral set, and that is the worst case for landmarks.",
      hint: "Two vertices outside the landmark set cannot be told apart.",
      conceptsExplored: ["math-metric-dimension-entropy-bound","math-equilateral-dimension"],
    },
    {
      instruction:
        "Measure what one landmark tells you in K_8. Pick a vertex X uniformly at random; its identity carries log2(8) = 3 bits. One landmark reports distance 0 with probability 1/8 and distance 1 with probability 7/8. Compute the entropy of that report, then divide 3 bits by it.",
      expectedOutcome:
        "The entropy is (1/8) log2(8) + (7/8) log2(8/7) = 0.375 + 0.1686 = 0.5436 bits, far below the 1 bit a two-valued answer could carry. Then 3 / 0.5436 = 5.52, so at least 6 landmarks are needed. Counting answers alone (2^k >= 8) gives only k >= 3; the true value from the previous step is 7.",
      hint: "The entropy of a report with probabilities p_i is the sum of p_i log2(1/p_i); log2(8/7) is about 0.1926.",
      conceptsExplored: ["math-metric-dimension-entropy-bound"],
    },
    {
      instruction:
        "Turn that calculation into a theorem. Let S be a resolving set with k landmarks in a graph with n vertices and diameter D, and let X be a uniformly random vertex. Justify each link in the chain: log2(n) = H(X) = H(distance list of X) <= sum over landmarks s of H(d(X, s)) <= k times the largest single-landmark entropy.",
      expectedOutcome:
        "The list determines X because S resolves, and X determines the list, so the two have equal entropy; the entropy of a list is at most the sum of the entropies of its entries (subadditivity). Hence k >= log2(n) / max over s of H(d(X, s)). Because a report with at most D + 1 values has entropy at most log2(D + 1), this bound is never weaker than the crude count (D + 1)^k >= n, and it is much stronger when one distance class dominates.",
      hint: "Two random variables that are functions of each other have the same entropy, and joint entropy is at most the sum of the marginal entropies.",
      conceptsExplored: ["math-metric-dimension-entropy-bound"],
    },
    {
      instruction:
        "Try a graph where the typical distance is the largest one. In the rook graph on a q x q board the squares are the vertices and two squares are adjacent when they share a row or a column. From any square, 1 square is at distance 0, 2(q - 1) are at distance 1 and (q - 1)^2 are at distance 2. Compute the entropy bound for q = 4, q = 16 and q = 32, and compare each with the crude count 3^k >= q^2.",
      expectedOutcome:
        "q = 4: probabilities 1/16, 6/16, 9/16, entropy 1.2476 bits, bound 4 / 1.2476 = 3.21, so at least 4 landmarks (crude count: 3); the squares (1,1), (1,2), (2,3), (3,3) do resolve the board, so the metric dimension is exactly 4. q = 16: 225 of 256 squares (about 88%) are at distance 2, entropy 0.5574 bits, bound 8 / 0.5574 = 14.35, so at least 15 (crude count: 6). q = 32: entropy 0.3407 bits, bound 10 / 0.3407 = 29.35, so at least 30 (crude count: 7). The entropy bound roughly doubles when q doubles.",
      hint: "For q = 16 the probabilities are 1/256, 30/256 and 225/256. Two squares are at distance 1 when they share a row or column and at distance 2 otherwise; a short loop over all 16 squares checks the proposed resolving set.",
      conceptsExplored: ["math-metric-dimension-entropy-bound"],
    },
    {
      instruction:
        "Connect to the paper. In arXiv 2608.27788 the graphs are classical dual polar graphs and the lower bound uses opposition as the typical distance. Its headline is μ(Γ(q,d,e)) = Θ_{d,e}(q^e) for d ≥ 2 and e > 0, with rank and type fixed and q tending to infinity through the admissible field orders. Say which half of a Θ statement an entropy argument can supply, what the other half needs, and how the abstract supplies it.",
      expectedOutcome:
        "Entropy supplies the lower bound: a landmark whose report almost always falls in one class carries little information, so many landmarks are forced. The upper bound needs an explicit resolving set; the abstract takes, for each of a constant number of (d-1)-dimensional singular subspaces, all generators containing it. Matching orders give the Θ, with constants depending on d and e. For Grassmann graphs, bilinear forms graphs and attenuated-space schemes the abstract reports lower bounds of the same exponential order as the known incidence constructions.",
      hint: "The rook graph showed the same pattern in miniature: the dominant class is the largest distance and the entropy bound grows roughly in proportion to q.",
      conceptsExplored: ["math-metric-dimension-entropy-bound"],
    },
  ],
};
