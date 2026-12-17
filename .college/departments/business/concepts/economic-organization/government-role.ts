import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const governmentRole: RosettaConcept = {
  id: 'bus-government-role',
  name: 'The Role of Government in Markets',
  domain: 'business',
  description: 'Governments shape markets in two ways: they set the rules that make markets possible, and they intervene where markets fail. ' +
    'The rules come first: defining and enforcing property rights and contracts, issuing a stable currency and running courts that settle disputes. ' +
    'Intervention is justified economically by market failure. ' +
    'For a negative externality such as pollution, a Pigouvian tax (named for Arthur Pigou) set equal to the external cost makes producers pay the full social cost, and cap-and-trade reaches the same goal by capping total emissions and letting firms trade permits. ' +
    'For positive externalities such as research, vaccination and education, subsidies raise output toward the socially efficient level. ' +
    'Public goods such as national defense and basic research are paid for through taxes, because free riders would leave them underprovided. ' +
    'Information asymmetry is met with disclosure rules and licensing, and market power with antitrust law or price regulation of natural monopolies such as water and power utilities. ' +
    'Taxes also raise revenue and redistribute income, but most create a deadweight loss, and who bears a tax depends on the elasticities of supply and demand, not on who legally pays it. ' +
    'Government failure is the counterweight: regulatory capture, rent-seeking and poor information mean an intervention is worth making only when its benefits exceed its costs.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'econ-market-failures',
      description: 'Externalities, public goods, information asymmetry and market power are the failures that taxes, subsidies and regulation are designed to correct',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-regulation-compliance',
      description: 'Regulation reaches firms as compliance duties; this concept explains why the rules exist and when a tax or subsidy would work better',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-property-rights',
      description: 'Enforcing property rights is the most basic service government provides to markets -- exchange and investment depend on it',
    },
  ],
  // Position: policy reasoning on top of market-failure analysis, mid-level
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.5 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.5),
  },
};
