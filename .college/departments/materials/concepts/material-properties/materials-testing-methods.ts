import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const materialsTestingMethods: RosettaConcept = {
  id: 'mfab-materials-testing-methods',
  name: 'Materials Testing Methods',
  domain: 'materials',
  description:
    'Materials testing measures the properties that design calculations assume, using standardized specimens and procedures. ' +
    'Tensile test: a specimen is gripped in a universal testing machine and pulled at a controlled rate while load and elongation are recorded; dividing by the original area and gauge length gives the engineering stress-strain curve. ' +
    'From that curve come Young\'s modulus (the slope of the elastic line), yield strength (by the 0.2% offset method), ultimate tensile strength (the peak stress), and ductility as percent elongation and reduction of area at fracture. ' +
    'Hardness tests press an indenter into the surface: Brinell measures the diameter of a hard-ball impression, Rockwell the depth of penetration under a minor and then a major load, and Vickers the diagonals of a square diamond-pyramid impression. ' +
    'Impact test: in the Charpy test a swinging pendulum breaks a notched bar, and the height the pendulum loses gives the energy absorbed; tests across a range of temperatures reveal the ductile-to-brittle transition of many steels. ' +
    'Non-destructive evaluation finds flaws without damaging the part: dye penetrant and magnetic particle inspection reveal surface cracks, ultrasonic testing detects internal flaws from reflected sound pulses, radiography images voids with X-rays or gamma rays, and eddy currents sense cracks in conductive metals. ' +
    'Destructive tests characterize a material from samples; non-destructive tests can inspect every finished part.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'mfab-mechanical-properties',
      description: 'Each test measures a property defined there: strength and stiffness by tension, hardness by indentation, toughness by impact.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-quality-control',
      description: 'Quality control applies these tests, above all the non-destructive ones, to inspect production parts against their specification.',
    },
    {
      type: 'cross-reference',
      targetId: 'phys-wave-properties',
      description: 'Ultrasonic inspection relies on sound waves reflecting at boundaries, so a crack or void returns an echo whose arrival time gives its depth.',
    },
  ],
  // Position: concrete laboratory procedures, introductory beside mechanical properties
  complexPlanePosition: {
    real: 0.8,
    imaginary: 0.25,
    magnitude: Math.sqrt(0.8 ** 2 + 0.25 ** 2),
    angle: Math.atan2(0.25, 0.8),
  },
};
