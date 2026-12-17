import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const propertyRights: RosettaConcept = {
  id: 'bus-property-rights',
  name: 'Property Rights',
  domain: 'business',
  description: 'Property rights are legally enforceable claims to a resource, usually described as a bundle: the right to use it, to exclude others, to earn income from it and to sell or transfer it. ' +
    'Physical property divides into real property (land and buildings) and personal property (movable goods such as equipment, vehicles and inventory); intellectual property extends similar rights to creations of the mind. ' +
    'Markets depend on these rights: every sale is a transfer of rights, so a seller must own what is sold, and titles, deeds and land registries let buyers check who does. ' +
    'Secure rights give owners a reason to invest and maintain -- a farmer who cannot keep the harvest has little reason to plant -- and let assets serve as collateral for loans. ' +
    'When no one owns a resource, users tend to overuse it, Garrett Hardin\'s "tragedy of the commons" (1968), though Elinor Ostrom showed that many communities manage shared resources well through rules of their own. ' +
    'The Coase theorem (Ronald Coase) holds that when rights are clearly defined and bargaining is cheap, the parties can negotiate an efficient outcome whatever the initial assignment. ' +
    'Property rights are never absolute: zoning, easements, taxes and eminent domain, the taking of property for public use with compensation, all limit them.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'econ-scarcity-tradeoffs',
      description: 'Property rights exist because resources are scarce -- rules must settle who may use a resource and who must give way',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-intellectual-property',
      description: 'Intellectual property extends exclusion rights to ideas and works, which unlike physical goods can be copied without being used up',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-market-failures',
      description: 'Overuse of open-access commons is a market failure that clearer property rights, or community rules, can correct',
    },
  ],
  // Position: a basic legal institution that markets rest on, concrete and early
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.3,
    magnitude: Math.sqrt(0.7 ** 2 + 0.3 ** 2),
    angle: Math.atan2(0.3, 0.7),
  },
};
