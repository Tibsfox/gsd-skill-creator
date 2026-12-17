import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const businessEthics: RosettaConcept = {
  id: 'bus-business-ethics',
  name: 'Business Ethics',
  domain: 'business',
  description:
    'Business ethics examines what is right conduct in commercial contexts. ' +
    'Key frameworks: shareholder theory (maximize shareholder value), stakeholder theory (balance all affected parties), ' +
    'and social contract theory (businesses earn their license to operate from society). ' +
    'Ethical failures — fraud, environmental damage, labor exploitation — have both moral and reputational costs. ' +
    'Ethical organizations build long-term trust; short-term ethical shortcuts typically destroy more value than they create.',
  panels: new Map(),
  relationships: [
    {
      type: 'cross-reference',
      targetId: 'bus-corporate-governance',
      description: 'Corporate governance is the board-level machinery for acting on the ethical framework a firm adopts',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-csr-sustainability',
      description: 'Corporate social responsibility applies stakeholder theory to environmental and social impact',
    },
    {
      type: 'cross-reference',
      targetId: 'philo-applied-ethics',
      description: 'Business ethics is applied ethics in a commercial setting',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-stakeholder-theory',
      description: 'Stakeholder Theory develops a topic this concept only touches: balancing the interests of shareholders, employees, customers, and communities.',
    },
  ],
  complexPlanePosition: {
    real: 0.45,
    imaginary: 0.75,
    magnitude: Math.sqrt(0.2025 + 0.5625),
    angle: Math.atan2(0.75, 0.45),
  },
};
