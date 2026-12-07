/**
 * Feature Use Versus Steering -- ai-computation concept (October-2026 arXiv, Representation Probing wing).
 *
 * Source: arXiv:2610.07270 (2026).
 *
 * @module departments/ai-computation/concepts/feature-use-versus-steering
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 68 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const featureUseVersusSteering: RosettaConcept = {
  id: "ai-computation-feature-use-versus-steering",
  name: "Feature Use Versus Steering",
  domain: 'ai-computation',
  description:
    "Tracking a concept and steering a behavior do not by themselves show that a model uses a feature: steering can push it far outside its natural range, where its effects need not reflect the model's own computation. An empirical contract (arXiv 2610.07270, 2026) tests features at values observed on natural inputs. Installation copies a feature's value from an input showing a behavior into a matched input lacking it, removal does the reverse, and downstream rescue restores the feature after an upstream edit; installation measures how far the feature suffices, removal and rescue how much the model uses it. Across three kinds of representations the two strengths separate sharply: a published unknown-entity latent strongly steers knowledge abstention, yet installing observed values into matched prompts transfers only a small fraction of the natural known-unknown abstention contrast; dense known-unknown directions show opposite installation-removal asymmetries in Gemma and Llama. Distinct from local-linearity steering, which computes interventions that move behavior: this tests whether the model uses the feature moved. Implication for operating LLMs: treat steering as evidence of control, and claim mechanism only for the intervention tested.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-local-linearity-steering",
      description: "Local linearity supports computing interventions that move behavior; the use-versus-steering contract limits what such a result shows, because steering can push a feature outside its natural range, where effects need not reflect the model's computation.",
    },
    {
      type: "analogy",
      targetId: "agent-knowing-doing-gap",
      description: "A hidden state that encodes whether a tool is needed while the emitted action diverges is the same separation seen in agents: a representation tracking a concept does not show the decision uses it.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-scaffold-default-tool-call-prior",
      description: "The tool-call vector is reported as causally necessary and sufficient; because its abstract does not report whether the interventions stayed at natural-range values, that claim is read under this contract.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-reusable-abstract-code-representations",
      description: "Independent steering of function, programming language and implementation strategy shows those variables are controllable; removal and downstream rescue at natural values are what would show the model uses them.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-function-representation-dissociation",
      description: "Feature use versus steering tests, at values observed on natural inputs, whether a model uses a feature it tracks; function-representation dissociation widens that caution, showing that representational and functional similarity between networks can come apart in either direction.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
