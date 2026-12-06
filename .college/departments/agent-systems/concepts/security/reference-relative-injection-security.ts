/**
 * Reference-Relative Injection Security -- agent-systems concept (November-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2611.11506 (2026).
 *
 * @module departments/agent-systems/concepts/security/reference-relative-injection-security
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 265 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const referenceRelativeInjectionSecurity: RosettaConcept = {
  id: "agent-reference-relative-injection-security",
  name: "Reference-Relative Injection Security",
  domain: 'agent-systems',
  description:
    "Prompt-injection security can be stated relative to a reference agent that runs the same plan under the same runtime monitor with a model that never obeys untrusted content: an agent is relatively secure if every leak it has is one the reference already has. PlanTERS (arXiv 2611.11506, 2026) instantiates relative security, a notion from speculative execution, in a small agent language where the attacker chooses how the model follows instructions. Its fence theorem shows that revoking injectable tools at the first untrusted read, never granting them back, makes every plan relatively secure at the event level on finite runs, when each injection is a single call and the model obeys on a schedule fixed in advance; relative security is proved or refuted in Isabelle/HOL for agents with fences, budgets, approvals, loops and dual LLMs. Distinct from taint-triggered capability confinement, which restricts capabilities once untrusted data enters state: this adds the definition under which such defenses are proved or refuted. Implication for building agent systems: judge an injection defense by the leaks it permits beyond those of a never-obeying agent on the same plan and monitor.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-taint-triggered-capability-confinement",
      description: "Confinement supplies the mechanism, restricting capabilities once untrusted data enters the execution context; relative security supplies the criterion, and its fence theorem proves a strict form of that mechanism relatively secure under stated assumptions.",
    },
    {
      type: "cross-reference",
      targetId: "taint-capability-narrowing",
      description: "The shipped skill withholds capabilities in proportion after untrusted content is read; the fence theorem's guarantee is stated for the stricter rule of revoking injectable tools at the first untrusted read and never granting them back.",
    },
    {
      type: "analogy",
      targetId: "agent-formal-agent-verification",
      description: "Both bring a proof assistant to agent assurance: Lean4Agent aims to prove an agent's plan internally consistent, while PlanTERS proves or refutes in Isabelle/HOL whether a defended agent is relatively secure against injection.",
    },
    {
      type: "cross-reference",
      targetId: "agent-hint-channel-privilege-separation",
      description: "Privilege separation keeps untrusted observations away from privileged execution; relative security gives a definition against which such designs can be judged, and dual-LLM agents are among those it proves or refutes.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
