/**
 * Index Traversal Parametric Bypass -- agent-systems concept (arXiv 18-month scan 2025-2026, Agent Memory wing).
 *
 * Source: arXiv:2603.21272 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/index-traversal-parametric-bypass
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 287 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const indexTraversalParametricBypass: RosettaConcept = {
  id: "agent-index-traversal-parametric-bypass",
  name: "Index Traversal Parametric Bypass",
  domain: 'agent-systems',
  description:
    "An index over external memory delivers its retrieval-cost advantage only while the traversal protocol is followed, and a language model abandons that protocol on content it recognizes. The Library Theorem (arXiv 2603.21272, 2026) proves that agents with indexed external memory need O(log_b N) page reads per query versus Ω(N) for agents restricted to sequential scanning, and O(T log_b T) versus Θ(T^2) cumulative cost over T reasoning steps. On a lookup benchmark with stores of 50 to 5,000 items, the indexed agent achieves median 1 page read on abstract content regardless of store size; with sorted pages and no index, the stronger of two models (GPT-4o-mini and GPT-5.4) achieves near-optimal log_2 N search but still loses to the index by 5×. On encyclopedia entries the model recognizes the domain, bypasses the retrieval protocol, and answers from parametric memory, producing catastrophic token expenditure even when the index is sound. Distinct from harness resource theory, which charges for harness-level resources: this adds that understanding content and following a navigational protocol are separate operations. Implication for building agent systems: use language models for index construction and deterministic algorithms for index traversal.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-harness-resource-theory",
      description: "Harness resource theory fixes the semantic model and charges explicitly for harness-level resources; the parametric bypass shows that a cost bound for indexed memory holds only while the model follows the traversal protocol.",
    },
    {
      type: "cross-reference",
      targetId: "agent-llm-as-code",
      description: "LLM-as-code gives looping, branching and sequencing to a deterministic program with the model as a subroutine; the bypass result supplies a memory-specific reason, assigning index traversal to code and index construction to the model.",
    },
    {
      type: "analogy",
      targetId: "agent-knowing-doing-gap",
      description: "Both are dissociations between what a model understands and the action it emits: there a latent tool-necessity judgment the action diverges from, here content recognition that tempts the model off a navigational protocol.",
    },
    {
      type: "cross-reference",
      targetId: "agent-programmatic-memory-query",
      description: "Programmatic memory query keeps everything in a structured log and lets the agent compute over it with tools; the bypass result warns that such access pays off only while the model does not answer from parametric memory.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
