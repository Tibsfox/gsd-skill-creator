/**
 * Bayesian Filtering Memory Layer -- ai-computation concept (arXiv 18-month scan 3 2025-2026, Representation Probing wing).
 *
 * Source: arXiv:2605.31163 (2026).
 *
 * @module departments/ai-computation/concepts/bayesian-filtering-memory-layer
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 98 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const bayesianFilteringMemoryLayer: RosettaConcept = {
  id: "ai-computation-bayesian-filtering-memory-layer",
  name: "Bayesian Filtering Memory Layer",
  domain: 'ai-computation',
  description:
    "A recurrent sequence layer can be derived from explicit assumptions about memory: write evidence by exact Bayesian filtering and read out the mean of a query-dependent predictive distribution. In this design-model framework (arXiv 2605.31163, 2026), the linear-Gaussian Bayesian Layer propagates a mean and a covariance that tracks uncertainty over stored associations, steering writes toward uncertain directions, attenuating gains as evidence accumulates and preserving confident memories. Linear attention, GLA and Mamba-2/SSD are exact filters under a latent-input design model, whereas DeltaNet and related Delta-rule models are covariance-reset reductions. Restoring covariance propagation yields closed-form, empirically verified predictions for retrieval dynamics and improves robustness beyond the training regime in controlled collision studies, learned associative recall and the Zoology MQAR benchmark; distilling Bayesian Layers into a pretrained 340M Gated DeltaNet improves RULER long-context retrieval over a matched-compute control, at a 2.5-2.7% held-out perplexity cost. Distinct from test-time training, which writes fast weights toward a next-token target, this concept derives memory writes as covariance-propagating filtering. Implication for operating LLMs: a fixed-state memory that tracks uncertainty over its contents can shield confident associations from collisions.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-test-time-training",
      description: "Test-time training writes fast weights toward a next-token prediction target during inference; the Bayesian layer instead derives each memory write from exact filtering, with a covariance that scales write gains by stored uncertainty.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-excitation-gramian-as-information-curvature",
      description: "An adaptive estimator learns only along directions its regressor has explored; the Bayesian layer's covariance likewise records which association directions remain uncertain and steers new memory writes toward them.",
    },
    {
      type: "cross-reference",
      targetId: "agent-partitioned-memory-overwrite-shielding",
      description: "Partitioned memory bounds write scope architecturally, updating one memory head per step while the remaining heads are shielded from overwriting; the Bayesian layer protects confident memories instead by attenuating write gains where evidence has already accumulated.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-tempered-bayes-filter",
      description: "Both read a recurrent update as a Bayesian filter: the tempered filter rebalances prior against data on an imperfect model, while the Bayesian layer uses filtering to set where and how strongly memory writes land.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
