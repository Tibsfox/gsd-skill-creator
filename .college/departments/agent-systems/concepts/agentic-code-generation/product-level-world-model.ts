/**
 * Product-Level World Model -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Agentic Code Generation wing).
 *
 * Source: arXiv:2612.04946 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/product-level-world-model
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 301 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const productLevelWorldModel: RosettaConcept = {
  id: "agent-product-level-world-model",
  name: "Product-Level World Model",
  domain: 'agent-systems',
  description:
    "When an agent's observations do not track the changes that decide success, its world model should forecast the state of the product it is building rather than the next observation. For coding agents an edit returns the same confirmation whether or not it fixes a bug, and local tests can disagree with official outcomes, so the useful forecast is whether the code passes the official tests and how the rendered program behaves. PreVision (arXiv 2612.04946, 2026) internalizes this during training by writing verified product forecasts into the agent's reasoning at key decision points. On ProWM-Bench, PreVision improves trial-level task success over agent-only training by 10.4 percentage points on SWE-MM and 7.7 points on SWE-rebench V2 + ScaleSWE, while also improving product-level prediction. Distinct from executable world-model induction, which holds an agent's model of its environment as programs checked against interaction history, this concerns the choice of prediction target. Implication for building agent systems: where tool confirmations carry no signal about success, train and score an agent's forecasts against product outcomes, not against the next observation.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-executable-world-model-induction",
      description: "Executable induction fixes the form of an agent's environment model as programs checked against history; the product-level model fixes its prediction target, forecasting official-test outcomes and rendered behaviour instead of observations.",
    },
    {
      type: "cross-reference",
      targetId: "agent-false-success",
      description: "False success is an agent claiming completion while ground-truth state disagrees; a product-level forecast targets that ground-truth state directly, because edit confirmations and local tests may not reveal it.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-latent-world-model",
      description: "Both replace raw next observations as the prediction target: the latent world model predicts future embeddings from current embeddings and an action, while the product-level model predicts the built artifact's test outcome and behaviour.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
