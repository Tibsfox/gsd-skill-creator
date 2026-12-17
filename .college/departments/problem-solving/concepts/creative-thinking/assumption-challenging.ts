import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const assumptionChallenging: RosettaConcept = {
  id: 'prob-assumption-challenging',
  name: 'Challenging Assumptions',
  domain: 'problem-solving',
  description:
    'Many problems look impossible because of a constraint nobody imposed: an unstated assumption that narrows the solution space. ' +
    'The nine-dot puzzle — join a 3 × 3 grid of dots with four straight lines without lifting the pen — stays unsolvable until the solver drops the assumption that lines must stay inside the square. ' +
    'Functional fixedness (Duncker\'s candle problem) is the assumption that an object can serve only its usual purpose; the box holding the tacks can become a shelf for the candle. ' +
    'Mental set (Einstellung, shown in Luchins\'s water-jar experiments) assumes the method that worked last time is the one to use now. ' +
    'The technique: list the assumptions, then sort each into hard constraints (physical laws, legal requirements), given constraints (stated requirements, negotiable with whoever set them) and assumed constraints (habits and conventions nobody stated). ' +
    'Test the assumed ones by asking "what if this were not true?", by reversing them, or by asking why the constraint exists. ' +
    'First-principles reasoning goes deeper: break a problem down to what is known to be true and rebuild from there instead of copying how things are usually done. ' +
    'Challenging is not ignoring: dropping a real constraint produces a solution that fails, so each assumption is tested, not discarded.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'prob-constraints-resources',
      description: 'Challenging assumptions starts from the constraint map — each listed constraint is checked to see whether it is real or only assumed.',
    },
    {
      type: 'cross-reference',
      targetId: 'prob-lateral-thinking',
      description: 'De Bono\'s provocation states something deliberately false to break a habitual assumption, the same move made as a creative technique.',
    },
    {
      type: 'cross-reference',
      targetId: 'philo-socratic-method',
      description: 'Socratic questioning exposes the unexamined assumptions under confident beliefs, the philosophical form of questioning a problem\'s premises.',
    },
  ],
  // Position: a metacognitive habit applied across problems; intermediate
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.5 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.5),
  },
};
