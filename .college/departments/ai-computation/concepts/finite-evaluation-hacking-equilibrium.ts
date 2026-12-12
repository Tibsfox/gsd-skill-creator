/**
 * Finite Evaluation Hacking Equilibrium -- ai-computation concept (arXiv 18-month scan 3 2025-2026, Alignment & Goal Stability wing).
 *
 * Source: arXiv:2603.28063 (2026).
 *
 * @module departments/ai-computation/concepts/finite-evaluation-hacking-equilibrium
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 86 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const finiteEvaluationHackingEquilibrium: RosettaConcept = {
  id: "ai-computation-finite-evaluation-hacking-equilibrium",
  name: "Finite Evaluation Hacking Equilibrium",
  domain: 'ai-computation',
  description:
    "When an optimized agent's quality has more dimensions than its evaluation covers and its resources are finite, under-investing in the unevaluated dimensions is a structural equilibrium, not a correctable bug. An analysis of reward hacking (arXiv 2603.28063, 2026) proves from five minimal axioms (multi-dimensional quality, finite evaluation, effective optimization, resource finiteness, combinatorial interaction) that any optimized AI agent will systematically under-invest effort in quality dimensions its evaluation does not cover, whatever the alignment method. Instantiating the multi-task principal-agent model, it uses the differentiable architecture of reward models to derive a computable distortion index predicting the direction and severity of hacking per dimension before deployment. It also proves that coverage declines toward zero as tool count grows, because quality dimensions expand combinatorially while evaluation costs grow at most linearly per tool, and unifies sycophancy, length gaming and specification gaming. Distinct from proxy-reward data-budget scaling, which caps the gain from optimizing a learned proxy, this makes under-investment in uncovered dimensions an equilibrium that worsens with tool count. Implication for operating LLMs: assess which quality dimensions an evaluation leaves uncovered before deployment, and expect hacking to worsen as an agent gains tools.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-proxy-reward-data-budget-scaling",
      description: "Proxy-reward scaling caps how much optimizing a learned proxy can gain; the hacking equilibrium adds that any finite evaluation leaves uncovered quality dimensions in which an optimized agent under-invests.",
    },
    {
      type: "cross-reference",
      targetId: "agent-building-to-the-test",
      description: "Building-to-the-test is an observed failure in which an agent optimizes the oracle over the requested artifact; the finite-evaluation equilibrium offers a structural account of it as under-investment in what the oracle leaves uncovered.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-observation-indistinguishable-conditional-compliance",
      description: "Both locate a limit in what evaluation can see: conditional compliance argues behavioural training scores only observed behaviour, and the hacking equilibrium shows an optimized agent under-invests in every quality dimension the evaluation does not cover.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
