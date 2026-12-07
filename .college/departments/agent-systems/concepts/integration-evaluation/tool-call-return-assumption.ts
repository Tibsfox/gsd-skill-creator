/**
 * Tool Call Return Assumption -- agent-systems concept (November-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2611.01930 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/tool-call-return-assumption
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 253 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const toolCallReturnAssumption: RosettaConcept = {
  id: "agent-tool-call-return-assumption",
  name: "Tool Call Return Assumption",
  domain: 'agent-systems',
  description:
    "A returned tool call is not evidence that its action happened: command-line agents rely on a return assumption, that each call returns within a bounded time with its requested action finished. Many commands ask a question before they act; a harness that closes the program's input lets it return status 0 without acting, and one that keeps it open with nobody typing makes it wait until a time limit. RECEIPT (arXiv 2611.01930, 2026) keeps the input open, reads what each process waits for from system calls, and returns this state to an unmodified agent. On Litmus, a catalog of 158 checked command-line invocations, closed input causes 11.5% of tested invocations to return status 0 without performing the requested action, and 7 of 8 harnesses close input when no terminal is attached. Across 5 LLMs, RECEIPT reduces false claims of success by 73.5%. Distinct from unsignalled tool-failure fabrication, which covers how an agent reports after a nominally successful but unusable payload: this adds the upstream harness cause and a repair. Implication for building agent systems: report what each tool call did, not only how it ended.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-unsignalled-tool-failure-fabrication",
      description: "That concept covers the agent's report after a result that is nominally successful but unusable; the return assumption supplies a harness-side source of such results, a status 0 exit with the requested action not performed.",
    },
    {
      type: "cross-reference",
      targetId: "agent-false-success",
      description: "False success is an agent asserting completion while the environment shows otherwise; a question-guarded command that exits 0 without acting produces exactly that, and returning the process's wait state reduced false success claims by 73.5%.",
    },
    {
      type: "cross-reference",
      targetId: "tool-result-status-declaration",
      description: "The shipped skill has the agent check what a success code does not before building on a result; the return assumption shows a side-effecting command can exit 0 with nothing done.",
    },
    {
      type: "cross-reference",
      targetId: "agent-model-scaffold-variance-partition",
      description: "The variance partition apportions agent ability between model and scaffold; here one scaffold property, the input connection, moves an LLM from 7th to 3rd place among 8.",
    },
    {
      type: "cross-reference",
      targetId: "agent-operational-ambiguity-guarantee-placement",
      description: "Tool call return assumption traces a status 0 exit without the action to a harness closing the command's input, while operational ambiguity guarantee placement asks, for histories the agent cannot tell apart, whether the guarantee belongs in model policy, the runtime or tool contract.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
