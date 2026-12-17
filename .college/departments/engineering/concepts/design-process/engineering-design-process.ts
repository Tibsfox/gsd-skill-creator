import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const engineeringDesignProcess: RosettaConcept = {
  id: 'engr-engineering-design-process',
  name: 'Engineering Design Process',
  domain: 'engineering',
  description:
    'The engineering design process is an iterative cycle for solving technical problems. ' +
    'Phases: Define problem → Research → Brainstorm solutions → Select best solution → Build prototype → ' +
    'Test and evaluate → Improve → Communicate results. ' +
    'Unlike scientific method (which discovers truth), engineering design creates solutions to human needs. ' +
    'Constraints (budget, time, materials, regulations) define the design space; optimization finds the best solution within it.',
  panels: new Map(),
  relationships: [
    {
      type: 'cross-reference',
      targetId: 'engr-requirements-specifications',
      description: 'Defining the problem produces the requirements the design is later tested against',
    },
    {
      type: 'cross-reference',
      targetId: 'engr-rapid-prototyping',
      description: 'Rapid prototyping is how the build-prototype phase is done quickly and cheaply',
    },
    {
      type: 'cross-reference',
      targetId: 'engr-testing-validation',
      description: 'Testing and validation is the test-and-evaluate phase of the cycle',
    },
    {
      type: 'cross-reference',
      targetId: 'engr-ideation-techniques',
      description: 'Ideation Techniques develops a topic this concept only touches: brainstorming, morphological charts, and TRIZ for generating design alternatives.',
    },
  ],
  complexPlanePosition: {
    real: 0.85,
    imaginary: 0.15,
    magnitude: Math.sqrt(0.7225 + 0.0225),
    angle: Math.atan2(0.15, 0.85),
  },
};
