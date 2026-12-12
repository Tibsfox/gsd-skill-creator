/**
 * Boundary Path Emergence Bound try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/boundary-path-emergence-bound
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const boundaryPathEmergenceBoundSession: TrySessionDefinition = {
  id: "adaptive-systems-boundary-path-emergence-bound-first-steps",
  title: "Boundary Paths: Locating Emergence on the Interface",
  description:
    "Count routes in small networks before and after coupling their parts, and see that the surplus the whole shows is carried entirely by routes that cross the interface, which bound it, localize it and attribute it to the nodes they pass through.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the path graph 1-2-3-4 and split it into parts {1,2} and {3,4}, so the interface is the single edge 2-3. List every walk of length 2 (a sequence v0, v1, v2 of vertices joined by edges, repeats allowed) in the whole graph and in each part alone.",
      expectedOutcome:
        "The whole graph has 10 walks of length 2: 1-2-1, 1-2-3, 2-1-2, 2-3-2, 2-3-4, 3-2-1, 3-2-3, 3-4-3, 4-3-2, 4-3-4. Each part, a single edge, has 2 (1-2-1 and 2-1-2 for {1,2}), so the parts together see 4. The whole shows 6 more, and those 6 are exactly the walks that use the edge 2-3.",
      hint: "The number of walks of length 2 is the sum of the squared degrees: 1 + 4 + 4 + 1.",
      conceptsExplored: ["adaptive-systems-boundary-path-emergence-bound"],
    },
    {
      instruction:
        "Do the same with matrices. Write the adjacency matrix A of the whole path and the block-diagonal matrix A_parts that keeps only the edges inside parts. Compute the sum of all entries of A^k minus the sum of all entries of A_parts^k for k = 1, 2, 3, and explain why the difference counts walks that use at least one interface edge.",
      expectedOutcome:
        "Entry sums give 6 - 4 = 2 for k = 1, 10 - 4 = 6 for k = 2 and 16 - 4 = 12 for k = 3. A walk that avoids every interface edge uses only within-part edges, so A_parts^k counts it too; the difference is therefore exactly the number of walks crossing the interface at least once. For this route-counting observation the emergence equals the crossing-route count.",
      hint: "The total number of walks of length 3 is d^T A d, where d = (1, 2, 2, 1) is the degree vector.",
      conceptsExplored: ["adaptive-systems-boundary-path-emergence-bound"],
    },
    {
      instruction:
        "Switch to the 4-cycle 1-2-3-4-1 with parts {1,2} and {3,4}, so the interface edges are 2-3 and 4-1. Take as the observation the set of vertex pairs joined by some route (reachability). Count the pairs the whole reveals beyond the parts, then count the simple paths (no repeated vertex) in the whole that use at least one interface edge.",
      expectedOutcome:
        "The whole reveals 4 new reachable pairs, {1,3}, {1,4}, {2,3} and {2,4}, while 10 of the cycle's 12 simple paths cross the interface (the 2 interface edges, all 4 paths of two edges and all 4 paths of three edges). Each new pair is joined by at least one crossing path and different pairs need different paths, so 4 ≤ 10: the crossing-path count bounds this emergence without matching it, because several routes produce the same feature. A measure that counts the simple paths themselves gains exactly 12 - 2 = 10, equal to the bound.",
      hint: "A path of three edges in a 4-cycle leaves out exactly one edge, and there are two interface edges, so it always keeps one.",
      conceptsExplored: ["adaptive-systems-boundary-path-emergence-bound"],
    },
    {
      instruction:
        "Show that crossing walks of length at most k can be counted from a neighbourhood of the interface. Argue that every vertex on a walk of length k that uses an interface edge lies within k - 1 steps of an endpoint of that edge, then check it on the path 1-2-3-4-5-6 with parts {1,2,3} and {4,5,6} for k = 2.",
      expectedOutcome:
        "Along the walk, any vertex is reached from an endpoint of the interface edge in at most k - 1 of the remaining steps. On the 6-vertex path the interface edge is 3-4 and there are 6 crossing walks of length 2 (2-3-4, 4-3-2, 3-4-5, 5-4-3, 3-4-3, 4-3-4), touching only vertices 2 to 5; the matrix check gives 18 - 12 = 6, and deleting vertices 1 and 6 leaves the count at 6.",
      hint: "Sums of squared degrees: 18 for the whole path, 6 for each three-vertex part.",
      conceptsExplored: ["adaptive-systems-boundary-path-emergence-bound","logic-gaifman-locality-normal-form"],
    },
    {
      instruction:
        "Attribute the emergence to nodes. On the path 1-2-3-4 with parts {1,2} and {3,4}, list the simple paths that cross the interface and count, for each vertex, how many of them pass through it.",
      expectedOutcome:
        "There are 4 crossing simple paths: 2-3, 1-2-3, 2-3-4 and 1-2-3-4. Vertices 2 and 3 lie on all 4 and vertices 1 and 4 on 2 each, so the interface vertices relay every emergent route. The path structure says which components carry the whole's surplus, and it can be read off the graph before any dynamics is run.",
      hint: "In a tree each pair of vertices is joined by exactly one simple path, so a path is fixed by its endpoints.",
      conceptsExplored: ["adaptive-systems-boundary-path-emergence-bound"],
    },
    {
      instruction:
        "Engineer the bound. Add the edge 1-4 to the path 1-2-3-4, keep the parts {1,2} and {3,4}, recount the crossing simple paths and compare with the last step. Then set your counts beside the abstract of Li and Silva (arXiv 2609.38037, 2026).",
      expectedOutcome:
        "The graph becomes the 4-cycle of step 3, with 10 crossing simple paths against 4 before: one extra interface edge more than doubles the routes that can carry emergence, and so the bound, which is the abstract's point that path structure can be engineered. Beside the abstract, your counts illustrate its claims in miniature: in step 3 each emergent feature had its own route across the interface, and the crossing-path count bounded the emergence and equalled the gain of a measure that counts routes; step 4 found the count from a neighbourhood of the interface; step 5 attributed the routes to the vertices they pass through. That interneurons relay most of the emergence in a nervous system is the paper's own empirical finding; step 5's tally only mirrors its form.",
      hint: "Relabel step 3's cycle: its interface edges 2-3 and 4-1 are the old edge 2-3 and the new edge 1-4.",
      conceptsExplored: ["adaptive-systems-boundary-path-emergence-bound"],
    },
  ],
};
