/**
 * Causal Graph Confidence Regions try-session (November-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/causal-graph-confidence-regions
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const causalGraphConfidenceRegionsSession: TrySessionDefinition = {
  id: "data-science-causal-graph-confidence-regions-first-steps",
  title: "Causal Graph Confidence Regions: From One Estimated Graph to a Covered Set",
  description:
    "Enumerate the causal structures on three variables, order them by model inclusion, and see how one borderline independence test turns a single estimated graph into a set that can carry a coverage guarantee.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take three variables X, Y, Z. Count the directed acyclic graphs on them, then group graphs that imply the same conditional independences (same skeleton and same colliders with non-adjacent parents) into Markov equivalence classes. Each class is one CPDAG. How many CPDAGs are there with 0, 1, 2 and 3 edges?",
      expectedOutcome:
        "There are 25 DAGs: 1 with no edge, 6 with one edge, 12 with two edges and 6 with three. They fall into 11 CPDAGs: 1 empty graph, 3 single-edge graphs (the direction of a lone edge cannot be identified), 6 two-edge graphs (for each of the 3 two-edge skeletons, one class holding the two chains and the fork, and one class holding the collider alone), and 1 complete graph holding all 6 acyclic orientations. Observational data can at best pick one of these 11, not one of the 25.",
      hint: "Each of the three pairs is oriented one of two ways or left unconnected, giving 27 graphs, of which 2 are directed cycles.",
      conceptsExplored: ["data-science-causal-graph-confidence-regions","data-science-d-separation","data-science-markov-boundary-causal-discovery"],
    },
    {
      instruction:
        "Order the CPDAGs by model inclusion: G1 is below G2 when every conditional independence implied by G2 is also implied by G1, so G1 describes a smaller set of distributions. Write the independences implied by the chain X - Y - Z and by the collider X -> Y <- Z. Is either below the other? Which single-edge graphs lie below both?",
      expectedOutcome:
        "The chain implies only that X is independent of Z given Y; the collider implies only that X is independent of Z marginally. Neither statement contains the other, so the two graphs are incomparable even though they share a skeleton: the order is partial, not a ranking. The single-edge graphs X - Y and Y - Z lie below both, since a graph with Z (or X) isolated implies both independences; the single edge X - Z lies below neither. The empty graph is the bottom element and the complete graph, which implies no independence, is the top.",
      hint: "Use d-separation: a non-collider on a path blocks it when conditioned on, and a collider blocks it when not conditioned on.",
      conceptsExplored: ["data-science-causal-graph-confidence-regions","data-science-d-separation"],
    },
    {
      instruction:
        "See why one estimated graph is fragile. The PC algorithm removes the edge between two variables when a conditional independence test does not reject. With n = 103 observations and no conditioning variables, the Fisher z statistic is sqrt(n - 3) * atanh(r). Compute it for a sample correlation r = 0.20 and for r = 0.19, and compare with the 5 percent two-sided threshold 1.96.",
      expectedOutcome:
        "sqrt(100) = 10. For r = 0.20, atanh(0.20) = 0.2027 and the statistic is 2.03, above 1.96: the edge stays. For r = 0.19, atanh(0.19) = 0.1923 and the statistic is 1.92, below 1.96: the edge is removed. A change of 0.01 in a sample correlation changes the reported graph, and the point estimate gives no sign that this decision was a close call.",
      hint: "atanh(r) = 0.5 * ln((1 + r)/(1 - r)).",
      conceptsExplored: ["data-science-causal-graph-confidence-regions","data-hypothesis-testing","data-correlation"],
    },
    {
      instruction:
        "Make the uncertainty visible with a toy perturbation (an illustration only, not the cited paper's procedure): before comparing with 1.96, add an independent standard normal draw to the test statistic, and repeat over many runs. In what fraction of runs is the edge kept when the unperturbed statistic is 2.03? When it is 6.0? Suppose the true graph is the chain X - Y - Z, the X - Y decision is the stable one, the Y - Z decision is the borderline one and every other decision is stable. Which CPDAGs do the runs return?",
      expectedOutcome:
        "With statistic 2.03 the edge is kept when the noise exceeds 1.96 - 2.03 = -0.07, which happens in about 53 percent of runs; with statistic 6.0 it is kept in more than 99.99 percent of runs. The runs therefore return two distinct CPDAGs: the chain X - Y - Z (Y - Z kept) and the single edge X - Y (Y - Z removed). That set of two is a candidate region: unlike the single estimate, it contains the true graph whichever way the borderline test fell.",
      hint: "P(N(0,1) > -0.07) = Phi(0.07). How much variation the perturbations produce depends on where the threshold sits relative to the statistics.",
      conceptsExplored: ["data-science-causal-graph-confidence-regions","data-hypothesis-testing"],
    },
    {
      instruction:
        "Summarize sets of graphs with the order from step 2. An order interval [L, U] is every CPDAG G with L below or equal to G and G below or equal to U. List the interval from the single edge X - Y up to the chain X - Y - Z, and the interval from X - Y up to the complete graph. Then, taking distance to be the number of covering steps in the Hasse diagram (an illustrative choice), list the ball of radius 1 around the chain X - Y - Z.",
      expectedOutcome:
        "[X - Y, chain X - Y - Z] contains exactly 2 CPDAGs, the two graphs found in step 4, so two endpoints report the whole region. [X - Y, complete] contains 6: X - Y itself, the 4 two-edge CPDAGs whose skeleton contains X - Y (the chain-and-fork class and the collider class on each of the two skeletons), and the complete graph. The radius-1 ball around the chain contains 4 CPDAGs: the chain, the single edges X - Y and Y - Z below it, and the complete graph above it. It does not contain the collider X -> Y <- Z, which is two steps away.",
      hint: "Each two-edge CPDAG sits directly above exactly two single-edge CPDAGs and directly below the complete graph.",
      conceptsExplored: ["data-science-causal-graph-confidence-regions","data-confidence-intervals","data-science-d-separation"],
    },
    {
      instruction:
        "State what coverage means for a set of graphs and why size matters. What is the coverage of the region consisting of all 11 CPDAGs, and why is it useless? Then read the abstract of arXiv 2611.17771 and say what it changes in the construction and what it reports.",
      expectedOutcome:
        "A region has asymptotic coverage 1 - alpha when the probability that it contains the true CPDAG is at least 1 - alpha in the large-sample limit. The set of all 11 CPDAGs has coverage 1 and says nothing, so a region is judged by coverage and size together. The paper builds on perturbed PC, which generates plausible CPDAGs by perturbing the conditional independence tests underlying PC, and notes that the threshold used in these tests controls how perturbations translate into variation across the resulting CPDAGs. Its new thresholding strategy suppresses spurious variation across runs while preserving asymptotic coverage, producing a substantially tighter collection, which it summarizes through confidence balls and model confidence intervals, with new theory and algorithms for their exact computation. Its simulations show good coverage with regions substantially smaller and more interpretable than the original perturbed PC collections.",
      hint: "Compare a confidence interval for a mean: the whole real line always covers, and the work lies in making the interval short without losing coverage.",
      conceptsExplored: ["data-science-causal-graph-confidence-regions","data-confidence-intervals"],
    },
  ],
};
