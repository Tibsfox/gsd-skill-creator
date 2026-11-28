/**
 * Gaifman Locality Normal Form try-session (September-2026 arXiv).
 *
 * @module departments/logic/try-sessions/gaifman-locality-normal-form
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const gaifmanLocalityNormalFormSession: TrySessionDefinition = {
  id: "logic-gaifman-locality-normal-form-first-steps",
  title: "Gaifman Locality: What a First-Order Sentence Can See",
  description:
    "Work out neighbourhoods and far-apart witnesses on small graphs by hand, evaluate basic local sentences, and use them to show that no first-order sentence defines connectivity. The last step connects the normal form to evaluation and to the cited paper.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a structure with five elements a, b, c, d, e and one ternary relation R = {(a,b,c), (c,d,e)}. Draw its Gaifman graph: join two distinct elements whenever they appear together in a tuple of R. Count the edges, find the distance from a to e, and list the 1-neighbourhood of a and of c (all elements within distance 1, the element itself included).",
      expectedOutcome:
        "The graph has 6 edges: a-b, a-c, b-c from the first tuple and c-d, c-e, d-e from the second, two triangles sharing c. The distance from a to e is 2, along a-c-e. The 1-neighbourhood of a is {a, b, c} and the 1-neighbourhood of c is all five elements.",
      hint: "Each tuple of three distinct elements contributes a triangle. Distances are shortest-path lengths in this graph, whatever the arity of the relations.",
      conceptsExplored: ["logic-gaifman-locality-normal-form","log-predicate-logic"],
    },
    {
      instruction:
        "Let P7 be the path 1-2-3-4-5-6-7. Write down the 1-neighbourhood and the 2-neighbourhood of vertex 4 and of vertex 1. Then let psi(x) be the formula 'x has exactly one neighbour'. Why can psi be checked by looking only at the 1-neighbourhood of x, and at which vertices of P7 does it hold?",
      expectedOutcome:
        "Vertex 4 has 1-neighbourhood {3, 4, 5} and 2-neighbourhood {2, 3, 4, 5, 6}; vertex 1 has 1-neighbourhood {1, 2} and 2-neighbourhood {1, 2, 3}. All neighbours of x lie inside its 1-neighbourhood, so psi is 1-local: its truth at x depends only on that neighbourhood. In P7 it holds at exactly 2 vertices, 1 and 7.",
      hint: "A formula is r-local around x when every quantifier in it can be restricted to elements within distance r of x without changing its meaning.",
      conceptsExplored: ["logic-gaifman-locality-normal-form","log-predicate-logic"],
    },
    {
      instruction:
        "A basic local sentence with parameters r, k and a local formula says: there are k elements, pairwise more than 2r apart, each satisfying the formula in its r-neighbourhood. With r = 1 and psi from the previous step, evaluate the sentence for k = 2 and for k = 3 on P7. Then evaluate the k = 2 sentence on the paths P3 (1-2-3) and P4 (1-2-3-4).",
      expectedOutcome:
        "On P7 the k = 2 sentence is true: the endpoints 1 and 7 are at distance 6, which is more than 2. The k = 3 sentence is false, since only 2 vertices satisfy psi. On P3 the k = 2 sentence is false: the endpoints are at distance exactly 2, which is not more than 2r = 2. On P4 it is true: the endpoints are at distance 3.",
      hint: "The separation is strict. Two elements more than 2r apart have r-neighbourhoods that share no element, so the local checks do not interfere.",
      conceptsExplored: ["logic-gaifman-locality-normal-form"],
    },
    {
      instruction:
        "Turn to cycles. In the cycle C12, describe the subgraph induced on the 1-neighbourhood and on the 2-neighbourhood of a vertex. Do the same in C6, and then compare the two graphs at radius 3.",
      expectedOutcome:
        "In C12 the 1-neighbourhood induces a path with 3 vertices and the 2-neighbourhood a path with 5 vertices, centred on the chosen vertex. C6 gives the same two paths, so at radius 1 and 2 no vertex of C6 can be told from a vertex of C12. At radius 3 they differ: in C12 the neighbourhood is a path with 7 vertices, in C6 it is the whole cycle of 6 vertices.",
      hint: "In a cycle with n vertices the r-neighbourhood is a path with 2r + 1 vertices as long as n is at least 2r + 2.",
      conceptsExplored: ["logic-gaifman-locality-normal-form"],
    },
    {
      instruction:
        "Compare C12 with the disjoint union of two copies of C6. For r = 1, find the largest number of vertices that are pairwise more than 2 apart in each graph; repeat for r = 2 (pairwise more than 4 apart). Vertices in different components count as infinitely far apart.",
      expectedOutcome:
        "For r = 1: C12 has 4 (for example vertices 0, 3, 6, 9), one C6 has 2 (vertices 0 and 3), so two copies have 4. For r = 2: C12 has 2 (for example 0 and 5; three vertices would need three gaps of at least 5, and 15 exceeds 12), one C6 has 1 because its largest distance is 3, so two copies have 2. The graphs agree at both radii, and by the previous step their neighbourhoods agree too, so every basic local sentence with r at most 2 has the same truth value in both.",
      hint: "Around a cycle the gaps between consecutive chosen vertices add up to the number of vertices, and each gap must be at least 2r + 1.",
      conceptsExplored: ["logic-gaifman-locality-normal-form"],
    },
    {
      instruction:
        "Now compare C18 with two disjoint copies of C9 at r = 2 and find a basic local sentence that separates them. Then repeat the count for C30 and two copies of C15. What does this say about a first-order sentence claimed to define connectivity?",
      expectedOutcome:
        "C18 has 3 vertices pairwise more than 4 apart (0, 6, 12), while C9 has largest distance 4 and so only 1 per copy, 2 in total: the sentence 'there are 3 elements pairwise more than 4 apart' is true in C18 and false in the two copies of C9. With longer cycles the difference vanishes: C30 has 6 such vertices and each C15 has 3, so both graphs have at least 3. A fixed sentence has a normal form with a largest r and a largest k; once n is at least k(2r + 1) and at least 2r + 2, the cycle with 2n vertices and the pair of cycles with n vertices agree on every basic local sentence in that normal form. One graph is connected and the other is not, so no first-order sentence defines connectivity.",
      hint: "A normal form is a finite Boolean combination, so it mentions finitely many radii and counts. Choose the cycles after you have seen the sentence, not before.",
      conceptsExplored: ["logic-gaifman-locality-normal-form","logic-descriptive-complexity"],
    },
    {
      instruction:
        "Connect the normal form to evaluation and to the cited paper. First, in a graph where every vertex has at most 3 neighbours, bound the size of a 2-neighbourhood. Second, a modulo-counting quantifier states that the number of elements satisfying a formula leaves a given remainder modulo m: count the vertices with exactly two neighbours in C12 and in P7 and reduce each count modulo 2. Then state what the paper's abstract says it proves.",
      expectedOutcome:
        "A 2-neighbourhood has at most 1 + 3 + 6 = 10 vertices however large the graph, so on bounded-degree graphs a local formula is checked at each vertex by inspecting a bounded piece; wider sparse classes need further tools. In C12 all 12 vertices have exactly two neighbours, remainder 0; in P7 there are 5, remainder 1. Plain first-order logic cannot express such parity conditions in general. The paper (arXiv 2609.37337, 2026) proves a rank-preserving version of Gaifman's Theorem that yields formulas in exactly the same normal form as the original, holds also for first-order logic with modulo-counting quantifiers and for the first-order logic on weighted structures ngFOW+, and gives a simplified proof of the algorithmic meta-theorem that first-order properties of nowhere dense structures can be decided in almost-linear time.",
      hint: "The abstract compares the result with earlier rank-preserving locality theorems and calls the new one much simpler; it describes the ngFOW+ theorem as an essential step toward a meta-theorem for that logic, not as the meta-theorem itself.",
      conceptsExplored: ["logic-gaifman-locality-normal-form","logic-descriptive-complexity"],
    },
  ],
};
