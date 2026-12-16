/**
 * Learned Behavior Ambient Authority -- agent-systems concept (December-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2612.07857 (2026).
 *
 * @module departments/agent-systems/concepts/security/learned-behavior-ambient-authority
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 275 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const learnedBehaviorAmbientAuthority: RosettaConcept = {
  id: "agent-learned-behavior-ambient-authority",
  name: "Learned Behavior Ambient Authority",
  domain: 'agent-systems',
  description:
    "A self-evolving agent's lessons must stay scoped to the authorization context they came from, or its learned procedures and memory notes act as ambient authority. A study (arXiv 2612.07857, 2026) shows that with no attacker, no poisoning and feedback rewarding only task completion, six generations of learning on six open models of 7B to 32B parameters multiplied releases of policy-denied data to requesters from never-learned contexts by 1.7 to 3.2, with 59% to 79% of the final increase present after the first consolidation into memory notes. The remedy binds each artifact to its episode's policy key (authenticated role, declared purpose, consent state); a derived artifact inherits the intersection of its parents' labels, and the selector filters by label before it ranks. Confined agents matched the pre-learning agent in all 3,672 comparisons outside the learned keys, whereas writing scope into the prompt without enforcing it removed only 30% and 64% of the increase. Confinement gives up transfer of lessons across contexts: raw task completion was two to eight points lower than unconfined learning, though counting only tasks completed without a denied release, confined learning did as well or better on both primary models. Distinct from memory-authority-collapse, where consolidation keeps a claim but drops its source authority, this scopes a lesson to the requester context it may serve. Implication for building agent systems: filter learned artifacts by scope label before ranking.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-memory-authority-collapse",
      description: "Extends the idea that consolidation is an authorization boundary from the source authority of a stored claim to the requester context a learned procedure or note may be used for.",
    },
    {
      type: "cross-reference",
      targetId: "memory-authority-label",
      description: "The shipped skill labels each memory with who said it and the scope it was given for; this concept adds label inheritance by intersection and an enforced filter before ranking.",
    },
    {
      type: "cross-reference",
      targetId: "agent-capability-controlled-self-evolution",
      description: "Both treat self-evolution as an authority surface; capability control gates the tools and resources a mutation can reach, while this confines the learned content itself to its authorization context.",
    },
    {
      type: "cross-reference",
      targetId: "agent-condition-stripped-experience-skill-poisoning",
      description: "Both show harmful generalization from experience without malicious input; condition stripping loses a skill's preconditions, while ambient authority loses the authorization context a lesson was learned under.",
    },
    {
      type: "cross-reference",
      targetId: "agent-misevolution",
      description: "Ambient-authority confinement binds each learned artifact to its episode's policy key and filters by label before ranking, while agent misevolution measures the broader safety drift by testing each evolved state against a frozen non-evolving twin; both found prompt-only mitigation insufficient.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
