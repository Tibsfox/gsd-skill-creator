import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const counterfactualUtility: RosettaConcept = {
  id: 'agent-counterfactual-utility',
  name: 'Counterfactual Utility',
  domain: 'agent-systems',
  description:
    'The expected change in success rate from adding, refining, or retiring a skill, evaluated against a fixed probe ' +
    'bank. In its source (SkillMaster, arxiv `2605.08693v2`) counterfactual utility on related probe tasks is a direct ' +
    'LEARNING SIGNAL that trains the agent\'s skill-edit decisions — fed into DualAdv-GRPO, an advantage-separation ' +
    'scheme, alongside trajectory-informed skill review — not merely a retirement threshold; SkillMaster reports +8.8% ' +
    'success on ALFWorld and +9.3% on WebShop over prior SOTA. The college reuses the same quantity as a lifecycle ' +
    "keep/retire estimate, the derived application: instead of asking 'is this skill good?' (unanswerable), ask " +
    "'what's the expected delta if we ship/retire it?' (answerable via paired-trace audit at a fixed cost). The " +
    'pattern extends `agent-counterfactual-audit` from observation ' +
    "(what did this skill do) to decision (what should we do about it). Operationally: every skill in the library " +
    'carries a counterfactual-utility estimate that is updated when the probe bank or the skill is touched; ' +
    'retirement candidates surface automatically when utility drops below a threshold.',
  panels: new Map(),
  relationships: [
    {
      type: 'cross-reference',
      targetId: 'agent-counterfactual-audit',
      description: 'Counterfactual utility extends counterfactual audit from observation to lifecycle decision',
    },
    {
      type: 'cross-reference',
      targetId: 'agent-paired-trace-audit',
      description: 'Utility is computed from paired-trace audit deltas on the probe bank',
    },
    {
      type: "analogy",
      targetId: "log-causal-reasoning",
      description: "Counterfactual utility asks the classic but-for question — if this skill or step had been removed, would the outcome have changed? — which is exactly the counterfactual analysis at the heart of causal reasoning. The utility estimate is a causal-contribution measurement, not a correlation.",
    },
    {
      type: 'cross-reference',
      targetId: 'agent-intra-skill-shapley-valuation',
      description: 'Counterfactual utility gives each skill in the library a keep-or-retire estimate of its expected success-rate change, while intra-skill Shapley valuation assigns credit to the rules, examples, scripts and heuristics inside a skill to guide pruning and compression.',
    },
    {
      type: 'cross-reference',
      targetId: 'agent-skill-selection-credit-starvation',
      description: 'Counterfactual utility is a learning signal that trains an agent\'s skill-edit decisions, whereas skill selection credit starvation concerns a policy deciding mid-episode which skill to read, where the few skill-naming tokens carry a vanishing share of the loss.',
    },
    {
      type: 'cross-reference',
      targetId: 'agent-tool-ablation-operational-perceptual-split',
      description: 'Counterfactual utility is the expected change in success rate from adding, refining or retiring a skill, whereas the tool ablation operational-perceptual split uses a read-only substitute to separate what a tool does from what it lets the agent observe.',
    },
  ],
  complexPlanePosition: {
    real: -0.4,
    imaginary: 0.5,
    magnitude: Math.sqrt(0.16 + 0.25),
    angle: Math.atan2(0.5, -0.4),
  },
};
