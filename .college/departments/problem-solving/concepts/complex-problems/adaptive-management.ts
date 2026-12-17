import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const adaptiveManagement: RosettaConcept = {
  id: 'prob-adaptive-management',
  name: 'Adaptive Management',
  domain: 'problem-solving',
  description:
    'Adaptive management is a structured way of acting in a complex, changing situation that cannot be predicted well enough to plan once and for all. ' +
    'It treats decisions as experiments: act on the best current understanding, monitor the results, learn, and adjust. ' +
    'The approach was developed in natural resource management by C. S. Holling (1978) and Carl Walters (1986) for fisheries, forests and wildlife, where systems respond slowly and uncertainly. ' +
    'The cycle: assess the problem and state competing hypotheses about the system, design actions and indicators, implement, monitor, evaluate against expectations, and adjust — then repeat. ' +
    'Passive adaptive management applies the best-guess policy and updates it as data arrive; active adaptive management designs interventions, such as different treatments in different areas, so that the results discriminate between hypotheses. ' +
    'It needs decision triggers set in advance, monitoring that feeds back into decisions, and institutions willing to change course. ' +
    'Related ideas include Boyd\'s OODA loop (observe, orient, decide, act) and the Cynefin framework\'s advice to probe, sense and respond in complex situations. ' +
    'Common failures: monitoring that never reaches decisions, "adaptive" as an excuse for having no plan, and irreversible steps that leave nothing to adapt — hence a preference for reversible, safe-to-fail actions.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'prob-evaluation-iteration',
      description: 'Adaptive management is evaluation and iteration applied to a live system that keeps changing — each cycle tests the current strategy against monitored results.',
    },
    {
      type: 'dependency',
      targetId: 'prob-uncertainty-risk',
      description: 'It is a response to deep uncertainty: instead of resolving uncertainty before acting, it reduces it by acting, monitoring and learning.',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-conservation-strategies',
      description: 'Conservation is a main home of adaptive management: reserve and species plans are monitored and revised as populations and habitats respond.',
    },
    {
      type: 'analogy',
      targetId: 'tech-feedback-control',
      description: 'Like a feedback controller it senses the output, compares it with the goal and adjusts the input, but it also revises its model of the system.',
    },
  ],
  // Position: abstract, long-horizon management of evolving complex systems
  complexPlanePosition: {
    real: 0.3,
    imaginary: 0.9,
    magnitude: Math.sqrt(0.3 ** 2 + 0.9 ** 2),
    angle: Math.atan2(0.9, 0.3),
  },
};
