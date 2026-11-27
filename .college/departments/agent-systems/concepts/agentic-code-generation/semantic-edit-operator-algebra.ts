/**
 * Semantic Edit Operator Algebra -- agent-systems concept (July-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2607.18742 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/semantic-edit-operator-algebra
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 147 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const semanticEditOperatorAlgebra: RosettaConcept = {
  id: "agent-semantic-edit-operator-algebra",
  name: "Semantic Edit Operator Algebra",
  domain: 'agent-systems',
  description:
    "A coding agent's edit surface can be a set of semantic operations instead of text: the codebase is modified by applying a sequence of logical algebraic operations, each making the full set of changes that one semantic change requires, analogous to rewriting a mathematical equation. Text editing forces an agent to materialize a high-level plan as low-level edits dispersed throughout the codebase, often re-reading large portions of code. Source code algebra (arXiv 2607.18742, 2026) sketches initial properties of such operations, including composition, nullipotency and commutativity, that distinguish them from text edits. A feasibility probe with the proof-of-concept implementation SCAS suggests LLM agents can complete a non-local, cross-file code change with higher success rates and one to two orders of magnitude fewer tokens than text-based baselines; the authors call this preliminary. Distinct from the operator vocabulary thesis, which ties knowledge-graph reasoning to the operators an agent is given: this carries that stance to code editing and adds algebraic properties over the edits. Implication for building agent systems: for non-local changes, have the model emit semantic operations rather than rewritten code.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-operator-vocabulary-thesis",
      description: "Both hold that what an agent can do turns on the operators it is given; the thesis argues this for knowledge-graph reasoning, and this concept carries it to the code-editing action space.",
    },
    {
      type: "analogy",
      targetId: "agent-native-computer-use",
      description: "Agent-native computer use rejects driving software through the GUI built for people; this concept makes the same move for code, replacing human-oriented text editing with semantic operations.",
    },
    {
      type: "cross-reference",
      targetId: "agent-semantic-concurrency-control",
      description: "Semantic concurrency control asks whether several agents' writes to shared state truly conflict; edit operations with a commutativity property would let that question be asked of the operations themselves.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
