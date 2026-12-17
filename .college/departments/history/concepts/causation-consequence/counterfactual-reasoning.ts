import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const counterfactualReasoning: RosettaConcept = {
  id: 'hist-counterfactual-reasoning',
  name: 'Counterfactual Reasoning',
  domain: 'history',
  description: 'Counterfactual reasoning asks what would have happened if one element of the past had been different. ' +
    'Every causal claim carries one implicitly: to say that X caused Y is to say that without X, Y would not have happened, or not in the same way. ' +
    'Historians use counterfactuals to test whether a cause was necessary, to weigh one cause against another and to recover contingency, the sense that outcomes were open. ' +
    'Max Weber argued that judging causal significance requires imagining such alternatives. ' +
    'Good counterfactuals follow rules: change as little as possible (the minimal-rewrite rule of Philip Tetlock and Aaron Belkin), choose alternatives that contemporaries considered or that the evidence shows were possible, and keep the time horizon short, because uncertainty compounds with every further step. ' +
    'Example: if Franz Ferdinand\'s driver had not taken a wrong turn in Sarajevo, would war have come in 1914? Many historians argue the rival alliances and war plans made a major war likely anyway, which marks the assassination as a trigger rather than an underlying cause. ' +
    'Critics such as E. H. Carr dismissed the exercise as a parlour game, and analytical counterfactuals differ from alternate-history fiction. ' +
    'Used carefully, they counter hindsight bias and the illusion that what happened was inevitable.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'hist-historical-causation',
      description: 'A counterfactual tests a claimed cause: if the outcome would have happened without it, the cause was not necessary',
    },
    {
      type: 'cross-reference',
      targetId: 'log-causal-reasoning',
      description: 'Logic states the same test -- "If A had not occurred, would B have occurred?" -- as the counterfactual basis of causal inference',
    },
    {
      type: 'cross-reference',
      targetId: 'philo-thought-experiments',
      description: 'A historical counterfactual is a thought experiment that changes one variable, bounded by evidence of what was possible at the time',
    },
    {
      type: 'cross-reference',
      targetId: 'hist-turning-points',
      description: 'Calling an event a turning point implies a counterfactual: without it, events would have run on a different course',
    },
  ],
  // Position: imagined alternatives used to test causes, abstract and advanced
  complexPlanePosition: {
    real: 0.45,
    imaginary: 0.75,
    magnitude: Math.sqrt(0.45 ** 2 + 0.75 ** 2),
    angle: Math.atan2(0.75, 0.45),
  },
};
