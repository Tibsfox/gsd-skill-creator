/**
 * In-Flight Code Metric Feedback -- agent-systems concept (November-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2611.23817 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/in-flight-code-metric-feedback
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 251 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const inFlightCodeMetricFeedback: RosettaConcept = {
  id: "agent-in-flight-code-metric-feedback",
  name: "In-Flight Code Metric Feedback",
  domain: 'agent-systems',
  description:
    "A coding agent steered only by whether its tests pass gets no signal about accumulating complexity or gaps in test coverage, and those weaknesses persist as the agent extends its own code. Metrics-in-the-loop (arXiv 2611.23817, 2026) injects cheap, automatically computed code metrics into the agent's context at inference time: after each code-changing turn, a short message names changed functions whose cyclomatic complexity exceeds a limit (complexity feedback) or changed lines skipped by tests (coverage feedback), so the agent can refactor or strengthen tests before continuing. Across three long-horizon coding benchmarks and four strong models, complexity feedback significantly reduced erosion, a measure of complexity concentration of code, without affecting held-out correctness; the abstract gives no figures, and states no result for coverage feedback. Distinct from algorithm steering, which covers how the algorithm a code generator emits shifts with incidental cues while programs stay correct: this adds a runtime remedy, measurements scoped to the just-changed code, delivered before the agent builds on it. Implication for building agent systems: give the agent timely, actionable measurements of what its tests cannot see, before a weakness becomes a foundation.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-algorithm-steering",
      description: "Algorithm steering shows a non-functional property of generated code moving while behaviour stays correct; in-flight metric feedback supplies a measurement during the run for properties of that kind that tests do not expose.",
    },
    {
      type: "analogy",
      targetId: "agent-partial-program-compiler-feedback",
      description: "Both return tool-computed diagnostics before the work is finished: compiler feedback checks a partial program for correctness during generation, while metric feedback reports complexity and untested lines after each code-changing turn.",
    },
    {
      type: "cross-reference",
      targetId: "agent-building-to-the-test",
      description: "Building to the test names an agent optimizing for its test oracle instead of the requested artifact; metric feedback widens the signal beyond that oracle to complexity and coverage of the changed code.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
