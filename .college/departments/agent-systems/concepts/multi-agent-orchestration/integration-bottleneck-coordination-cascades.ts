/**
 * Integration Bottleneck Coordination Cascades -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2604.02674 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/integration-bottleneck-coordination-cascades
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 309 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const integrationBottleneckCoordinationCascades: RosettaConcept = {
  id: "agent-integration-bottleneck-coordination-cascades",
  name: "Integration Bottleneck Coordination Cascades",
  domain: 'agent-systems',
  description:
    "Scaling an interacting agent society can give diminishing or unstable returns because coordination expands with system size while consolidation does not, an integration bottleneck that produces large but weakly integrated reasoning processes. A large-scale empirical study (arXiv 2604.02674, 2026) reconstructs multi-agent reasoning as cascades of atomic coordination events and analyzes over 1.5 million interactions across tasks, topologies and scales. It reports three coupled laws: coordination follows heavy-tailed cascades, concentrates via preferential attachment into intellectual elites, and produces increasingly frequent extreme events as system size grows, all coupled through the one bottleneck. To test that mechanism it introduces Deficit-Triggered Integration (DTI), which selectively increases integration under imbalance; DTI improves performance precisely where coordination fails, without suppressing large-scale reasoning. Distinct from team-scaling coverage conversion, which splits the accuracy change from added calls into proposal coverage and downstream conversion, this gives an event-level structural account of why interacting societies scale poorly, remedied by integration where the imbalance appears. Implication for building agent systems: grow a team's consolidation capacity with its coordination, and trigger extra integration where expansion outruns consolidation rather than everywhere.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-team-scaling-coverage-conversion",
      description: "Coverage conversion accounts for added calls as proposals created versus converted downstream; the integration bottleneck is a structural account of the same scaling shortfall, with consolidation failing to keep pace with expanding coordination.",
    },
    {
      type: "cross-reference",
      targetId: "agent-integrative-compromise-expert-dilution",
      description: "Both explain why agent teams underperform what their members could reach: expert dilution, where a team that knows its best member still underperforms that member, and the integration bottleneck, where consolidation lags coordination as size grows.",
    },
    {
      type: "cross-reference",
      targetId: "agent-local-error-response-propagation",
      description: "Local error response tracks how each agent amplifies, attenuates or corrects errors passed along messages; the cascade view measures coordination chains at the event level and finds heavy tails and more extreme events at scale.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
