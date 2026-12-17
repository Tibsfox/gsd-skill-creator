import type { RosettaConcept } from '../../../rosetta-core/types.js';

export const solidificationNucleation: RosettaConcept = {
  id: 'mfab-solidification-nucleation',
  name: 'Solidification and Nucleation',
  domain: 'materials',
  description:
    'A liquid cooled below its melting point does not freeze at once: a solid first has to nucleate. ' +
    'Classical nucleation theory explains why. A small cluster of solid lowers the free energy in proportion to its volume ' +
    'but costs interfacial energy in proportion to its surface area, so below a critical radius a cluster tends to dissolve, ' +
    'and above it the cluster grows. The driving force grows with undercooling, the distance below the melting point, ' +
    'so the critical radius shrinks as the liquid cools further. ' +
    'Homogeneous nucleation, inside a pure liquid with nothing to grow on, needs deep undercooling: small droplets of pure water ' +
    'stay liquid to about -38 °C, and clean metal droplets can undercool by roughly a fifth of their absolute melting temperature (about 0.18 Tm in kelvin in classic droplet experiments). ' +
    'Heterogeneous nucleation on a mould wall, an impurity particle or an added inoculant needs far less, because a surface the solid wets ' +
    'lowers the interface cost; that is why real castings freeze within a few degrees of the melting point, and why cloud droplets carrying ice-nucleating particles freeze well above -38 °C, though often still many degrees below 0 °C. ' +
    'Once nuclei form, crystals grow. A typical casting shows fine equiaxed grains chilled against the mould wall, ' +
    'columnar grains growing inward along the heat flow, and equiaxed grains in the centre. ' +
    'More nuclei mean finer grains: faster cooling and grain refiners (such as titanium-boron additions to aluminium) both raise the nucleation rate, ' +
    'and finer grains generally raise strength and toughness. ' +
    'Pure metals, alloys of exactly eutectic composition and congruently melting compounds freeze at a single temperature; most other alloys freeze over a range, leaving a mushy zone of solid and liquid.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'chem-states-of-matter',
      description: 'Freezing is a change of state; nucleation explains why that change needs a seed and some undercooling to start.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-microstructure',
      description: 'Solidification explains where the grains that microstructure describes come from: how many nuclei form and how they grow.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-casting-molding',
      description: 'Casting quality depends on solidification: mould chill, cooling rate and inoculants decide the grain size of the part.',
    },
    {
      type: 'cross-reference',
      targetId: 'materials-ice-nucleation-modes',
      description: 'Ice nucleation in clouds is the same physics: homogeneous freezing needs deep supercooling, and particles let ice form far sooner.',
    },
  ],
  // Position: between microstructure (0.5, 0.7) and casting (0.75, 0.35); a foundational process topic of moderate complexity.
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.6 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.6),
  },
};
