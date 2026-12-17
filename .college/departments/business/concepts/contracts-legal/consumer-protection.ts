import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const consumerProtection: RosettaConcept = {
  id: 'bus-consumer-protection',
  name: 'Consumer Protection',
  domain: 'business',
  description: 'Consumer protection law shields buyers from fraud, unsafe products and deceptive practices, replacing the old rule of caveat emptor ("let the buyer beware") with duties on sellers. ' +
    'Its economic case is information asymmetry and unequal bargaining power: the seller knows more about the product and writes the contract, and a single buyer cannot negotiate the terms. ' +
    'Deception: in the US the Federal Trade Commission Act forbids "unfair or deceptive acts or practices"; factual claims in advertising must be truthful and backed by evidence, while obvious puffery such as "the best coffee in town" is allowed. ' +
    'Product safety: regulators set standards and order recalls, and product liability makes manufacturers answerable for manufacturing defects, design defects and failures to warn, often without proof of negligence (strict liability). ' +
    'Contract protections include the implied warranty that goods are fit for ordinary use, cooling-off periods for cancelling some sales, and rules that void unfair terms. ' +
    'Credit disclosure laws such as the US Truth in Lending Act require lenders to state the annual percentage rate so that offers can be compared. ' +
    'For a business, compliance means substantiating claims, testing products, writing clear terms and handling complaints and recalls, because violations bring fines, lawsuits and lost trust.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'bus-contract-basics',
      description: 'Consumer law modifies ordinary contract rules -- implied warranties, cooling-off rights and void unfair terms protect the party who did not write the contract',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-market-failures',
      description: 'Information asymmetry, as in Akerlof\'s market for lemons, is the economic reason disclosure and anti-fraud rules exist',
    },
    {
      type: 'cross-reference',
      targetId: 'crit-advertising-persuasion',
      description: 'The law tolerates the persuasion techniques advertising uses but draws a line at false or unsubstantiated factual claims',
    },
  ],
  // Position: concrete legal duties on sellers, building on contract law
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.45,
    magnitude: Math.sqrt(0.7 ** 2 + 0.45 ** 2),
    angle: Math.atan2(0.45, 0.7),
  },
};
