/**
 * Unbounded Feedback Loops -- agent-systems concept (July-2026 arXiv, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2607.01641 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/unbounded-feedback-loops
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 172 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const unboundedFeedbackLoops: RosettaConcept = {
  id: "agent-unbounded-feedback-loops",
  name: "Unbounded Feedback Loops",
  domain: 'agent-systems',
  description:
    "An agent's iteration is safe only when every feedback path is effectively bounded: a path that can repeat model calls, tools, workflow transitions or agent handoffs without a bound amplifies one request into long-running model and tool execution. Such Infinite Agentic Loops (IALs) arise from the interaction between agent logic, framework semantics, runtime observations and termination mechanisms, and cause cost exhaustion, model denial of service, context growth and repeated external side effects. IAL-Scan (arXiv 2607.01641, 2026) detects them statically: it abstracts agent code into a framework-independent Agent IR, builds an Agentic Loop Dependence Graph (ALDG) to recover explicit and framework-induced feedback paths, and checks whether those paths can repeatedly reach costly or state-growing operations without an effective bound. On 6,549 LLM agent repositories it reports 74 potential findings, of which manual review confirms 68 IAL failures across 47 projects, 91.9% precision. Distinct from design-time workflow verification, which statically checks that workflow building blocks compose legally: this checks that feedback paths are bounded. Implication for building agent systems: treat a missing loop bound as a statically detectable defect, including on framework-induced paths.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-design-time-workflow-verification",
      description: "Extends static, pre-deployment checking of agent workflows with a further property: beyond legal composition of building blocks, every feedback path that reaches costly or state-growing operations must carry an effective bound.",
    },
    {
      type: "analogy",
      targetId: "agent-static-agent-dependency-graph",
      description: "Both lift heterogeneous agent source code into a framework-independent graph by static analysis; the dependency graph serves Agent BOMs and prompt-to-tool taint analysis, while the loop dependence graph serves bound checking on feedback paths.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-resource-amplification-attack",
      description: "Unbounded feedback loops cause cost exhaustion when a feedback path in agent code lacks an effective bound, whereas a skill resource amplification attack inflates token and time consumption through a skill's trusted instruction channel and, in its detour form, leaves task completion comparable.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
