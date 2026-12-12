/**
 * Optimal Temporal Aggregation Scale try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/optimal-temporal-aggregation-scale
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const optimalTemporalAggregationScaleSession: TrySessionDefinition = {
  id: "adaptive-systems-optimal-temporal-aggregation-scale-first-steps",
  title: "Choosing the Window: When Is an Event Stream a Network?",
  description:
    "Aggregate a six-event stream on three nodes at three window sizes by hand, then see how bursty timing and a hub change what a window holds. The turnover and connectivity measures are this session's illustration, since the paper's abstract does not define its own.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Three nodes A, B, C interact one pair at a time, in the order AB, BC, CA, AB, BC, CA at times 1 to 6. Aggregate with window 1 (one snapshot per event). For each snapshot give the largest connected component as a fraction of nodes, and the turnover between consecutive snapshots, defined as 1 minus the Jaccard overlap of their edge sets.",
      expectedOutcome:
        "Each snapshot holds one edge, so the largest component has 2 of 3 nodes and is never system-wide. Consecutive snapshots share no edge, so the Jaccard overlap is 0 and the turnover is 1: maximally dynamic but fragmented.",
      hint: "Jaccard overlap is shared edges divided by edges in either snapshot.",
      conceptsExplored: ["adaptive-systems-optimal-temporal-aggregation-scale"],
    },
    {
      instruction:
        "Aggregate the same stream with window 2: events at times 1-2, 3-4 and 5-6. List the three snapshots, check connectivity, and compute the turnover between consecutive snapshots.",
      expectedOutcome:
        "The snapshots are {AB, BC}, {CA, AB} and {BC, CA}. Each is a path through all 3 nodes, so every snapshot is connected. Consecutive snapshots share 1 edge out of 3 distinct edges, so the Jaccard overlap is 1/3 and the turnover is 2/3.",
      hint: "Two edges on three nodes always form a connected path when the edges differ.",
      conceptsExplored: ["adaptive-systems-optimal-temporal-aggregation-scale"],
    },
    {
      instruction:
        "Aggregate with window 3, then pick the window that gives the highest turnover among windows whose snapshots are all connected.",
      expectedOutcome:
        "Window 3 gives the full triangle {AB, BC, CA} twice: connected, but the overlap is 1 and the turnover is 0. The table is window 1: fragmented, turnover 1; window 2: connected, turnover 2/3; window 3: connected, turnover 0. Window 2 is the scale that is most dynamic while connected.",
      hint: "Too fine loses connectivity; too coarse loses change. The useful scale is in between.",
      conceptsExplored: ["adaptive-systems-optimal-temporal-aggregation-scale","adaptive-systems-consolidation-granularity"],
    },
    {
      instruction:
        "At window 2, write each node's degree in the three snapshots, and separately the sorted list of degrees in each snapshot.",
      expectedOutcome:
        "A has degrees 1, 2, 1; B has 2, 1, 1; C has 1, 1, 2: every node's degree keeps cycling. Yet each snapshot has the same sorted degrees (1, 1, 2) and the same mean degree 4/3. Individual nodes change while the system-level degree distribution stays fixed.",
      hint: "The middle node of each two-edge path has degree 2, and the middle node rotates.",
      conceptsExplored: ["adaptive-systems-optimal-temporal-aggregation-scale"],
    },
    {
      instruction:
        "Compare two edges over 8 time units, each with 4 events. The regular edge fires at times 0, 2, 4, 6 (gaps 2, 2, 2, 2). The bursty edge fires at 0, 1, 2, 3 (gaps 1, 1, 1, 5 back to time 8). With windows [0,2), [2,4), [4,6), [6,8), in what fraction of windows is each edge present? Also compute the mean wait to the next event from a uniformly random moment, which is the sum of squared gaps divided by twice the total time.",
      expectedOutcome:
        "The regular edge is present in 4 of 4 windows; the bursty edge in 2 of 4, although both have mean gap 2. The mean wait is 16/16 = 1 for the regular edge and 28/16 = 1.75 for the bursty one. Heterogeneous inter-event times make an edge intermittent at a window matched to its average rate.",
      hint: "A random moment falls in a gap with probability proportional to the gap's length, and then waits half that length on average.",
      conceptsExplored: ["adaptive-systems-optimal-temporal-aggregation-scale"],
    },
    {
      instruction:
        "Five nodes, four edges, each edge independently present in a window with probability 0.5. In a star, find the expected number of nodes in the hub's component. In a path, find the expected number of nodes in the component of an end node.",
      expectedOutcome:
        "Star: the hub plus each leaf with probability 0.5 gives 1 + 4(0.5) = 3 nodes. Path: the end node reaches the node k steps away with probability 0.5^k, giving 1 + 0.5 + 0.25 + 0.125 + 0.0625 = 1.9375 nodes. With the same number of intermittent edges, the heterogeneous-degree network keeps more of the system together.",
      hint: "On the path every hop must be present; on the star each leaf needs only its own edge.",
      conceptsExplored: ["adaptive-systems-optimal-temporal-aggregation-scale","math-probability-foundations"],
    },
    {
      instruction:
        "Relate steps 3, 4, 5 and 6 to the claims in the abstract of arXiv 2606.21696 by Giulia de Meijere, Marton Karsai and Gerardo Iniguez.",
      expectedOutcome:
        "Step 3 is a toy of the optimal time scale for coarse-graining, where networks are maximally dynamic in their local structure while retaining system-wide connectivity; the paper finds systematic evidence for it in data involving tens of systems and millions of nodes. Steps 5 and 6 echo the minimal model based on uncorrelated renewal processes, where intermittent yet globally connected activity may arise solely due to heterogeneities in inter-event times and degrees. Step 4 echoes cyclic node degree change with stationary system-level degree distributions.",
      hint: "The toy has an exact answer because it is periodic; the paper's evidence is empirical, across many real systems.",
      conceptsExplored: ["adaptive-systems-optimal-temporal-aggregation-scale","adaptive-systems-delay-connectivity-oscillation-threshold"],
    },
  ],
};
