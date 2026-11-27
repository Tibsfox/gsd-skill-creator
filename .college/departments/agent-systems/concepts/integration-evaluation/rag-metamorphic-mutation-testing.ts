/**
 * RAG Metamorphic Mutation Testing -- agent-systems concept (July-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2607.26843 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/rag-metamorphic-mutation-testing
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 151 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const ragMetamorphicMutationTesting: RosettaConcept = {
  id: "agent-rag-metamorphic-mutation-testing",
  name: "RAG Metamorphic Mutation Testing",
  domain: 'agent-systems',
  description:
    "A RAG system should be tested against a corpus that changes, by checking that its behavior stays consistent under systematic mutations of that corpus, instead of only scoring correctness against a static snapshot. Snapshot methodologies such as RAGAS fail to detect faults that appear when routine updates, factual changes or noise alter the underlying data. A metamorphic testing framework (arXiv 2607.26843, 2026) formalizes a fault taxonomy and 11 mutation operators that perturb the system at two levels: pre-chunk, in the retrieval index, and post-chunk, in the retrieved context. Across five datasets and over 28k mutants it finds metamorphic violation rates of 4.9-10.2%. In a meta-evaluation against ground truth the metamorphic oracle achieves F1 scores of 0.927-1.000, while the best RAGAS metric reaches only 0.570. Suggested mitigations are retrieval re-configuration, generator upgrades and LLM-based reranking. Distinct from the evaluator validity audit, which audits a tool-calling benchmark's scoring harness against expert review: this adds a test oracle defined by consistency under corpus mutations at the index and retrieved-context levels. Implication for building agent systems: add corpus-mutation tests to any retrieval pipeline whose documents keep changing.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-evaluator-validity-audit",
      description: "Both ask whether an evaluation method detects real faults; the audit examines a tool-calling benchmark's scoring harness, and this concept meta-evaluates its metamorphic oracle against ground truth beside RAGAS metrics.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-grounding-faithfulness",
      description: "Grounding faithfulness measures how accurately generated text reflects the retrieved content; metamorphic mutation testing asks whether system behavior stays consistent once the index or the retrieved context is perturbed.",
    },
    {
      type: "cross-reference",
      targetId: "agent-memory-validity-gate",
      description: "The validity gate is a runtime remedy for a retrieved fact that was later overturned; mutation testing is the test-time method for detecting whether a RAG system mishandles such changed knowledge.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
