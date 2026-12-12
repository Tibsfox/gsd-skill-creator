/**
 * Team Scaling Coverage Conversion -- agent-systems concept (September-2026 arXiv, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2609.36104, arXiv:2609.31563 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/team-scaling-coverage-conversion
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 210 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const teamScalingCoverageConversion: RosettaConcept = {
  id: "agent-team-scaling-coverage-conversion",
  name: "Team Scaling Coverage Conversion",
  domain: 'agent-systems',
  description:
    "Extra calls in a multi-agent workflow create candidate opportunity that only some architectures, on some tasks, convert. Partitioning any workflow into proposal coverage and a downstream transform splits any accuracy change exactly into an extensive coverage dividend and an intensive transformation change, the generate-transform decomposition (arXiv 2609.36104, 2026). Across eight orchestration architectures, five 7-9B models, five short-answer benchmarks and an executable-code benchmark, from three to thirty calls accuracy rises by up to 17 points on GSM8K and GSMHard but by at most four on ARC, GPQA and MMLU, for every architecture; no architecture wins across tasks. A second study of teams of up to 30 agents (arXiv 2609.31563, 2026) finds that on disjunctive tasks the probability that at least one agent is correct grows by 5-20 points, yet plurality voting over direct answers realises almost none of it. Distinct from execution-grounded selection, which picks among candidates by running them instead of voting: this adds an exact accounting of whether added calls buy coverage or conversion. Implication for building agent systems: before scaling a team, measure per task whether coverage headroom exists and whether the transform converts it.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-execution-grounded-selection",
      description: "Execution-grounded selection strengthens the transform that picks among candidates; the decomposition tells whether a task's remaining accuracy lies in that transform or in proposal coverage.",
    },
    {
      type: "cross-reference",
      targetId: "agent-correlated-failure-reliability-composition",
      description: "Both find that added members of one model are not independent gains: there co-failure over-credits redundancy, here item-level biases shared across a model's samples leave averaging with about 6% less Fermi-estimation error.",
    },
    {
      type: "cross-reference",
      targetId: "agent-test-time-scaling-inflection-point",
      description: "Both ask what added compute returns: that concept tracks best-so-far solution quality per token budget against independent sampling, this one splits the gain from added team calls into coverage and conversion.",
    },
    {
      type: "cross-reference",
      targetId: "agent-integrative-compromise-expert-dilution",
      description: "Coverage conversion finds plurality voting over direct answers on disjunctive tasks realises almost none of the rise in the chance that some agent is correct; integrative compromise shows self-organizing teams averaging expert and non-expert views even when told who the expert is.",
    },
    {
      type: "cross-reference",
      targetId: "agent-integration-bottleneck-coordination-cascades",
      description: "Coverage conversion shows plurality voting on disjunctive tasks realising almost none of the gain in the chance that some agent is correct, while the integration bottleneck study finds heavy-tailed coordination cascades and adds Deficit-Triggered Integration, which improves performance precisely where coordination fails.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
