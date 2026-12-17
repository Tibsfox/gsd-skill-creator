import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const processFlow: RosettaConcept = {
  id: 'tech-process-flow',
  name: 'Process Flow & Bottlenecks',
  domain: 'technology',
  description:
    'Process flow describes how work moves through a series of steps. ' +
    'In a sequential process each step must finish before the next starts, so the time for one item is the sum of the step times; in parallel steps work proceeds at the same time, and a parallel stage takes as long as its slowest branch. ' +
    'Throughput is the rate at which finished items leave a process, cycle time, in lean usage, is the interval between them, and lead time is how long one item takes from start to finish. ' +
    'The bottleneck is the step with the lowest capacity: it sets the throughput of the whole process, and work-in-progress piles up in front of it. ' +
    'Eliyahu Goldratt\'s theory of constraints follows from this: speeding up any other step adds nothing until the bottleneck improves, and once it does, another step becomes the bottleneck. ' +
    'Remedies include adding a parallel station at the bottleneck, rebalancing tasks so steps take similar times, and keeping a small buffer so the bottleneck never waits. ' +
    'Little\'s law links the measures: average work-in-progress equals throughput times average lead time. ' +
    'In a project, the longest chain of dependent tasks, the critical path, sets the shortest possible completion time. ' +
    'Batch flow moves items in groups; one-piece flow moves them singly and shortens lead time.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'tech-inputs-processes-outputs',
      description: 'Process flow opens the single process box of the IPO model into a network of steps and follows how inputs move through them.',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-operations-management',
      description: 'Operations management applies throughput and bottleneck analysis to running factories and service businesses.',
    },
    {
      type: 'cross-reference',
      targetId: 'tech-system-optimization',
      description: 'Finding the bottleneck tells optimization which step to improve first, since gains at other steps do not raise output.',
    },
  ],
  // Position: concrete flow structure, one step beyond the IPO model
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.35,
    magnitude: Math.sqrt(0.7 ** 2 + 0.35 ** 2),
    angle: Math.atan2(0.35, 0.7),
  },
};
