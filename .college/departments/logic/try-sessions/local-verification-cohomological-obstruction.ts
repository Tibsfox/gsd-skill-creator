/**
 * Local Verification Cohomological Obstruction try-session (August-2026 arXiv scan).
 *
 * @module departments/logic/try-sessions/local-verification-cohomological-obstruction
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const localVerificationCohomologicalObstructionSession: TrySessionDefinition = {
  id: "logic-local-verification-cohomological-obstruction-first-steps",
  title: "Local Checks and the Harmonic Blind Spot",
  description:
    "Chain evidence around a ring of four overlapping contexts, watch two valid paths disagree while every local check passes, and split the evidence by hand into gradient and harmonic parts. The last step states what the cited paper proves about this blind spot.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take four contexts A, B, C, D arranged in a ring: A overlaps B, B overlaps C, C overlaps D and D overlaps A, with no other overlaps. Give each context a potential: f(A) = 0, f(B) = 1, f(C) = 3, f(D) = 2. Define the evidence on each oriented overlap as target minus source, so the evidence in the reverse direction is its negative. Write the four values going around the ring, then carry a conclusion from A to C by both routes, adding the evidence along each.",
      expectedOutcome:
        "The evidence is A to B = 1, B to C = 2, C to D = -1, D to A = -2. The route through B totals 1 + 2 = 3. The route through D uses A to D = 2 and D to C = 1 and also totals 3. The sum once around the ring is 1 + 2 - 1 - 2 = 0. Evidence that is the difference of one potential is called exact, and exact evidence gives the same total along every path.",
      hint: "Travelling against an edge's orientation flips the sign: D to A is -2, so A to D is +2.",
      conceptsExplored: ["logic-local-verification-cohomological-obstruction"],
    },
    {
      instruction:
        "Now add 0.5 to the evidence on every edge in the direction of travel around the ring, giving A to B = 1.5, B to C = 2.5, C to D = -0.5, D to A = -1.5. Recompute both routes from A to C and the sum once around the ring.",
      expectedOutcome:
        "Through B the total is 1.5 + 2.5 = 4.0. Through D it is 1.5 + 0.5 = 2.0. The two valid routes now disagree by 2.0, and the sum once around the ring is 1.5 + 2.5 - 0.5 - 1.5 = 2.0. The disagreement between the two paths equals the loop sum, because going out by one path and back by the other is the loop.",
      hint: "A to D is the negative of D to A, so it is +1.5; D to C is the negative of C to D, so it is +0.5.",
      conceptsExplored: ["logic-local-verification-cohomological-obstruction"],
    },
    {
      instruction:
        "List the local checks available on this network. A local check may look at one context, one pairwise overlap or one triple overlap. Count the simplices of each kind. Then test whether the first three edges alone, A to B = 1.5, B to C = 2.5 and C to D = -0.5, could have come from a single potential with f(A) = 0, and say what that potential predicts for D to A.",
      expectedOutcome:
        "There are 4 contexts, 4 pairwise overlaps and 0 triple overlaps, so there is no triangle on which to test a sum. The potential f(A) = 0, f(B) = 1.5, f(C) = 4.0, f(D) = 3.5 reproduces the first three edges exactly; it predicts D to A = -3.5 where the evidence says -1.5, a gap of 2.0. Any three of the edges are consistent with exact evidence. The conflict exists only on the whole cycle, so no check supported on a single simplex can report it.",
      hint: "Build the potential by walking: f(B) = f(A) + 1.5, f(C) = f(B) + 2.5, f(D) = f(C) - 0.5.",
      conceptsExplored: ["logic-local-verification-cohomological-obstruction"],
    },
    {
      instruction:
        "Split the evidence from step 2 into a gradient part and a harmonic part. On a ring with no triangles the harmonic cochains are the constant circulations: the same value on every edge in the direction of travel, so that what flows into a context flows out. Take the harmonic value to be the loop sum divided by the number of edges, subtract it from each edge, and find a potential for what is left. Check that the two parts are orthogonal by taking their dot product.",
      expectedOutcome:
        "The harmonic part is 2.0 / 4 = 0.5 on each of the 4 edges. The remainder is 1, 2, -1, -2, which is the gradient of the potential 0, 1, 3, 2 from step 1. The dot product is 0.5 x (1 + 2 - 1 - 2) = 0, so the parts are orthogonal. There is no curl part because there are no triangles. The 4 edge values split into 3 gradient degrees of freedom, 0 curl and 1 harmonic.",
      hint: "A potential on 4 contexts has 4 values, but adding a constant to all of them changes no difference, so the gradient part has 4 - 1 = 3 degrees of freedom.",
      conceptsExplored: ["logic-local-verification-cohomological-obstruction"],
    },
    {
      instruction:
        "Fill the hole. Suppose A and C also overlap, with evidence x from A to C, and that the triple overlaps ABC and ACD both exist. A triangle check adds the evidence around one triangle. Compute the check for A to B to C to A and for A to C to D to A in terms of x, then add the two results. Can both checks pass?",
      expectedOutcome:
        "Triangle ABC gives 1.5 + 2.5 - x = 4 - x. Triangle ACD gives x - 0.5 - 1.5 = x - 2. Their sum is 2.0 for every x, so the two checks cannot both be zero: with x = 3 each reports 1, and with x = 4 the first passes and the second reports 2. Once the hole is filled the same conflict is curl, visible at a triple overlap. The count agrees: 5 edges minus 3 gradient minus 2 triangles leaves 0 harmonic degrees of freedom.",
      hint: "The diagonal is crossed once in each direction, so x cancels when the two triangle sums are added, leaving the sum around the outer ring.",
      conceptsExplored: ["logic-local-verification-cohomological-obstruction"],
    },
    {
      instruction:
        "Generalise the count, then connect it to the cited paper. In a connected network with V contexts, E pairwise overlaps and T triple overlaps whose triangle checks are independent, the edge values split into V - 1 gradient, T curl and E - (V - 1) - T harmonic degrees of freedom. Compute the harmonic count for V = 6, E = 8, T = 1, and say what kind of statistic is needed to detect a harmonic conflict.",
      expectedOutcome:
        "The count is 8 - 5 - 1 = 2, so two independent loops enclose holes and two loop sums must be examined. This is the situation the paper (arXiv 2608.11252, 2026) addresses: it proves that no family of simplex-supported consistency checks can distinguish omega from omega+h for harmonic h, which nonetheless generates non-zero disagreement between valid paths, and that detection requires a statistic on a cycle basis. Steps 2 to 4 are a small instance: every local check passed on the ring, and only the loop sum of 2.0 exposed the conflict.",
      hint: "A connected graph has E - V + 1 independent cycles, here 3; each independent filled triangle removes one of them from the harmonic count.",
      conceptsExplored: ["logic-local-verification-cohomological-obstruction","math-chip-firing-graph-riemann-roch"],
    },
  ],
};
