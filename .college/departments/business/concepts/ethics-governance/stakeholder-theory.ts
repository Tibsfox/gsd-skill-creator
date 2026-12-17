import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const stakeholderTheory: RosettaConcept = {
  id: 'bus-stakeholder-theory',
  name: 'Stakeholder Theory',
  domain: 'business',
  description: 'Stakeholder theory, one of the three frameworks of business ethics, holds that a firm should be run for everyone who can affect or is affected by the achievement of its objectives -- shareholders, employees, customers, suppliers, lenders and communities -- not for shareholders alone. ' +
    'R. Edward Freeman set it out in Strategic Management: A Stakeholder Approach (1984), challenging the shareholder primacy associated with Milton Friedman, who wrote in 1970 that the social responsibility of business is to increase its profits within the rules of the game. ' +
    'Donaldson and Preston separate three uses of the theory: descriptive (firms do attend to many groups), instrumental (doing so pays off over time) and normative (each group\'s interests matter in their own right). ' +
    'In practice managers map stakeholders. ' +
    'Primary stakeholders are those the firm cannot survive without; secondary ones influence it indirectly. ' +
    'A power-interest grid (after Mendelow) sorts groups from key players, managed closely, to those needing only minimal effort, and the salience model of Mitchell, Agle and Wood ranks claims by power, legitimacy and urgency. ' +
    'Critics, notably Michael Jensen, argue that a manager told to serve everyone has no single measure of success; his enlightened value maximization pursues long-run firm value while attending to every stakeholder. ' +
    'In 2019 the US Business Roundtable endorsed a stakeholder view of corporate purpose.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'bus-business-ethics',
      description: 'Business ethics introduces stakeholder theory as one framework beside shareholder and social contract theory; this concept develops it and its tools',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-corporate-governance',
      description: 'Governance decides whose interests the board serves, which is exactly where shareholder primacy and stakeholder theory disagree',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-csr-sustainability',
      description: 'CSR programs and benefit corporations put stakeholder theory into practice by committing a firm to social and environmental goals',
    },
  ],
  // Position: an abstract normative theory of the firm with practical mapping tools
  complexPlanePosition: {
    real: 0.35,
    imaginary: 0.85,
    magnitude: Math.sqrt(0.35 ** 2 + 0.85 ** 2),
    angle: Math.atan2(0.85, 0.35),
  },
};
