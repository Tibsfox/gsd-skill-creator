/**
 * Observation Requirement Decision Fusion -- agent-systems concept (October-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2611.00628 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/observation-requirement-decision-fusion
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 229 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const observationRequirementDecisionFusion: RosettaConcept = {
  id: "agent-observation-requirement-decision-fusion",
  name: "Observation Requirement Decision Fusion",
  domain: 'agent-systems',
  description:
    "A value needed to execute an action need not be observed by the model to generate that action: separating execution dependencies from observations required for generation shows which returns to the model are necessary. AgentPRO (arXiv 2611.00628, 2026), a compiler framework implemented for AppWorld agents, makes this distinction over a hierarchy of duties, generation regions and operations. Region transformations combine compatible duties into fewer model requests, operation transformations reduce redundant context and tool work, and eliminating a redundant read can remove an observation requirement that separates generation regions. Runtime guards check state-dependent assumptions and retain fallback paths. On 115 tasks selected by successful historical baseline executions, automatic AgentPRO reduces all-attempt mean token consumption by 41.85% and mean component time by 6.61% relative to those baselines, completing 110 of 115 tasks. Distinct from guarded behavior compilation, which removes the model from spans witnessed to be deterministic: this keeps the model deciding and removes round trips carrying a value it need not observe. Implication for building agent systems: ask of each model round trip whether the model must observe the value or the action merely needs it.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-guarded-behavior-compilation-deopt",
      description: "Both optimize an agent run behind runtime guards with a fallback; guarded compilation takes the model out of spans witnessed to be deterministic, while decision fusion keeps the model and removes round trips needing no observation.",
    },
    {
      type: "cross-reference",
      targetId: "agent-solved-mdp-decision-controller",
      description: "The solved controller replaces recurring decisions with a policy solved from logs and defers unseen states to the LLM; decision fusion leaves decisions with the model and reduces the requests needed to make them.",
    },
    {
      type: "analogy",
      targetId: "agent-run-dependency-graph",
      description: "Both split one agent run's dependencies into two layers; the run dependency graph separates what ran in what order from what each step relied on, while this splits reliance itself into execute-only and must-observe.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
