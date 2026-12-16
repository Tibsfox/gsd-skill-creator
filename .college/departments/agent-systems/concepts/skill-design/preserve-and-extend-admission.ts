/**
 * Preserve-and-Extend Admission -- agent-systems concept (self-improving agents 2026-12, Skill Design wing).
 *
 * Source: arXiv:2608.07545, arXiv:2609.36043, arXiv:2610.01073 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/preserve-and-extend-admission
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 323 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const preserveAndExtendAdmission: RosettaConcept = {
  id: "agent-preserve-and-extend-admission",
  name: "Preserve-and-Extend Admission",
  domain: 'agent-systems',
  description:
    "An evolved variant earns admission by what it solves item by item, not on average: it must extend coverage without losing more parent solves than a stated tolerance, under current conditions. DarwinX's preserve-and-extend contract admits a child harness only on positive net gain with regressions within tolerance; on Terminal-Bench 2.1 the full system lifts base Monet from 75.5% to 83.2%, and of 88 paired tasks 36 improve and 9 regress (arXiv 2608.07545, 2026). An average-score gate admits permanent regressions, since an edit can raise the average while breaking solved items; SAGE runs incumbent and candidate on identical items, charges each regression lambda times a repair's reward, and commits only on a one-sided paired test, lowering the regression rate in 19 of 20 settings, from 36.5% to 0% on LiveMath with DeepSeek-V4 (arXiv 2609.36043, 2026). Scores also go stale: after a new authorization dependency, historical scores preserved the same unsafe programs in 22 of 48 framework histories despite a correct alternative in every affected archive, and refreshing scores restored correctness on the original suite (arXiv 2610.01073, 2026). Distinct from the held-out evolution gate, which checks that an aggregate held-out score does not regress, this tracks each solved item. Implication for building agent systems: keep per-item results, price regressions above repairs, and re-score archives when the contract changes.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-held-out-evolution-gate",
      description: "The held-out evolution gate commits a self-evolved artifact if it does not regress on a disjoint split; preserve-and-extend admission refines that non-regression test from an aggregate score to the per-item solved set.",
    },
    {
      type: "analogy",
      targetId: "agent-partial-order-recovery-admission",
      description: "Both reject a single scalar as the admission criterion: recovery admission compares proposals under a product order over violation state, and preserve-and-extend admission compares solved sets item by item against the parent's.",
    },
    {
      type: "cross-reference",
      targetId: "agent-keep-if-better-is-adaptive-multiple-testing",
      description: "SAGE's paired test controls error per comparison while the validation set is reused across optimization steps, leaving trajectory-level error uncontrolled; keep-if-better as adaptive multiple testing addresses that repeated-gate side of admission.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
