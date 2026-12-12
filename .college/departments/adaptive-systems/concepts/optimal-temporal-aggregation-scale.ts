/**
 * Optimal Temporal Aggregation Scale -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2606.21696 (2026).
 *
 * @module departments/adaptive-systems/concepts/optimal-temporal-aggregation-scale
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 59 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const optimalTemporalAggregationScale: RosettaConcept = {
  id: "adaptive-systems-optimal-temporal-aggregation-scale",
  name: "Optimal Temporal Aggregation Scale",
  domain: 'adaptive-systems',
  description:
    "A temporal network is a stream of timestamped interaction events, and any graph drawn from it depends on the window over which events are pooled. Short windows give sparse, fragmented snapshots that change completely from one to the next; long windows give a connected graph that no longer changes. Between them lies an aggregation scale at which local structure turns over while the whole system stays connected. The paper (arXiv 2606.21696, 2026) analyses temporal network data of informational and societal origin, involving tens of systems, millions of nodes, and observation periods from days to years, and finds systematic evidence of an optimal time scale for coarse-graining interaction events, at which networks are maximally dynamic in their local structure while retaining system-wide connectivity. A minimal model based on uncorrelated renewal processes shows that intermittent yet globally connected activity may arise solely due to heterogeneities in inter-event times and degrees, and the coarse-grained empirical networks show persistent patterns of cyclic node degree change yet stationary system-level degree distributions. Distinct from consolidation granularity, which finds an intermediate best resolution for compressing stored experience: this scale is a time window for building a network from events, judged by local dynamism against global connectivity.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the stream is a pandas DataFrame of (t, u, v) rows. For each window width, df.groupby(df.t // width) yields edge sets; networkx builds a Graph per group, and a short loop records the largest connected component fraction and the Jaccard overlap of consecutive edge sets. Plotting turnover and connectivity against width on a log axis shows the window where turnover is highest among connected snapshots.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the events sit in a std::vector of structs sorted by time, and one pass per window width fills a std::unordered_set of packed edge keys for each snapshot. A union-find array with path compression gives the largest component size in near-linear time, and set intersection counts give edge turnover between consecutive snapshots. The program prints width, component fraction and turnover as one row per scale.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp an event is a list (time u v) and aggregation is a fold: (snapshots events width) groups by (floor time width) into an association list of edge lists. Turnover is (- 1 (/ (length (intersection a b :test #'equal)) (length (union a b :test #'equal)))) over neighbouring snapshots, and a recursive reachability walk tests connectivity. Mapping both over a list of widths returns the scale table as data.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "adaptive-systems-consolidation-granularity",
      description: "Both locate a best intermediate resolution between too fine and too coarse: consolidation granularity for compressing experience into slowly changing variables, this concept for the time window that turns interaction events into a network.",
    },
    {
      type: "analogy",
      targetId: "data-science-density-evolution",
      description: "Density evolution reads a dataset as a path of densities indexed by kernel bandwidth; here an event stream is read as a path of networks indexed by aggregation window, with structure appearing and vanishing along the scale.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-delay-connectivity-oscillation-threshold",
      description: "Both couple a time scale to network connectivity: there feedback delay and structural complexity jointly set an oscillation threshold, here the aggregation window sets whether snapshots are connected and how much they change.",
    },
    {
      type: "cross-reference",
      targetId: "math-effective-resistance-laplacian",
      description: "Effective resistance is defined on a connected graph, so it and the resistance Laplacian built from it apply system-wide to a temporal network only at aggregation windows long enough for the snapshot to be connected.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-edge-transmissibility-outbreak-reduction",
      description: "Optimal temporal aggregation scale shows intermittent yet globally connected activity can arise solely from heterogeneous inter-event times and degrees; edge transmissibility outbreak reduction finds arbitrary infection and recovery timing entering outbreak statistics only through one edge transmissibility, giving an effective Markovian process.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-temporal-ordering-network-fragility",
      description: "Both treat interaction timing as shaping a network: optimal temporal aggregation scale finds a pooling window where informational and societal networks stay locally dynamic yet connected, while temporal ordering network fragility finds seasonal temporal structure allowing alternative high- and low-diversity plant-pollinator states.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
