/**
 * Fragment Completion Semantics -- agent-systems concept (July-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2607.12490 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/fragment-completion-semantics
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 157 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const fragmentCompletionSemantics: RosettaConcept = {
  id: "agent-fragment-completion-semantics",
  name: "Fragment Completion Semantics",
  domain: 'agent-systems',
  description:
    "A claim an LLM makes about an incomplete code fragment has no absolute meaning: it depends on an implicit completion model describing how the fragment may be refined into a complete program. Completion semantics (arXiv 2607.12490, 2026) formalizes incomplete programs as denoting a space of possible refinements and defines the correctness of existential inferences relative to a completion model, so a reported bug is correct whenever some completion within the model witnesses it. This explains why many LLM-generated reports are neither simply correct nor incorrect. A witness-generation workflow constructs executable refinements of the original fragment; witnesses serve as evidence for a claim and expose the assumptions required to support it. Evaluated on real-world LLM-generated bug reports and program-analysis tasks, witness generation distinguishes inferences supported by plausible completions from those requiring unrealistic assumptions. Distinct from execution-grounded selection, which runs complete candidate programs to choose among them: this adds a correctness criterion for claims about incomplete code and executable witnesses for the assumed context. Implication for building agent systems: require a runnable witness completion before accepting a bug report made from a partial view of the code.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-execution-grounded-selection",
      description: "Execution-grounded selection runs complete candidates to choose among them; completion semantics extends execution-as-evidence to incomplete code by first constructing the executable completion that a claim silently assumes.",
    },
    {
      type: "analogy",
      targetId: "agent-partial-program-compiler-feedback",
      description: "Both make an incomplete program checkable by completing it: sealing completes a generation prefix for a compiler, while witness generation completes a fragment so that a claimed bug can be executed.",
    },
    {
      type: "analogy",
      targetId: "agent-underspecification-semantic-collapse",
      description: "Same hidden-assumption shape: an underspecified prompt admits several interpretations and an incomplete fragment admits several completions, and in both the model commits to one without stating which it assumed.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
