/**
 * Cause-Preserving Failure Replication -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Integration & Evaluation wing).
 *
 * Source: arXiv:2611.26897 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/cause-preserving-failure-replication
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 303 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const causePreservingFailureReplication: RosettaConcept = {
  id: "agent-cause-preserving-failure-replication",
  name: "Cause-Preserving Failure Replication",
  domain: 'agent-systems',
  description:
    "A proposed explanation of an agent failure is a hypothesis to test by replication, because the same unsuccessful outcome can arise from task difficulty or from an error the agent repeats across tasks. ProbeAgent (arXiv 2611.26897, 2026) builds validated executable tests from benchmark tasks; for each failed trajectory it explains the error, constructs new tasks that preserve the suspected cause while changing the surrounding context, and reruns the agent to test whether the same error recurs, then groups failures with similar causes into described failure modes. Across 22 agent configurations and tasks from 10 benchmarks it collected 1,244 failures and produced 536 failure-mode descriptions that separate specific errors within incomplete work, such as planning without acting and stopping before delivering a file; annotators accepted 90.0% of assigned descriptions and correctly rejected 83.3% of similar alternatives. Distinct from intervention error attribution, which patches a suspected step inside one trace to see whether the outcome flips, this tests whether a cause recurs across varied contexts. Implication for building agent systems: rerun the agent on cause-preserving variants before turning a diagnosed failure into a fix or a rule.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-intervention-error-attribution",
      description: "Intervention attribution tests a suspected step's blame inside one trace by patching it and checking for an outcome flip; cause-preserving replication tests recurrence instead, rebuilding tasks that keep the cause while the context varies.",
    },
    {
      type: "analogy",
      targetId: "agent-canary-tool-probes",
      description: "Canary probes plant tools engineered to expose one tool-selection weakness; cause-preserving replication engineers whole tasks around one suspected failure cause, so in both the diagnosis becomes a test the agent can pass or fail.",
    },
    {
      type: "cross-reference",
      targetId: "lesson-admission-gate",
      description: "The shipped lesson admission gate demands an independent check before a lesson drawn from a failure is saved; rerunning cause-preserving variants supplies such a check by showing whether the diagnosed error actually recurs.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
