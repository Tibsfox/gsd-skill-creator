/**
 * Artifact Source-Origin Asymmetry -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Integration & Evaluation wing).
 *
 * Source: arXiv:2604.03447 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/artifact-source-origin-asymmetry
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 304 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const artifactSourceOriginAsymmetry: RosettaConcept = {
  id: "agent-artifact-source-origin-asymmetry",
  name: "Artifact Source-Origin Asymmetry",
  domain: 'agent-systems',
  description:
    "An LLM reasoning over conflicting software artifacts does not weigh them symmetrically: it audits natural-language specifications more reliably than subtle implementation behavior. TRACE (arXiv 2604.03447, 2026) builds paired clean and perturbed versions of real-world Java method bundles by injecting known faults into the documentation, the implementation or both while holding the remaining artifacts fixed, and asks models to assess artifact quality, detect and localize inconsistencies, and rank sources by reliability. Over 22,339 valid responses from seven LLMs on 456 method bundles, models detect documentation faults at 67-94% and explicit documentation-implementation contradictions at 50-91%, but detection falls by 21-43 percentage points when only the implementation changes while documentation remains intact. Models also struggle to deprioritize faulty implementations, and confidence provides little separation between correct and incorrect judgments for six of seven models. Distinct from spec-anchored drift enforcement, which makes spec-code divergence a blocking merge check, this shows an LLM reviewer detects such divergence far less reliably when it is confined to the code. Implication for building agent systems: do not let an LLM review replace an executable or contract check where a fault may live in the implementation.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-spec-anchored-drift-enforcement",
      description: "Spec-anchored drift enforcement makes spec-code divergence a blocking merge check; source-origin asymmetry shows why that check should not be an LLM judgment, since detection drops when only the implementation has drifted.",
    },
    {
      type: "cross-reference",
      targetId: "agent-generated-test-oracle-independence",
      description: "Oracle independence warns that tests written with faulty code in view replicate its faults; source-origin asymmetry adds that an LLM comparing code with intact documentation also detects faults confined to the implementation less reliably than documentation faults.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-conflict-regime-rag",
      description: "Conflict-regime RAG trains a student model, supervised by per-regime peer specialists, to handle retrieved context that conflicts with its parametric knowledge across Grounding, Arbitration and Resistance regimes; source-origin asymmetry poses a related arbitration problem among software artifacts, where documentation is audited more reliably than code.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
