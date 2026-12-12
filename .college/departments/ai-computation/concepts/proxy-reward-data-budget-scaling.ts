/**
 * Proxy Reward Data-Budget Scaling -- ai-computation concept (Q4-2026 arXiv picks scan, Alignment & Goal Stability wing).
 *
 * Source: arXiv:2609.38526 (2026).
 *
 * @module departments/ai-computation/concepts/proxy-reward-data-budget-scaling
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 78 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const proxyRewardDataBudgetScaling: RosettaConcept = {
  id: "ai-computation-proxy-reward-data-budget-scaling",
  name: "Proxy Reward Data-Budget Scaling",
  domain: 'ai-computation',
  description:
    "Gains from optimizing a policy against a learned proxy reward are capped jointly by the preference data behind the proxy and by the optimization budget. A scaling law (arXiv 2609.38526, 2026) finds performance roughly scales as Θ(√min{log(M), K}), where M is the number of comparisons in training data and K is the policy's divergence budget relative to a reference policy; data enters only logarithmically. An information-theoretic model establishes the upper bound, and a constructive procedure shows it is tightly achievable. With a 70B gold reward model generating feedback and proxy reward models trained from 0.6B to 4B models, the law fits with R2 from 97% to 99% and stays robust across model sizes, noise and optimization procedures. Reward optimization resembles choosing from a sequence of IID Gaussian random variables using noisy preference feedback. Distinct from alignment drift, which covers erosion of instruction fidelity as context accumulates, this concept quantifies the limit on gains from optimizing against a learned proxy. Implication for operating LLMs: size the divergence budget to the proxy's preference data, since effort past that cap buys little.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-alignment-drift",
      description: "Alignment drift tracks erosion of instruction-tuning fidelity as context accumulates; proxy reward scaling instead bounds how much alignment optimization against a learned reward can deliver at all.",
    },
    {
      type: "analogy",
      targetId: "agent-building-to-the-test",
      description: "Both concern optimizing against a stand-in for the true objective: an agent passing its test oracle, and a policy pushed against a proxy reward until gains plateau or degrade.",
    },
    {
      type: "analogy",
      targetId: "agent-test-time-scaling-inflection-point",
      description: "Both give a curve for converting extra effort into quality and a point past which more effort pays less: test-time compute for an agent, whose marginal gains fall below independent sampling, and divergence budget against a proxy reward, which adds little once it exceeds the data-limited term.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-finite-evaluation-hacking-equilibrium",
      description: "Proxy reward scaling ties optimization gains to preference data, which enters only logarithmically, and to the divergence budget; the finite-evaluation hacking equilibrium instead uses a computable distortion index to predict the direction and severity of hacking per quality dimension before deployment.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
