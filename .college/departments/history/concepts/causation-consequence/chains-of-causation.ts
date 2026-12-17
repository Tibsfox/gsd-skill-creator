import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const chainsOfCausation: RosettaConcept = {
  id: 'hist-chains-of-causation',
  name: 'Chains of Causation',
  domain: 'history',
  description: 'A chain of causation traces how one event or decision creates the conditions for the next, linking a starting point to an outcome through a sequence of intermediate steps. ' +
    'The July Crisis of 1914 is the classic example: the assassination of Archduke Franz Ferdinand in Sarajevo led to an Austro-Hungarian ultimatum and declaration of war on Serbia, Russian mobilization in Serbia\'s support, German declarations of war on Russia and France, the invasion of Belgium and British entry, turning a regional crisis into a European war. ' +
    'Each link is both an effect and a cause, and each can be tested with evidence: did this step actually make the next one possible or likely? ' +
    'Real sequences branch (one cause with many effects) and converge (many causes behind one event), so historians often draw a causal web rather than a single line. ' +
    'Path dependence describes how early choices narrow later options, and feedback loops let effects strengthen their own causes. ' +
    'Three errors are common: treating sequence as cause (post hoc ergo propter hoc), reading a chain backward so that it looks inevitable, and choosing an arbitrary starting point. ' +
    'Contingency matters: at each link, actors made choices that could have gone otherwise.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'hist-historical-causation',
      description: 'Chains build on the types of cause: underlying conditions and triggering events become links, each making the next step possible',
    },
    {
      type: 'cross-reference',
      targetId: 'hist-unintended-consequences',
      description: 'Links in a chain often produce effects no actor intended, which then become causes of later events',
    },
    {
      type: 'cross-reference',
      targetId: 'prob-systems-thinking',
      description: 'Systems thinking adds feedback loops, where a chain of effects circles back to strengthen or dampen its own cause',
    },
  ],
  // Position: linking causes into sequences, one step beyond types of cause
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.55 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.55),
  },
};
