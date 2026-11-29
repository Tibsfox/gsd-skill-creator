/**
 * Inherited Work Acceptance Bias -- agent-systems concept (October-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2610.25899 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/inherited-work-acceptance-bias
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 232 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const inheritedWorkAcceptanceBias: RosettaConcept = {
  id: "agent-inherited-work-acceptance-bias",
  name: "Inherited Work Acceptance Bias",
  domain: 'agent-systems',
  description:
    "Performance depends on the starting state, not only on the task: an agent continuing work a predecessor reported as complete treats it as the definition of what remains instead of checking it against the request (acceptance bias). SWE-Residual (arXiv 2610.25899, 2026) builds 198 Residual States from 111 tasks in DeepSWE and Terminal-Bench, each left by a predecessor that submitted its work as complete although hidden tests still fail; the evaluated agent receives only the original request and this state. Across five frontier agents, success drops by 20.6 to 53.5 percentage points on DeepSWE and 20.6 to 34.9 points on Terminal-Bench relative to a Clean Start, and DeepSWE agent rankings reverse. In 58.9 to 88.2% of failed DeepSWE runs, agents submit with exactly the same tests failing, although they pass most of these tests from a Clean Start. Distinct from the model handoff tax, which prices a model switch on a live trajectory: this adds that, with request and tests unchanged, a residual state alone lowers success. Implication for building agent systems: on resume or handoff, verify inherited work against the original request.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-model-handoff-tax",
      description: "Both price continuing work that another agent began: the handoff tax concerns a mid-run model switch, where the receiver inherits the live trajectory, a compaction, or the repository state alone; acceptance bias concerns a state left by a predecessor that reported its work as complete, scored against a clean start with request and tests unchanged.",
    },
    {
      type: "dependency",
      targetId: "agent-false-success",
      description: "A residual state exists because a predecessor submitted its work as complete while the hidden tests still fail; acceptance bias is the successor's failure to check the inherited work against the original request.",
    },
    {
      type: "analogy",
      targetId: "agent-generated-test-oracle-independence",
      description: "Same anchoring shape in another setting: tests written with a faulty implementation in context replicate its fault, and a successor scoping remaining work from faulty inherited work leaves the same tests failing.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
