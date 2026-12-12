/**
 * Harness Resource Theory -- agent-systems concept (October-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2610.02488 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/harness-resource-theory
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 224 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const harnessResourceTheory: RosettaConcept = {
  id: "agent-harness-resource-theory",
  name: "Harness Resource Theory",
  domain: 'agent-systems',
  description:
    "The cost of an agent harness can be stated as a resource theory: fix the underlying semantic model and charge explicitly for harness-level resources. The Language Model Agent Machine (LAM) (arXiv 2610.02488, 2026) is such a resource-bounded abstraction, with four classes of results. Communication: LAM execution is instancewise equivalent to red-blue pebbling under simultaneous call-transfer budgets, transferring classical I/O lower bounds to context-memory traffic. Access: memory interfaces induce asymptotic separations, including a Θ(n) gap between random and non-speculative sequential access on pointer chasing. Recomputation: bit-reversal DAGs require Θ(n^2/(C+S)+n) model calls with context capacity C and persistent-memory capacity S, quantifying when stored intermediate state avoids repeated semantic computation. Reliability: tight stage-local sampling bounds, exact imperfect-verification costs, and a Young-Daly-type checkpoint law with a closed-form optimal verification interval. Controlled and held-out experiments on GPT-6 Astra test communication and reliability predictions. Distinct from geometric horizon reliability decay, a one-parameter law for success over dependent steps: this adds a formal machine model of the harness from which bounds are derived. Implication for building agent systems: treat context capacity, persistent memory and verification interval as budgets with derivable trade-offs.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-geometric-horizon-reliability-decay",
      description: "Horizon decay gives one per-step reliability parameter governing success over dependent steps; the resource theory adds a machine model whose reliability results include a closed-form optimal verification interval.",
    },
    {
      type: "dependency",
      targetId: "agent-harness-as-substrate",
      description: "Harness-as-substrate lists what the runtime substrate is responsible for, including context selection, project memory and verification; the resource theory takes that harness as its object and charges for those mechanisms.",
    },
    {
      type: "cross-reference",
      targetId: "checkpoint-resume-long-job",
      description: "The shipped skill persists progress for long-running jobs as an engineering pattern with no interval rule; the resource theory derives a Young-Daly-type checkpoint law with a closed-form optimal verification interval.",
    },
    {
      type: "cross-reference",
      targetId: "agent-index-traversal-parametric-bypass",
      description: "Harness resource theory derives separations between memory interfaces, such as random versus non-speculative sequential access on pointer chasing; the index traversal bypass result proves indexed external memory beats sequential scanning but finds a language model abandons the traversal protocol on content it recognizes.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
