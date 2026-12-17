import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const executionGroundedSelection: RosettaConcept = {
  id: 'agent-execution-grounded-selection',
  name: 'Execution-Grounded Selection',
  domain: 'agent-systems',
  description:
    'Pick among candidate outputs by RUNNING them on diverse inputs and clustering by behavioural fingerprint, rather ' +
    'than by textual aggregation, log-probability, or output-majority voting. The 2026 finding (Semantic Voting, arxiv ' +
    "`2605.08680v1`) is that ANY execution-based selector dominates output-majority voting by 19-52pp, and that " +
    'sketch-generated inputs beat random fuzz by 11.3pp. Its core thesis is that once candidates are executed on ' +
    'diverse inputs the AGGREGATION RULE barely matters — SemanticVote, weighted voting, and MBR-Exec become ' +
    'statistically indistinguishable — so selection is fundamentally a signal-quality problem (get diverse, ' +
    'discriminating inputs) rather than an aggregation-rule problem; this is also why deeper model reasoning, which ' +
    'lifts plain output-majority voting by ~12pp, does not rescue execution-based selection as candidate diversity ' +
    'falls. The pattern is the strongest single signal in the May 2026 ' +
    'agentic-code corpus: when an executor returns multiple plausible candidates, behavioural disambiguation under ' +
    'diverse inputs is what produces the right pick. Generalises beyond code to any output that can be probed under ' +
    'inputs the model did not see at generation time. Anchored at the rosetta-core level as Concept 9.',
  panels: new Map(),
  relationships: [
    {
      type: 'cross-reference',
      targetId: 'execution-grounded-selection',
      description: 'This concept is what the execution-grounded-selection skill applies: pick among candidate outputs by running them on diverse inputs and clustering by behavioural fingerprint.',
    },
    {
      type: 'cross-reference',
      targetId: 'agent-paired-trace-audit',
      description: 'Paired-trace audit is execution-grounded selection applied to skills (vs. to code outputs)',
    },
    {
      type: 'cross-reference',
      targetId: 'agent-harness-as-substrate',
      description: 'The execution substrate that makes this possible is the harness itself',
    },
    {
      type: "cross-reference",
      targetId: "agent-fragment-completion-semantics",
      description: "Execution-grounded selection runs complete candidates to choose among them; fragment completion semantics extends execution-as-evidence to incomplete code by first constructing the executable completion that a claim silently assumes.",
    },
    {
      type: 'cross-reference',
      targetId: 'agent-team-scaling-coverage-conversion',
      description: 'Execution-grounded selection treats choosing among candidates as a signal-quality problem settled by running them on diverse inputs, while team scaling coverage conversion splits any accuracy change in a multi-agent workflow exactly into a coverage dividend and a transformation change.',
    },
  ],
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.4,
    magnitude: Math.sqrt(0.25 + 0.16),
    angle: Math.atan2(0.4, 0.5),
  },
};
