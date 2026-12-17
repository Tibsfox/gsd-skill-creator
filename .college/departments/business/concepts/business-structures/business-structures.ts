import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const businessStructures: RosettaConcept = {
  id: 'bus-business-structures',
  name: 'Comparing Business Structures',
  domain: 'business',
  description: 'A business structure is the legal form that decides who owns a firm, who controls it, who bears its losses and how its profits are taxed. ' +
    'The conventional forms run along a scale of liability and formality -- sole proprietorships and general partnerships with no separation between owner and business, corporations and LLCs with limited liability -- and choosing among them weighs setup cost, personal risk, tax and access to capital. ' +
    'The cooperative answers a different question: who should own the business at all. ' +
    'A cooperative is owned and democratically controlled by the people who use it -- customers, workers or supplying producers -- and each member normally has one vote whatever capital they put in. ' +
    'Surplus returns to members as patronage dividends in proportion to their trade with the cooperative, not to shares held, and capital earns at most a limited return. ' +
    'Types include consumer co-ops, agricultural marketing cooperatives, worker cooperatives such as Spain\'s Mondragon group, and credit unions. ' +
    'The Rochdale Pioneers of 1844 set out the principles behind today\'s International Co-operative Alliance principles. ' +
    'Cooperatives keep value with their members and resist takeover, but struggle to raise equity and can be slow to decide; the right form depends on whether founders most need control, protection, capital or shared ownership.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'bus-corporations-llcs',
      description: 'Corporations and LLCs supply the limited-liability end of the comparison, and most cooperatives are incorporated to give their members the same protection',
    },
    {
      type: 'dependency',
      targetId: 'bus-sole-proprietorship',
      description: 'Sole proprietorships and general partnerships are the simple, unlimited-liability baseline that every other structure is compared against',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-corporate-governance',
      description: 'A cooperative governs by one member, one vote, where a corporation\'s board answers to shareholders voting in proportion to their shares',
    },
  ],
  // Position: a concrete comparison of legal forms, slightly more involved than any single form
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.45,
    magnitude: Math.sqrt(0.7 ** 2 + 0.45 ** 2),
    angle: Math.atan2(0.45, 0.7),
  },
};
