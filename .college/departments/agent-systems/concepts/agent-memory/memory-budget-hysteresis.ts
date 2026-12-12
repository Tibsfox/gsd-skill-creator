/**
 * Memory Budget Hysteresis -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Agent Memory wing).
 *
 * Source: arXiv:2608.00303 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/memory-budget-hysteresis
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 298 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const memoryBudgetHysteresis: RosettaConcept = {
  id: "agent-memory-budget-hysteresis",
  name: "Memory Budget Hysteresis",
  domain: 'agent-systems',
  description:
    "Agent memory is often provisioned as if its byte budget only grows, but platforms adjust quotas with load and cost, and capability does not follow the budget back up: after a squeeze-and-recover cycle the agent settles below its pre-squeeze level, a gap called memory hysteresis. Deletion and one-way compression discard the material needed for later rebuilding, so any policy that only keeps or drops entries provably carries a residual-deficit floor. CrystalMem (arXiv 2608.00303, 2026), an elastic memory sidecar, instead demotes entries across four fidelity states and recovers capability through verified recrystallization. It achieves the highest restored capability in every setting; from a 50% byte budget it matches the strongest budgeted baseline at full provision on every environment, and at equal budgets it leads by +4.6 pp on average. Distinct from budget-conditioned consolidation, which chooses between retaining and consolidating at a given budget, this treats a budget that falls and rises again and shows that irreversible discards leave a lasting deficit. Implication for building agent systems: where quotas can shrink, demote memory to recoverable lower-fidelity states instead of deleting it.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-budget-conditioned-consolidation",
      description: "Budget-conditioned consolidation picks retain versus consolidate at one fixed budget; hysteresis adds that budgets fall and rise, and that keep-or-drop choices made under a squeeze cap the capability recoverable afterwards.",
    },
    {
      type: "cross-reference",
      targetId: "agent-brittle-memory-source-first-compression",
      description: "Source-first compression keeps the work behind a conclusion so memory stays correctable; demotion to recoverable fidelity states keeps rebuild material for a similar reason, for a budget that later returns.",
    },
    {
      type: "cross-reference",
      targetId: "agent-load-bearing-eviction",
      description: "Load-bearing eviction decides what to discard when history outgrows a budget; hysteresis shows that any policy that only keeps or drops entries carries a residual-deficit floor once the budget is restored.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
