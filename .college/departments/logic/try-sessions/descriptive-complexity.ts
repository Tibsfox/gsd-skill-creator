/**
 * Descriptive Complexity try-session (September-2026 arXiv).
 *
 * @module departments/logic/try-sessions/descriptive-complexity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const descriptiveComplexitySession: TrySessionDefinition = {
  id: "logic-descriptive-complexity-first-steps",
  title: "Descriptive Complexity: Measuring Problems by the Logic That Defines Them",
  description:
    "Evaluate first-order sentences on small graphs by hand, then add second-order quantifiers and transitive closure to see which problems each logic reaches. The session ends with a reduction written as a formula and the results the cited paper formalises.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Treat a graph as a finite structure: universe {1, 2, 3} and a symmetric edge relation E with edges 1-2 and 2-3 (a path). Evaluate two first-order sentences by hand. A: there is an x such that every y different from x is adjacent to x. B: every x has some neighbour y. Count how many (x, y) pairs a brute-force evaluation of a two-quantifier sentence inspects.",
      expectedOutcome:
        "A is true with x = 2, which is adjacent to 1 and to 3. B is true: 1 and 3 have neighbour 2, and 2 has neighbour 1. Brute force inspects at most 3 x 3 = 9 pairs. In general a fixed sentence with k nested quantifiers needs at most n^k checks on n elements, so every first-order property can be decided in polynomial time.",
      hint: "Read 'there is' as a loop that stops at the first success and 'every' as a loop that stops at the first failure.",
      conceptsExplored: ["logic-descriptive-complexity","log-predicate-logic"],
    },
    {
      instruction:
        "Relabel the three vertices of the path in every possible way and re-evaluate sentence A on each relabelled graph. Then do the same for the statement 'the vertex named 1 has exactly one neighbour'. Which of the two is a property of the graph itself?",
      expectedOutcome:
        "There are 3! = 6 relabellings. A is true in all 6, because it never mentions a particular name. 'The vertex named 1 has exactly one neighbour' is true in 4 of them (name 1 lands on an end of the path) and false in 2 (name 1 lands on the middle). Only A is isomorphism-invariant, which is what a decision problem on finite structures must be.",
      hint: "A sentence built only from E, equality and quantifiers cannot tell two isomorphic graphs apart.",
      conceptsExplored: ["logic-descriptive-complexity","log-predicate-logic"],
    },
    {
      instruction:
        "Second-order quantifiers range over relations. Write 3-colourability as: there exist sets R, G, B of vertices such that every vertex is in exactly one of them and no edge has both ends in the same set. Count the ways to assign three colours to the vertices of the triangle K3 and of the complete graph K4, and how many of those assignments are proper.",
      expectedOutcome:
        "K3 has 3^3 = 27 assignments, of which 3! = 6 are proper, so the sentence is true of K3. K4 has 3^4 = 81 assignments and 0 proper ones, since four mutually adjacent vertices need four colours, so the sentence is false of K4. The guessed sets are the certificate and the first-order part is the check; Fagin's theorem says existential second-order logic defines exactly the NP properties.",
      hint: "The formula after the three set quantifiers is first-order, so by step 1 checking one candidate colouring is cheap. The cost lies in the number of candidates.",
      conceptsExplored: ["logic-descriptive-complexity","log-predicate-logic"],
    },
    {
      instruction:
        "Reachability needs iteration. On the directed graph with vertices 1 to 5 and edges 1→2, 2→3, 4→5, compute the transitive closure T by stages: T1 = E, and each next stage adds every pair (x, y) for which some z has (x, z) in the current stage and (z, y) in E. Stop when nothing is added, counting the pairs at each stage.",
      expectedOutcome:
        "T1 has 3 pairs. T2 adds (1, 3), giving 4 pairs. T3 adds nothing, so the closure has 4 pairs: (1,2), (2,3), (1,3), (4,5). Vertex 3 is reachable from 1 and vertex 5 is not. The transitive-closure operator TC packages this iteration as one logical construct; on ordered structures, first-order logic with TC defines exactly the NL properties.",
      hint: "Each stage is one application of a first-order formula to the relation built so far; the operator says 'repeat until stable'.",
      conceptsExplored: ["logic-descriptive-complexity"],
    },
    {
      instruction:
        "See why plain first-order logic cannot do the same. Compare one cycle on 8 vertices with two disjoint cycles on 4 vertices each. For every vertex of each graph, describe what is visible within distance 1, then say whether the two graphs agree on connectivity.",
      expectedOutcome:
        "Both graphs have 8 vertices and 8 edges, and every vertex sees the same picture within distance 1: itself and 2 neighbours that are not adjacent to each other. Yet the 8-cycle is connected and the other graph has 2 components. Local views cannot separate them; made precise with cycles long enough for a sentence's quantifier depth, this shows connectivity is not first-order definable on graphs.",
      hint: "A first-order sentence can only inspect bounded neighbourhoods of the elements it quantifies over; that is the content of locality theorems.",
      conceptsExplored: ["logic-descriptive-complexity","logic-gaifman-locality-normal-form"],
    },
    {
      instruction:
        "Hardness travels by reductions that are themselves formulas. Define a new edge relation from an old one by E'(x, y): x differs from y and not E(x, y). Apply it to the path 1-2-3-4 and list the new edges. Then compare the 2-element independent sets of the path with the edges of the new graph.",
      expectedOutcome:
        "The path has 3 of the 6 possible edges, so E' has the other 3: 1-3, 1-4, 2-4. The independent pairs of the path are {1,3}, {1,4}, {2,4}, exactly the edges of the new graph. In general a set is independent in a graph exactly when it is a clique in the graph defined by E', so one quantifier-free formula reduces Independent Set to Clique with no machine in sight.",
      hint: "A first-order reduction defines each relation of the output structure by a formula over the input structure. Here the formula has no quantifiers at all.",
      conceptsExplored: ["logic-descriptive-complexity","log-predicate-logic"],
    },
    {
      instruction:
        "Order matters. On a universe with a linear order, define 'odd position' by induction: the first element is odd, and an element is odd when the element two places before it is odd. Use this to decide whether universes of size 4 and of size 5 have even size. Then read the cited abstract's list of what its library proves.",
      expectedOutcome:
        "For size 4 the odd positions are 1 and 3, the last element (4) is not odd, so the size is even. For size 5 the odd positions are 1, 3 and 5, the last is odd, so the size is odd. Without an order there is no first element to start from. The paper (arXiv 2609.18261) reports 73 completeness results, on 68 problems or problem families, over 14 different classes, class relations proved inside the logic such as NL = coNL and the Abiteboul-Vianu theorem, and unconditional lower bounds including FO(≤) ⊊ FO(≤, TC) and the failure of order-free FO(IFP) to capture PTIME.",
      hint: "The induction walks along the order; counting the elements of a bare set, with nothing to walk along, is the classic difficulty for fixed-point logic without order.",
      conceptsExplored: ["logic-descriptive-complexity"],
    },
  ],
};
