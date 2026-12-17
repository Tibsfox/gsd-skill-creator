import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const materialSelection: RosettaConcept = {
  id: 'engr-material-selection',
  name: 'Material Selection',
  domain: 'engineering',
  description: 'Material selection chooses the material whose whole property profile best meets a design\'s requirements: beyond stiffness, yield strength and toughness, it weighs density, thermal and electrical conductivity, service temperature, corrosion resistance, manufacturability and cost. ' +
    'Michael Ashby\'s systematic method has four steps: translate the design into a function, an objective (such as minimum mass), constraints and free variables; screen out every material that fails a hard constraint; rank the survivors by a material index; and document the leading candidates. ' +
    'A material index, or merit index, is the property group that sets performance once the free variable is eliminated: for a light, stiff tie it is E/ρ, for a light, stiff beam E^(1/2)/ρ, and for a light, strong tie σ_f/ρ. ' +
    'Because the index depends on how the part is loaded, a material that wins as a tie can lose as a beam. ' +
    'Ashby charts plot one property against another on logarithmic axes, so a line of constant index is straight and the materials beyond it are the better ones. ' +
    'Conductivity works the same way: aluminum carries less current than copper for the same cross-section but more per kilogram, which is why overhead power lines use aluminum conductors. ' +
    'Selection rarely yields one winner, so the shortlist goes on to a weighted trade-off.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'engr-material-properties',
      description: 'Selection weighs the modulus, yield strength and toughness defined in material properties together with density, conductivity and cost',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-material-cost',
      description: 'Ashby indices extend to cost: cost per unit of stiffness or strength ranks materials by price for the function, not per kilogram',
    },
    {
      type: 'cross-reference',
      targetId: 'engr-tradeoff-analysis',
      description: 'The shortlist left after screening and ranking is usually settled by a weighted decision matrix that balances properties against cost',
    },
  ],
  // Position: a concrete design method that combines several material properties into indices
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.48,
    magnitude: Math.sqrt(0.65 ** 2 + 0.48 ** 2),
    angle: Math.atan2(0.48, 0.65),
  },
};
