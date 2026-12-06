/**
 * Experience Memory Reference Leakage -- agent-systems concept (November-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2611.16143 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/experience-memory-reference-leakage
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 261 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const experienceMemoryReferenceLeakage: RosettaConcept = {
  id: "agent-experience-memory-reference-leakage",
  name: "Experience Memory Reference Leakage",
  domain: 'agent-systems',
  description:
    "A held-out gain from an agent's accumulated experience memory counts as cross-task learning only if the held-out tasks share no target output with the stored experience; otherwise retrieval and reference reuse can produce it. An audited evaluation of an evidence-graded agent for Oracle-to-PostgreSQL migration (arXiv 2611.16143, 2026) found that on 1,833 documentation-derived source-reference pairs persistent memory improved reference conformity (RC) over a no-memory baseline by 0.015 [0.004, 0.025], yet 264 of 367 held-out units (72%) shared a PostgreSQL reference with training, and on the 103 leak-free units the effect fell to 0.002 [-0.008, 0.011]. A model-free nearest-target copy baseline scored RC 0.222, outperforming all LLM systems (at most 0.163); a reference-grouped split reduced copying to 0.119, and a rerun on 374 units in 118 independent target groups found no statistically distinguishable memory effect (0.005 [-0.003, 0.017]). Distinct from memory ablation identifiability conditions, which covers a memory null that is structural: this adds the mirror hazard, a spurious gain from shared targets, and two controls that expose it. Implication for building agent systems: split held-out tasks by target group, not by item, and report a model-free copy baseline beside any memory gain.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-memory-ablation-identifiability-conditions",
      description: "That concept warns that a memory ablation can return a structural null when recall has nothing informative to retrieve; this one covers the opposite artifact, an apparent gain produced by held-out units sharing a target with stored experience.",
    },
    {
      type: "cross-reference",
      targetId: "agent-held-out-evolution-gate",
      description: "The gate admits a self-evolved artifact on held-out performance; the audit shows a held-out set can still share target outputs with training, so the gate's split should be grouped by target before a gain is read as learning.",
    },
    {
      type: "cross-reference",
      targetId: "agent-evaluator-validity-audit",
      description: "Both turn the audit onto the evaluation instead of the agent: that one examines a benchmark's scoring harness, while this one examines the train and held-out split and adds a model-free copy baseline as a control.",
    },
    {
      type: "cross-reference",
      targetId: "agent-delivered-memory-use-audit",
      description: "Both ask whether a measured memory benefit is real: the delivered-memory audit compares each delivered entry with what the agent could already see, while this audit checks whether held-out targets already sit in the stored experience.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
