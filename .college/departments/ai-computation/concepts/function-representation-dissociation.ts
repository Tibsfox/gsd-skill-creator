/**
 * Function-Representation Dissociation -- ai-computation concept (Q4-2026 arXiv picks scan, Representation Probing wing).
 *
 * Source: arXiv:2609.38998 (2026).
 *
 * @module departments/ai-computation/concepts/function-representation-dissociation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 80 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const functionRepresentationDissociation: RosettaConcept = {
  id: "ai-computation-function-representation-dissociation",
  name: "Function-Representation Dissociation",
  domain: 'ai-computation',
  description:
    "Similar internal representations do not imply similar function, and similar function does not imply similar representations, so comparing neural codes is not by itself comparing what networks compute. An analytical study (arXiv 2609.38998, 2026) relates representation and function using analysable two-layer linear networks and numerical simulations in non-linear networks. It finds the two dissociated, allowing representational similarity without functional similarity and vice versa. Neither robustness to input noise nor the level of generalization error constrains representations to the task, whereas networks robust to parameter noise have limited representational flexibility and must employ task-specific representations. The authors suggest that representational alignment reflects computational advantages beyond functional alignment alone, which matters for multivariate pattern analyses that decode and compare the codes of artificial and biological networks. Distinct from feature use versus steering, which asks whether a tracked feature is actually used by the model, this concept shows representational and functional similarity separating in both directions. Implication for operating LLMs: do not read matching activations, or a representation distance, as evidence of matching or changed behavior without a functional check.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-feature-use-versus-steering",
      description: "Feature use versus steering separates tracking a concept from using it; function-representation dissociation adds that two networks can share representations without sharing function, and the reverse.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-activation-delta-probe",
      description: "The activation-delta probe reads drift from L2 distance between activation states; the dissociation result cautions that such representational distance need not track a change in function.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-adversarial-parameter-decomposition",
      description: "Adversarial parameter decomposition grounds explanation in ablation-tested behavior of parameters, the kind of functional check this dissociation says representational similarity alone cannot supply.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-interpretive-equivalence",
      description: "Function-representation dissociation warns against reading matching activations as matching behavior without a functional check, while interpretive equivalence offers an algorithm estimating whether two models share a common interpretation, with guarantees relating a model's algorithmic interpretations, circuits and representations.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
