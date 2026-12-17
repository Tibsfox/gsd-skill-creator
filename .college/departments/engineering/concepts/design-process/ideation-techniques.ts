import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const ideationTechniques: RosettaConcept = {
  id: 'engr-ideation-techniques',
  name: 'Ideation Techniques',
  domain: 'engineering',
  description: 'Ideation is the divergent step of the design process, where engineers generate many alternative concepts before committing to one; the design cycle names it only as brainstorming. ' +
    'Brainstorming, popularized by Alex Osborn, defers judgment, aims for quantity, welcomes unusual ideas and builds on others\', and brainwriting variants such as the 6-3-5 method collect ideas in writing so quiet members are not crowded out. ' +
    'A morphological chart, from Fritz Zwicky\'s morphological analysis, lists each function the product must perform as a row and several ways of achieving it across the row; choosing one option per row yields a complete concept, and the combinations multiply -- five functions with four options each give 1,024 concepts. ' +
    'SCAMPER prompts changes to an existing design: substitute, combine, adapt, modify, put to other uses, eliminate, reverse. ' +
    'TRIZ, developed by Genrich Altshuller from a study of patents, treats a design problem as a contradiction -- improving one parameter worsens another -- and uses a contradiction matrix to point to those of its 40 inventive principles that have resolved similar contradictions. ' +
    'Ideation then converges: a Pugh concept-selection matrix compares each concept with a datum design, scoring better, same or worse on each criterion, and the strongest concepts are combined and carried forward.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'engr-engineering-design-process',
      description: 'Ideation fills the brainstorm-solutions phase of the design cycle, between defining the problem and selecting a solution',
    },
    {
      type: 'cross-reference',
      targetId: 'prob-brainstorming',
      description: 'The brainstorming rules used in engineering ideation are the general divergent-thinking technique of separating generation from evaluation',
    },
    {
      type: 'cross-reference',
      targetId: 'tech-innovation-invention',
      description: 'TRIZ\'s 40 inventive principles and contradiction resolution come from the study of how inventions solve technical contradictions',
    },
    {
      type: 'cross-reference',
      targetId: 'engr-tradeoff-analysis',
      description: 'The Pugh matrix that closes ideation is a simple, unweighted, datum-relative form of the weighted decision matrix that tradeoff analysis uses to weigh design options against criteria',
    },
  ],
  // Position: concrete, procedural techniques for an early phase of the design cycle
  complexPlanePosition: {
    real: 0.8,
    imaginary: 0.25,
    magnitude: Math.sqrt(0.8 ** 2 + 0.25 ** 2),
    angle: Math.atan2(0.25, 0.8),
  },
};
