/**
 * Integrate-Not-Select Self-Improvement -- agent-systems concept (November-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2611.21056 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/integrate-not-select-self-improvement
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 252 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const integrateNotSelectSelfImprovement: RosettaConcept = {
  id: "agent-integrate-not-select-self-improvement",
  name: "Integrate-Not-Select Self-Improvement",
  domain: 'agent-systems',
  description:
    "A self-improving coding agent can advance its lineage by integrating implementation mechanisms instead of selecting one evaluated child. Evaluate-and-select needs downstream task evidence to decide which candidates continue, so broader exploration incurs increasing evaluation cost. Explore-then-Integrate, ELITE (arXiv 2611.21056, 2026), proposes diverse focused improvements, implements them independently from the same parent, inspects the resulting programs for complementary, redundant and conflicting mechanisms, and reimplements a compatible subset as one descendant, with only deterministic checks of structural and operational validity inside the loop. On SWE-bench Pro it improves the initial agent from 60.0% to 85.6%, compared with 86.7% for the Darwin Godel Machine and 88.3% for the Huxley-Godel Machine, using zero candidate task evaluations and reducing observed wall-clock evolution time by 8.8x and 3.2x, respectively, under the evaluated configurations. Distinct from the self-improving harness, which accepts a harness edit only if it survives regression testing on prior tasks: this swaps selection for integration as the evolution operator. Implication for building agent systems: in-loop task evaluation is a cost that can be traded against accuracy; one feasibility result below both baselines does not make the gate unnecessary.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-self-improving-harness",
      description: "Both have an agent rewrite its own operating implementation; the self-improving harness keeps an edit by evaluating it on tasks, whereas integration advances the lineage on deterministic validity checks alone.",
    },
    {
      type: "cross-reference",
      targetId: "agent-held-out-evolution-gate",
      description: "The held-out gate admits a self-evolved artifact only through a strict in-loop test; integration is a counter-case that removes task evaluation from the loop and lands slightly below the evaluated baselines.",
    },
    {
      type: "analogy",
      targetId: "agent-cross-skill-conflict-reconciliation",
      description: "Reconciliation classifies interactions between independently authored skills as hard conflicts, soft conflicts or redundant instructions and compiles one merged skill; integration sorts the mechanisms of independently implemented variants of the agent's own code into complementary, redundant and conflicting before one descendant is rebuilt.",
    },
    {
      type: "cross-reference",
      targetId: "agent-prior-pull-skill-erosion",
      description: "Prior-pull erosion reports that rewriting a skill without feedback drifts toward the model's prior; integration also evolves without task feedback, so the two should be read together as a tension.",
    },
    {
      type: "cross-reference",
      targetId: "agent-metaproductivity-performance-mismatch",
      description: "Integrate-not-select reaches 85.6% on SWE-bench Pro with zero candidate task evaluations, short of the Huxley-Godel Machine's 88.3%; the metaproductivity-performance mismatch is the gap that machine targets, steering search by an estimate aggregating the benchmark performances of an agent's descendants.",
    },
    {
      type: "cross-reference",
      targetId: "agent-stepping-stone-archives",
      description: "Integrate-not-select is compared with the Darwin Godel Machine, cutting observed wall-clock evolution time by 8.8x; stepping-stone archives describe that baseline's archive of coding agents, which reached 50.0% on SWE-bench where keeping only the latest agent reached 23.0%.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
