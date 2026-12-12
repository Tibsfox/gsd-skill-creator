/**
 * Majority Sample-Time Trade-off -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2610.40562 (2026).
 *
 * @module departments/adaptive-systems/concepts/majority-sample-time-tradeoff
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 72 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const majoritySampleTimeTradeoff: RosettaConcept = {
  id: "adaptive-systems-majority-sample-time-tradeoff",
  name: "Majority Sample-Time Trade-off",
  domain: 'adaptive-systems',
  description:
    "In sampling-based consensus, each of n nodes holds an opinion and, in every synchronous round, samples h nodes uniformly at random with replacement and adopts a most frequent sampled opinion, breaking ties uniformly at random. From three samples on, a larger sample generally gives each round a stronger drift toward the leading opinion, so samples per round and rounds to consensus are exchangeable resources, and the question is the best exchange rate. The cited paper answers this for h-Majority (arXiv 2610.40562, 2026): for every h >= 3 and every initial configuration the process reaches consensus with high probability within Õ(1 + min{1/min{h^2 p_max, 1}, sqrt(n)/h}) rounds, where p_max is the largest initial fraction supporting any single opinion; when the leading opinion has a sufficiently large lead, all nodes adopt it with high probability within O(log n/min{h^2 p_max, 1}) rounds. A matching lower bound up to polylogarithmic factors holds for any fixed update rule that treats all opinions symmetrically and selects either a sampled opinion or the node's current opinion, so h-Majority is nearly optimal among them. Distinct from cross-inhibition collective decision, which shows that the shape of the opinion-change rule decides between consensus and deadlock, this concept prices consensus time in samples per round.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy simulates h-Majority in a few lines: keep opinions in an int array of length n, draw rng.integers(0, n, size=(n, h)) as sample indices, tally each row of sampled opinions, and choose a maximal count with a random tie-break. Loop until np.unique returns one value, repeat over seeds, and plot mean rounds against h on log axes beside sqrt(n)/h and 1/min(h**2 * p_max, 1).",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the state is a std::vector<uint32_t> of opinions; each round writes into a second buffer and swaps, keeping the update synchronous. A std::mt19937_64 with std::uniform_int_distribution draws h indices per node, a small fixed array tallies them, and a reservoir pick breaks ties. Timing runs over a grid of n and h lets you compare measured rounds with both terms of the Õ bound.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a round is a pure function from one opinion vector to the next: (map 'vector (lambda (v) (majority (sample-h pop h))) pop), where majority folds counts into a hash table and returns a random key among the maxima. Opinions are symbols compared with eq, so the rule is symmetric in opinions by construction, and a recursive (rounds-to-consensus pop h) counts rounds until every entry matches.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-cross-inhibition-collective-decision",
      description: "Cross-inhibition collective decision shows that the shape of the opinion-change rule decides between consensus and deadlock; this concept takes a rule that reaches consensus and prices its speed in samples drawn per round.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-repetition-detection-plurality-consensus",
      description: "Repetition-detection consensus drops the fixed sample size, letting each agent query until some opinion appears twice; h-Majority keeps h fixed and shows how that per-round sample trades against the number of rounds.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-information-diversity-update-rules",
      description: "Both treat how many peers a learner consults as a tunable parameter of its update rule: there it shapes cooperation on hypergraphs under weak selection, here it sets the rounds needed to reach consensus.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-phase-count-parallelism-threshold",
      description: "Cooperative exploration cannot buy back sequential rounds with more parallel explorers below the task horizon; in h-Majority larger samples do substitute for rounds, until the bound bottoms out at Õ(1) once h^2 p_max reaches 1.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
