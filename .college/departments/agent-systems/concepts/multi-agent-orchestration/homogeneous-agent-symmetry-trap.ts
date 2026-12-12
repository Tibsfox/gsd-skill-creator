/**
 * Homogeneous Agent Symmetry Trap -- agent-systems concept (September-2026 arXiv, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2609.32939 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/homogeneous-agent-symmetry-trap
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 209 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const homogeneousAgentSymmetryTrap: RosettaConcept = {
  id: "agent-homogeneous-agent-symmetry-trap",
  name: "Homogeneous Agent Symmetry Trap",
  domain: 'agent-systems',
  description:
    "Agents that behave alike cannot break a tie by reasoning about one another. In the symmetry trap, homogeneous LLM agents acting concurrently without communication collide on targets they must split and diverge on targets they must take together. Theory of Mind (ToM) cannot escape it, since homogeneous agents form the same prediction of one another and respond in the same way. Theory of Scene, or ToS (arXiv 2609.32939, 2026), is a training-free reasoning schema in which each agent reads its public role, the only difference between the agents, and the shared task context, so all derive one division of labor. ToS outperforms all six baselines on DivvyBench, GovSim and Overcooked; against ToM given the same inputs it raises the DivvyBench success rate from 71.1% to 99.6%, the GovSim total gain from 207 to 400, and the Overcooked level-normalized throughput from 1.41 to 1.67. Distinct from correlated-failure reliability composition, which covers same-model agents co-failing so redundancy is over-credited: this adds the coordination failure and a role-derived remedy. Implication for building agent systems: give parallel workers distinct public roles and one shared rule mapping role and task to ownership.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-correlated-failure-reliability-composition",
      description: "Both trace a multi-agent failure to agents that behave alike: there shared failures over-credit redundancy, here identical predictions make concurrent agents collide or diverge on their targets.",
    },
    {
      type: "cross-reference",
      targetId: "agent-context-divergence",
      description: "Context divergence is concurrent agents holding mismatched or stale views of shared state; the symmetry trap arises even when every agent observes the same task context and reasons identically.",
    },
    {
      type: "cross-reference",
      targetId: "agent-semantic-concurrency-control",
      description: "Semantic concurrency control handles conflicts once several agents write shared state; a role-derived division of labor fixes who takes which target before anyone acts, with no communication.",
    },
    {
      type: "cross-reference",
      targetId: "agent-simultaneous-revision-aggregate-overshoot",
      description: "In the symmetry trap, homogeneous agents acting without communication form the same prediction of one another and collide, whereas in the congestion task of the simultaneous-revision study, agents did not sufficiently scale corrections to the number of concurrent revisers.",
    },
    {
      type: "cross-reference",
      targetId: "agent-kantian-equilibrium-universalization",
      description: "The symmetry trap's remedy, Theory of Scene, has each agent read its public role, the only difference among the agents, whereas Kantian equilibrium universalization learns over action profiles in which every agent plays the same action; both report GovSim results.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
