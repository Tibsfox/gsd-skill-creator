import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const ethicsInProblems: RosettaConcept = {
  id: 'prob-ethics-in-problems',
  name: 'Ethics in Problem Solving',
  domain: 'problem-solving',
  description:
    'Solutions to complex problems distribute costs and benefits unevenly, so choosing one is an ethical decision as well as a technical one. ' +
    'Stakeholder analysis identifies everyone who affects or is affected by the problem, including those with no voice in the process — future generations, distant communities, non-human nature. ' +
    'A power-interest grid sorts stakeholders by influence and by how much they are affected, showing whose interests risk being overlooked. ' +
    'Trade-offs: efficiency against equity, short against long term, individual freedom against collective welfare; rarely is one option best on every count. ' +
    'Ethical lenses ask different questions: consequences (who benefits, who is harmed, how much), rights and duties (whose consent is needed, whose rights are overridden), justice (is the distribution fair?) and character (what would an honest practitioner do?). ' +
    'Procedural justice matters too: people accept hard trade-offs more readily when the process was transparent and they had a voice. ' +
    'Rawls\'s veil of ignorance offers a test: would you accept this solution if you did not know which stakeholder you would be? ' +
    'Value judgments hidden in technical choices — which risks count, how future costs are discounted — should be made explicit so they can be debated. ' +
    'Unintended consequences emerge over time, so ethical review continues through implementation rather than ending as a final check.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'prob-wicked-problems',
      description: 'Wicked problems demand political and ethical judgment, not only technical fixes — this concept supplies the tools for making that judgment explicit.',
    },
    {
      type: 'cross-reference',
      targetId: 'philo-ethics',
      description: 'The lenses used here are the major ethical frameworks — consequentialism, deontology, virtue ethics — applied to choosing among solutions.',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-business-ethics',
      description: 'Stakeholder theory in business ethics makes the same move: a decision must weigh everyone it affects, not only those who commissioned it.',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-cost-benefit-analysis',
      description: 'Cost-benefit analysis prices trade-offs in money; an ethical analysis asks who bears the costs and what the prices leave out.',
    },
  ],
  // Position: abstract value judgments layered on complex problems; advanced
  complexPlanePosition: {
    real: 0.35,
    imaginary: 0.9,
    magnitude: Math.sqrt(0.35 ** 2 + 0.9 ** 2),
    angle: Math.atan2(0.9, 0.35),
  },
};
