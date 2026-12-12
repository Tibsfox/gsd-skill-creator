/**
 * Boundary Path Emergence Bound -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2609.38037 (2026).
 *
 * @module departments/adaptive-systems/concepts/boundary-path-emergence-bound
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 85 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const boundaryPathEmergenceBound: RosettaConcept = {
  id: "adaptive-systems-boundary-path-emergence-bound",
  name: "Boundary Path Emergence Bound",
  domain: 'adaptive-systems',
  description:
    "Split a networked system into parts joined across an interface, observe each part alone and then the coupled whole, and call the difference emergence: what the whole reveals beyond, or erases from, the parts' combined observations. When an observation is built route by route, as walk and path counts are, a route inside one part is already seen by that part, so every emergent feature must be carried by a route crossing the interface, which names the components and interactions responsible. Li and Silva (arXiv 2609.38037, 2026) establish this for observations that build what they see route by route, show that the number of all boundary-crossing paths bounds the total emergence discrepancy and equals the emergence of measures that count routes, compute the bound locally around the interface, and find in a nervous system that interneurons relay most of the emergence. Distinct from the information-decomposition emergence test, which detects and localizes emergence in behavioural data through a partial information decomposition of time-delayed mutual information, this concept locates emergence structurally, on the network's paths, bounds it by their count and attributes it to the nodes those paths pass through.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python builds the network with networkx, labels each node with its part, and gets walk counts from numpy.linalg.matrix_power: the entry sum of A^k minus that of the block-diagonal within-part matrix is the number of interface-crossing walks of length k. nx.all_simple_paths enumerates crossing paths for the bound, and a collections.Counter over their nodes attributes the emergence to the vertices that relay it.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the network as an adjacency list, std::vector<std::vector<int>>, with a part label per node; a depth-first search with a visited std::vector<bool> enumerates simple paths up to length k and flags a path once it traverses an edge whose endpoints carry different labels. A breadth-first search from the interface endpoints first restricts the search to the radius k-1 ball, which is all the count needs.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a path is a list of nodes, so a recursive extend-path that conses each unvisited neighbour onto the path generates every route, and (remove-if-not #'crosses-interface-p paths) keeps those with consecutive nodes in different parts. Their length gives the bound, and tallying the nodes of the crossing paths in a hash table gives each node's share, the attribution step that singles out relays such as interneurons.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-partial-information-decomposition-limits",
      description: "Partial information decomposition measures what only the whole carries statistically, as synergy among sources; the boundary-path bound locates the whole's surplus structurally, on routes crossing the interface, and bounds it by their count.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-temporal-ordering-network-fragility",
      description: "Both reason with the routes a dependency network actually offers: temporal ordering removes paths a time-aggregated graph seems to have, while the emergence bound counts the paths crossing between parts and charges emergence to them.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-delay-connectivity-oscillation-threshold",
      description: "Each ties a behaviour of the coupled whole that no unit shows alone to network structure: there coupling strength and delay decide whether the network oscillates, here the count of interface-crossing paths bounds the whole's surplus.",
    },
    {
      type: "analogy",
      targetId: "logic-gaifman-locality-normal-form",
      description: "Gaifman locality says first-order properties depend only on bounded-radius neighbourhoods; likewise crossing routes of length at most k involve only vertices within k minus one steps of the interface, so the emergence bound is computed locally.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
