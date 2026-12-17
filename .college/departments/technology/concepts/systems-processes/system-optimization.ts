import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const systemOptimization: RosettaConcept = {
  id: 'tech-system-optimization',
  name: 'System Optimization',
  domain: 'technology',
  description:
    'System optimization improves a measure of performance, such as output, efficiency, cost, quality or energy use, by adjusting a system within its constraints. ' +
    'It starts by stating the objective and the constraints and measuring a baseline, since an improvement must be shown against something. ' +
    'There are three places to act: inputs (better materials, cleaner data, the right quantity and mix of energy and raw material), processes (reordering steps, removing waste, changing speeds and settings, relieving the bottleneck), and feedback (adding sensors, tuning setpoints and controller gains so the system corrects itself faster and with less overshoot). ' +
    'Efficiency, useful output divided by input, is a common objective, but objectives conflict: a faster process may cost more or make more defects, so the result is a balanced trade-off rather than a perfect system. ' +
    'Changing one variable at a time is simple but misses interactions between variables; designed experiments vary several at once. ' +
    'Improving one part can make the whole worse (sub-optimization), and a search can settle on a local optimum while a better setting exists elsewhere. ' +
    'Optimization is a loop, the plan-do-check-act cycle popularized by W. Edwards Deming, repeated as conditions change.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'tech-feedback-control',
      description: 'Tuning a feedback loop through its setpoints and controller gains is one of the three levers optimization adjusts.',
    },
    {
      type: 'cross-reference',
      targetId: 'tech-process-flow',
      description: 'Throughput gains come only from relieving the bottleneck, so flow analysis tells optimization where to act first.',
    },
    {
      type: 'cross-reference',
      targetId: 'engr-tradeoff-analysis',
      description: 'Objectives such as speed, cost and quality pull against each other, so an optimized system is a weighed trade-off.',
    },
  ],
  // Position: synthesis of inputs, processes and feedback; more advanced than feedback control
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.55 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.55),
  },
};
