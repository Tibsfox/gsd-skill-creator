/**
 * Tool Schema Interface Invariance -- agent-systems concept (September-2026 arXiv, Skill Design wing).
 *
 * Source: arXiv:2609.34971, arXiv:2609.24161 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/tool-schema-interface-invariance
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 219 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const toolSchemaInterfaceInvariance: RosettaConcept = {
  id: "agent-tool-schema-interface-invariance",
  name: "Tool Schema Interface Invariance",
  domain: 'agent-systems',
  description:
    "A tool schema is not an agent's action space, only one interface representation of it: the same executable action can be exposed through many functionally equivalent tool definitions, yet current agents often do not behave consistently across them, a phenomenon termed schema bias (arXiv 2609.34971, 2026). A transformation framework rewrites a native schema with nine operators, such as merging or splitting tools and distributing one action across dependent calls, while tasks, executable actions and reachable states stay fixed. Across eleven LLMs and up to 32 schema variants, success rates range from complete failure to 97% depending solely on the schema, and training repairs only variants present in the training data. MCP-GRANITE (arXiv 2609.24161, 2026) isolates granularity: on 9 locally deployed models, a 4-tool interface improves task completion by 16.4% over fine-grained primitives and 33.6% over a single monolithic tool. Distinct from canary tool probes, which plant diagnostic tools in a fixed interface: this rewrites the whole interface into equivalents and measures invariance. Implication for building agent systems: treat tool-set shape as a design variable and test it on a sample of target queries.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-canary-tool-probes",
      description: "Canary probes add engineered diagnostic tools to a fixed interface to show why selection failed; schema rewriting changes the whole interface while holding executable actions fixed, exposing sensitivity to representation itself.",
    },
    {
      type: "analogy",
      targetId: "agent-rag-metamorphic-mutation-testing",
      description: "Both hold the task fixed and apply systematic mutations, to a retrieval corpus there and to the tool schema here, then judge consistency of behavior instead of correctness under a single configuration.",
    },
    {
      type: "cross-reference",
      targetId: "agent-operator-vocabulary-thesis",
      description: "The operator-vocabulary thesis attributes graph-reasoning failures to the tools exposed, not model weakness; schema invariance shows the exposed interface still decides success when the underlying executable actions are identical.",
    },
    {
      type: "analogy",
      targetId: "agent-guard-surface-form-invariance",
      description: "Tool schema interface invariance concludes that tool-set shape should be tested on target queries, because agent success can turn solely on the schema; guard surface-form invariance concludes likewise that a guard should be tested in the action form the deployed agent emits.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
