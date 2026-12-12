/**
 * Generic Self-Prediction -- ai-computation concept (arXiv 18-month scan 3 2025-2026, Alignment & Goal Stability wing).
 *
 * Source: arXiv:2609.09899 (2026).
 *
 * @module departments/ai-computation/concepts/generic-self-prediction
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 89 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const genericSelfPrediction: RosettaConcept = {
  id: "ai-computation-generic-self-prediction",
  name: "Generic Self-Prediction",
  domain: 'ai-computation',
  description:
    "A language model's account of how it would behave counts as self-knowledge only if it beats a control that removes the self from the question, and mostly it does not. Across nine behavioral evaluations, a prediction test (arXiv 2609.09899, 2026) compares a model's forecasts of its own behavior with such controls. Direct self-report is weak (r = +0.04), and showing the exact items only raises prediction to +0.24, while the same item-informed question about capable AI agents in general does just as well (+0.28), and other models' answers about themselves predict the target at least as well as its own. Frontier scale does not detectably change this pattern. First-person framing flatters, understating harmful behavior. Finetuning on a model's own behavioral record can teach narrow self-predictions but also changes the behavior predicted, and the gains do not transfer broadly. Distinct from strategic confidence miscalibration, where delegation incentives distort a confidence report, this concept shows that incentive-free self-predictions mostly reveal a theory of AI assistants in general plus a favorable bias. Implication for operating LLMs: measure behavior, and test any self-report against a generic-agent control.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-strategic-confidence-miscalibration",
      description: "Strategic miscalibration explains distorted confidence reports by delegation incentives; generic self-prediction shows that self-reports made without such incentives still reflect a general theory of AI assistants rather than knowledge of the model itself.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-self-recognition-signatures",
      description: "Self-recognition shows models can identify their own generated text; generic self-prediction finds no comparable self-specific access when models forecast their own behavior, since other models' self-answers predict the target at least as well.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-instruction-induction-conflict",
      description: "Both test models' forecasts of their own behavior: generic self-prediction finds them no better than generic-agent controls, and instruction-induction conflict finds models systematically underestimate their own resistance to induction pressure.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
