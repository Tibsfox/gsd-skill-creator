import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const systemModeling: RosettaConcept = {
  id: 'tech-system-modeling',
  name: 'System Modeling',
  domain: 'technology',
  description:
    'A model is a simplified representation of a system that keeps the features that matter for a particular question and leaves out the rest. ' +
    'Block diagrams draw subsystems as boxes and the flows of material, energy and information between them as arrows, inside a boundary that separates the system from its environment. ' +
    'Flowcharts show the steps of a process with standard symbols: ovals for start and end, rectangles for actions, diamonds for yes-or-no decisions and parallelograms for inputs and outputs, joined by arrows that give the order. ' +
    'Causal loop and stock-and-flow diagrams, from Jay Forrester\'s system dynamics, show how quantities accumulate and feed back on each other over time. ' +
    'Physical models such as scale models and prototypes, mathematical models written as equations, and computer simulations let designers predict behaviour and try "what if" changes cheaply before building the real thing. ' +
    'Models also communicate: a shared diagram lets a team agree on what the system is and where its boundary lies. ' +
    'Every model is an approximation, as George Box\'s remark that "all models are wrong, but some are useful" warns, so predictions must be checked against measurements of the real system.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'tech-inputs-processes-outputs',
      description: 'The input-process-output model is the simplest system model; block diagrams and flowcharts expand it into connected processes.',
    },
    {
      type: 'cross-reference',
      targetId: 'tech-process-flow',
      description: 'A flowchart of sequential and parallel steps is the model used to find where a process slows down.',
    },
    {
      type: 'cross-reference',
      targetId: 'prob-systems-thinking',
      description: 'Causal loop diagrams are the drawing tool of systems thinking, making reinforcing and balancing feedback loops visible.',
    },
  ],
  // Position: early tool for picturing systems, just past the IPO model
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.3,
    magnitude: Math.sqrt(0.7 ** 2 + 0.3 ** 2),
    angle: Math.atan2(0.3, 0.7),
  },
};
