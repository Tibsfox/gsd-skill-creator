/**
 * Verified Memory Release -- agent-systems concept (November-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2611.09472 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/verified-memory-release
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 247 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const verifiedMemoryRelease: RosettaConcept = {
  id: "agent-verified-memory-release",
  name: "Verified Memory Release",
  domain: 'agent-systems',
  description:
    "Consolidating stored experience into model weights requires two separate decisions: which experience to train on, and when its external records may leave retrieval. Mastery-only admission can exclude useful teacher demonstrations, and removal immediately after training can discard guidance the model still needs. ENGRAM (arXiv 2611.09472, 2026) separates the two: a demonstration-aware gate admits skills on student mastery or sufficient successful teacher demonstrations, and a verification gate compares the updated model without episodic retrieval against the base model with retrieval on reserved probes. Release requires valid training participation and scores meeting both relative and absolute criteria; records for skills that fail verification remain retrievable. In a controlled held-out comparison, verified release substantially reduces the retrievable footprint while remaining close to retain-all performance and outperforming immediate and budget-matched random release. Distinct from experience internalization collapse, which covers what should be baked into weights and what should stay external: this adds a verified decision about when an external record may be retired. Implication for building agent systems: retire a memory record only after a retrieval-free check on reserved probes passes.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-experience-internalization-collapse",
      description: "Internalization collapse concerns the risk of baking accumulated experience into weights through repeated fine-tuning; verified release governs the step after training, deciding when the external record of that experience may leave retrieval.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-internalization",
      description: "Skill internalization distils skills mined from the policy's own rollouts into its weights, so that no skill bank is queried at inference; verified release supplies a per-skill check on reserved probes before an external record stops being retrievable.",
    },
    {
      type: "analogy",
      targetId: "agent-held-out-evolution-gate",
      description: "Both gate a change to an agent on held-out evidence: the evolution gate admits a self-evolved artifact, while verified release retires an external record once reserved probes meet relative and absolute criteria.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
