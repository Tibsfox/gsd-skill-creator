/**
 * Bounded Gate Score Drift -- agent-systems concept (self-improving agents 2026-12, Integration & Evaluation wing).
 *
 * Source: arXiv:2610.21646, arXiv:2610.09239 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/bounded-gate-score-drift
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 326 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const boundedGateScoreDrift: RosettaConcept = {
  id: "agent-bounded-gate-score-drift",
  name: "Bounded Gate Score Drift",
  domain: 'agent-systems',
  description:
    "A gate's guarantees relative to a bounded proxy do not control the true objective across rounds: updates each correctly accepted on that proxy can still lower the true score. A formal analysis (arXiv 2610.21646, 2026) proves that in the fully general setting no terminating gate can both never accept a non-improvement and never miss an available improvement, even when randomized with error at most 1/3. Bounded evaluation with a finite proposal budget restores both guarantees for the bounded score, yet an explicit chain of accepted updates raises the bounded score from 0 to k while the true score falls from 2k to k; the paper suggests occasional re-evaluation with a larger budget. A winner's-curse model (arXiv 2610.09239, 2026) gives a statistical counterpart, in which greedy commits of uniformly harmful proposals drift held-out performance down while every commit reports a gain, though its exploratory Goodhart loss did not replicate in pre-registered runs; scoring start and current instruction on 64 never-selected items cut the reported gain's root-mean-square error from 15.5 to 5.7 points. Distinct from recursive self-gate collapse, where the gate is the generator's own judgment, this drift needs no self-reference: the gate is exogenous and exact on its proxy. Implication for building agent systems: periodically re-score the whole chain of accepted changes with a larger budget or fresh held-out items.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "ai-computation-recursive-self-gate-collapse",
      description: "Both show a gate's score rising while true quality falls; in self-gate collapse the gate is coupled to the generator, whereas bounded-gate drift arises under an exogenous gate that is exact on its proxy.",
    },
    {
      type: "cross-reference",
      targetId: "agent-held-out-evolution-gate",
      description: "The held-out gate judges each edit against its predecessor on a disjoint split; bounded-gate drift shows that per-update acceptance on a proxy cannot by itself control the true objective across a chain of rounds.",
    },
    {
      type: "cross-reference",
      targetId: "agent-keep-if-better-is-adaptive-multiple-testing",
      description: "Keep-if-better testing traces inflated gains to selection noise on a reused set; bounded-gate drift adds a noise-free route in which the proxy itself diverges from the true score across accepted rounds.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
