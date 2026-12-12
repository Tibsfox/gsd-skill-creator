/**
 * Additive Provenance Penalty Dilemma -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Security & Governance wing).
 *
 * Source: arXiv:2608.21230 (2026).
 *
 * @module departments/agent-systems/concepts/security/additive-provenance-penalty-dilemma
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 315 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const additiveProvenancePenaltyDilemma: RosettaConcept = {
  id: "agent-additive-provenance-penalty-dilemma",
  name: "Additive Provenance Penalty Dilemma",
  domain: 'agent-systems',
  description:
    "A plainly worded false assertion stored in persistent memory can resurface in future sessions that match it; write-time content screening misses it, and an additive provenance penalty stops it only by suppressing legitimate untrusted evidence. A poisoning study (arXiv 2608.21230, 2026) uses false assertions generated in a single pass with no instruction, trigger or retriever optimization: poisoning 1.2% of a LongMemEval corpus reduces accuracy from 0.850 to 0.300. A four-stage screening pipeline with 0.832 recall on indirect prompt injection rejects 0 of 360 poisoned memories, since separating false from true generally requires external grounding. The shipped provenance weight is statistically indistinguishable from no defense (p=0.80); a stronger weight lifts accuracy from 0.3167 to 0.7000 when untrusted content is mostly benign, but when the answer-bearing evidence arrives untrusted, evidence recall falls to zero and accuracy to 0.0417. Under the measured similarity regime the additive term has no usable setting, so the paper argues for bounded occupancy constraints at retrieval. Distinct from stored prompt injection, where memory carries directive payloads, this covers directive-free false claims that both defenses fail against. Implication for building agent systems: do not rely on screening or provenance down-weighting against false memories.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-stored-prompt-injection",
      description: "Stored prompt injection treats durable memory as an attack surface for directive payloads; this extends it to directive-free false assertions that content screening misses and additive provenance weighting cannot separate from legitimate untrusted evidence.",
    },
    {
      type: "cross-reference",
      targetId: "agent-admission-time-hubness-gate",
      description: "Both place a defense at memory write time; the hubness gate targets records crafted to neighbour many queries, while this study shows a write-time content screen rejected none of 360 false assertions.",
    },
    {
      type: "analogy",
      targetId: "agent-salience-induction-attack",
      description: "Both mislead an agent through retrieved content without any instruction: salience induction redirects reasoning with true but emphasized facts, while memory poisoning plants plainly worded false assertions that screening cannot flag.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
