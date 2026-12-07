/**
 * Operational Ambiguity Guarantee Placement -- agent-systems concept (December-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2612.02524 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/operational-ambiguity-guarantee-placement
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 272 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const operationalAmbiguityGuaranteePlacement: RosettaConcept = {
  id: "agent-operational-ambiguity-guarantee-placement",
  name: "Operational Ambiguity Guarantee Placement",
  domain: 'agent-systems',
  description:
    "Safe continuation, in this concept's framing, needs its guarantee where the ambiguity can be resolved. Operational ambiguity is the case in which two execution histories require incompatible safe continuations but induce the same agent-visible observation: a timeout can hide whether an effect committed, a crash can erase invocation state, a stale read can invalidate a planned write. A controlled interface intervention framework (arXiv 2612.02524, 2026) fixes task, backend, fault, controller and model while varying the semantics at the agent-facing boundary, asking whether the guarantee belongs in model policy, the runtime or the tool contract. In a frozen three-model pooled analysis, resumable invocation and durable state each improve recovery by 1.00 on their matched failures, effect-aware interfaces reduce duplicate effects and unsafe commits by 0.569 and 0.500, and postcondition verification reduces incorrect terminal claims by 0.278; mechanism-by-fault negative controls show these effects are failure-specific. Distinct from tool-call-return-assumption, which covers one harness cause of such a hidden outcome, this adds the general indistinguishability criterion that frames where a guarantee should live. Implication for building agent systems: when histories look identical to the agent, a policy reading that observation cannot separate them (this concept's inference; the paper's experiments vary the interface), so look for the guarantee in the runtime or tool contract, matched to the fault.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-tool-call-return-assumption",
      description: "The return assumption is one instance of operational ambiguity, a call that returns without its action; the criterion here generalizes it and asks where such a case's guarantee should live.",
    },
    {
      type: "cross-reference",
      targetId: "agent-semantic-tool-transactions",
      description: "Task-scoped commit and rollback is one remedy that lives in the runtime; operational ambiguity asks where a remedy should sit, and this paper's negative controls show each of its interface mechanisms helps only on its matched fault.",
    },
    {
      type: "cross-reference",
      targetId: "agent-fault-episode-control-reach",
      description: "Both treat a control as effective only on the faults it actually reaches; operational ambiguity adds, as this concept reads it, that a policy reading the observation cannot separate faulty and healthy histories that look identical.",
    },
    {
      type: "cross-reference",
      targetId: "recovery-obligation-carryover",
      description: "The shipped skill keeps protections through an agent-side recovery; this concept reads the cases where the observation cannot tell the histories apart as ones a purely agent-side judgment cannot resolve (the concept's inference).",
    },
    {
      type: "cross-reference",
      targetId: "agent-completion-invariant-authorization-gate",
      description: "Operational ambiguity asks where the guarantee should live when histories needing incompatible continuations look identical to the agent; the completion-invariant authorization gate keeps disagreement among merged agent proposals unresolved and abstains unless every filling of open fields leads to one action.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
