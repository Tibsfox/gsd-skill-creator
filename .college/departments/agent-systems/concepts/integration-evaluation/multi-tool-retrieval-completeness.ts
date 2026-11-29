/**
 * Multi-Tool Retrieval Completeness -- agent-systems concept (October-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2610.41905 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/multi-tool-retrieval-completeness
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 237 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const multiToolRetrievalCompleteness: RosettaConcept = {
  id: "agent-multi-tool-retrieval-completeness",
  name: "Multi-Tool Retrieval Completeness",
  domain: 'agent-systems',
  description:
    "A multi-tool request is conjunctive: the agent fails when the tool retriever omits any one required tool, so score retrieval by completeness@k, the share of queries whose entire required tool set appears in the top k. A study of six retrieval structures (arXiv 2610.41905, 2026) shows that aggregate completeness mixes two regimes: on all 7,961 ToolRet queries completeness at 10 is .58 to .67 on single-target queries and .08 to .17 on queries with four or more targets, and the ordering of retrievers reverses. No compared structure that is untrained on the testbed and makes at most one LLM call per query completes more than 10% of AppWorld queries at k = 16. With the official AppWorld agent, tasks with a complete retrieved set succeeded 21 of 21 times, incomplete ones 2 of 39 times. Distinct from intent-tracking tool discovery, which raises recall in large inventories: this makes the whole required set the unit of retrieval success. Implication for building agent systems: stratify retriever evaluation by number of required tools and choose the retrieval structure on multi-target completeness.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-intention-graph-tool-discovery",
      description: "Intention-graph discovery surfaces the few relevant tools from a large inventory as task intent evolves; completeness@k asks whether the retriever returned every tool a multi-tool request needs, not each tool separately.",
    },
    {
      type: "cross-reference",
      targetId: "agent-implicit-skill-routing-collapse",
      description: "Routing collapse recommends explicit preselection because implicit routing loads fewer relevant skills as descriptions multiply; completeness@k measures whether such a preselection returned the entire set the request requires.",
    },
    {
      type: "analogy",
      targetId: "agent-team-scaling-coverage-conversion",
      description: "Proposal coverage in team scaling is the disjunctive case, met when at least one candidate is right; set completeness is its conjunctive dual, failing when any single required tool is missing.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
