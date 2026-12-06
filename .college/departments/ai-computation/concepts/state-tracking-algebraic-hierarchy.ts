/**
 * State Tracking Algebraic Hierarchy -- ai-computation concept (November-2026 arXiv, Representation Probing wing).
 *
 * Source: arXiv:2611.03094 (2026).
 *
 * @module departments/ai-computation/concepts/state-tracking-algebraic-hierarchy
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 73 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const stateTrackingAlgebraicHierarchy: RosettaConcept = {
  id: "ai-computation-state-tracking-algebraic-hierarchy",
  name: "State Tracking Algebraic Hierarchy",
  domain: 'ai-computation',
  description:
    "State tracking is not one capability but a hierarchy of word problems with four increasing levels: r-trivial, corresponding to immutable assignment to variables in programming; aperiodic, where assignments are mutable; soluble, where assignments are self-referential; and general finite state tracking. Theory (arXiv 2611.03094, 2026) places architectures on these levels: the class of problems transformers are thought to length-generalize on does not even contain all aperiodic state tracking, Gated DeltaNet (GDN) with positive eigenvalues provably expresses all aperiodic problems, and the regular languages recognized by certain transformers are precisely all soluble ones. On StateBench, a 4-tier long-horizon benchmark, direct training experiments across architectures largely align with theoretical expectation, and no pretrained model evaluated, open hybrid or closed frontier, robustly solves even soluble state tracking. Distinct from the entity rebinding circuit, which covers one circuit that rebinds an entity inside a trained model: this is a graded expressivity limit on which classes of state tracking an architecture can represent. Implication for operating LLMs: state a model's state-tracking ability by the level it reaches, and do not rely on it to carry long chains of self-referential updates internally.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-entity-rebinding-circuit",
      description: "The rebinding circuit shows how a trained model keeps an entity bound to its current attribute as state changes; the hierarchy says which classes of such state tracking an architecture can express at all.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-condition-before-context-ordering",
      description: "Both are formal limits on state update in sequence models: ordering bounds the memory a causal processor needs for conditional state update tasks, while the hierarchy grades state-tracking problems by which architectures express them.",
    },
    {
      type: "cross-reference",
      targetId: "agent-context-resident-state",
      description: "Context-resident state reports that an agent's early plan does not become persistent hidden state; the hierarchy adds a formal account of which kinds of state a sequence architecture can track internally.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
