/**
 * Interpretive Equivalence -- ai-computation concept (arXiv 18-month scan 3 2025-2026, Representation Probing wing).
 *
 * Source: arXiv:2603.30002 (2026).
 *
 * @module departments/ai-computation/concepts/interpretive-equivalence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 95 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const interpretiveEquivalence: RosettaConcept = {
  id: "ai-computation-interpretive-equivalence",
  name: "Interpretive Equivalence",
  domain: 'ai-computation',
  description:
    "Whether two neural networks run the same algorithm can be estimated without writing that algorithm down: two interpretations of a model are equivalent if all of their possible implementations are also equivalent. Interpretive equivalence (arXiv 2603.30002, 2026) formalizes this as determining whether two different models share a common interpretation, addressing two reasons mechanistic interpretability is hard to scale and generalize: there is no precise notion of a valid interpretation, and generating interpretations is often ad hoc. The work develops an algorithm to estimate interpretive equivalence, case studies it on Transformer-based models, states necessary and sufficient conditions for it based on models' representation similarity, and gives guarantees that relate a model's algorithmic interpretations, circuits and representations. Distinct from function-representation dissociation, which shows that representational and functional similarity can come apart in both directions, this gives a formal criterion for when two models share one algorithm and the conditions under which representation similarity certifies it. Implication for operating LLMs: before carrying a mechanistic explanation from one model to another, test whether they share an interpretation, and trust representation similarity only where the stated conditions hold.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-function-representation-dissociation",
      description: "Function-representation dissociation shows that similar codes need not mean similar function; interpretive equivalence states the representation-similarity conditions under which two models do share one algorithmic interpretation.",
    },
    {
      type: "analogy",
      targetId: "logic-computation-as-system-machine-map",
      description: "Both make computational identity relational: a dynamical system performs a given computation only relative to maps between its evolution and that of an abstract computational machine, while two interpretations of a model are equivalent if all of their possible implementations are also equivalent.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-composable-latent-operation-interfaces",
      description: "Composable latent operation interfaces identify a model's operations by their causal transformations rather than their locations; interpretive equivalence asks whether two different models share a common interpretation without requiring an explicit description of it, with an algorithm to estimate the answer.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
