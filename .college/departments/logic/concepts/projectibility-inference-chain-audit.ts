/**
 * Projectibility Inference Chain Audit -- logic concept (arXiv 18-month scan 3 2025-2026, Arguments & Reasoning wing).
 *
 * Source: arXiv:2607.26159 (2026).
 *
 * @module departments/logic/concepts/projectibility-inference-chain-audit
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 73 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const projectibilityInferenceChainAudit: RosettaConcept = {
  id: "logic-projectibility-inference-chain-audit",
  name: "Projectibility Inference Chain Audit",
  domain: 'logic',
  description:
    "Projectibility is the property of a generalization whose extension from observed to unobserved cases is warranted. Goodman's new riddle of induction shows that fit to data cannot settle it: every emerald examined so far is green, and also grue (green if examined before a future date, blue otherwise), yet the two disagree about emeralds examined later. Consequential claims rest on chains of such extensions, and warrant does not compose automatically: each link can be warranted while the chain is not, because the target of one step need not be the source of the next, and apparently independent supports can share data or model lineage. Reynolds (arXiv 2607.26159, 2026) makes this explicit for AI evaluation and operationalizes it as an interface audit: typed source and target descriptions, and a procedure separating endpoints that never meet from endpoints that meet while warrant fails to cross. A legal-research case shows how benchmark evidence and a deployment study can each be sound yet remain parallel; a known-truth demonstration shows why aggregate stability can erase distinctions a later projection requires. Distinct from counting the evidential roots behind one claim, this concept requires that each step's target be the next step's source and that warrant cross every interface.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python can model each inferential step as a dataclass with typed source and target fields (system, population, outcome, conditions), a warrant and a set of lineage tags. An audit loop over consecutive steps reports a join that never meets when a target field differs from the next source field, a join where warrant fails when fields match but the next warrant's assumptions are not delivered, and supports whose lineage sets intersect.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ can turn a missing join into a compile error: each step is a template Step<From, To> over tag types describing system, population, outcome and conditions, and a compose function accepts only a Step<A, B> followed by a Step<B, C>, so a benchmark-to-deployment chain whose descriptions differ does not compile. Runtime checks remain for warrant assumptions and for supports that share a lineage hash in a std::unordered_set.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison can type each step as a record holding source and target descriptions and compose two steps with a function returning Either, giving Left with a reason when the first step's target differs from the second's source. Content-addressed hashes make a natural lineage tag: two supports derived from the same dataset or model definition reference the same hash, so the audit counts them as one root, not two.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-replication-corroboration-lineage-quotient",
      description: "The lineage quotient counts distinct evidential roots behind one claim; the chain audit applies that check to the supports of each step, so supports sharing data or model lineage are not counted as independent.",
    },
    {
      type: "dependency",
      targetId: "log-inductive-reasoning",
      description: "Inductive reasoning draws general conclusions from observed cases without guaranteeing them; projectibility asks which of the rival extensions those cases fit is warranted, and the audit asks it at every step of a chain.",
    },
    {
      type: "dependency",
      targetId: "log-argument-structure",
      description: "Argument structure diagrams how sub-conclusions feed later premises; the projectibility audit adds a typed check that a sub-conclusion's target description matches the source the next premise needs before the link is accepted.",
    },
    {
      type: "analogy",
      targetId: "data-science-claim-design-guarantee-alignment",
      description: "Claim-design-guarantee alignment requires one result's claim, design and formal guarantee to match; the chain audit asks the same of the joins between successive results, where each target must match the next source.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
