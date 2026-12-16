/**
 * Keep-If-Better Is Adaptive Multiple Testing -- agent-systems concept (self-improving agents 2026-12, Integration & Evaluation wing).
 *
 * Source: arXiv:2606.08106, arXiv:2610.09239, arXiv:2609.36043, arXiv:2612.11856 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/keep-if-better-is-adaptive-multiple-testing
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 325 * 2 * Math.PI / 61;
const radius = 0.85;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const keepIfBetterIsAdaptiveMultipleTesting: RosettaConcept = {
  id: "agent-keep-if-better-is-adaptive-multiple-testing",
  name: "Keep-If-Better Is Adaptive Multiple Testing",
  domain: 'agent-systems',
  description:
    "Committing any change scoring above the incumbent on one small, reused evaluation set is adaptive multiple testing: false commits accumulate and the reported gain inflates. Without a real gain, greedy acceptance commits 13-21 spurious self-modifications per run (72-100% false) while PACE (arXiv 2606.08106, 2026), a paired anytime-valid test, holds at baseline; with a real improvement hidden among noisy proposals, it commits that and essentially nothing else at about 18% lower evaluation cost. In pre-registered greedy loops (arXiv 2610.09239, 2026) the final selection-set score exceeded held-out accuracy by 13 to 20 points with 16 items and by 1 to 5 points with 256, yet the tested acceptance rules did not beat greedy over whole runs. SAGE (arXiv 2609.36043, 2026) adds that aggregate gates admit permanent regressions; its per-item paired gate cuts the regression rate from 36.5% to 0% on LiveMath with DeepSeek-V4. In PESCO-RSI (arXiv 2612.11856, 2026) ungated greedy evolution reaches 100% null family-wise error and repeated fixed-alpha testing 80%. PACE and SAGE bound error per decision, not across a run. Distinct from the held-out evolution gate, which commits edits that do not regress on a disjoint split, this concerns what reusing that split does to later decisions. Implication for building agent systems: pair candidate and incumbent on identical items, discount selection-set gains, and report gains on never-selected items.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-held-out-evolution-gate",
      description: "The held-out evolution gate commits an edit only if it does not regress on a disjoint split; reusing that split across many commits turns the rule into adaptive multiple testing that inflates reported gains.",
    },
    {
      type: "cross-reference",
      targetId: "agent-bounded-gate-score-drift",
      description: "Both concern accepted changes whose measured gain overstates the true one: here through selection noise on a reused set, there through a bounded proxy whose score rises while the true score falls across rounds.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-recursive-self-gate-collapse",
      description: "A self-gate in recursive fine-tuning keeps accepting while correctness falls; a greedy keep-if-better gate likewise reports gains larger than held-out accuracy confirms, though its error comes from selection noise.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
