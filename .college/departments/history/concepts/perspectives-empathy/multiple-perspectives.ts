import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const multiplePerspectives: RosettaConcept = {
  id: 'hist-multiple-perspectives',
  name: 'Multiple Perspectives',
  domain: 'history',
  description:
    'Historical Perspective-Taking reconstructs how participants saw events from their own knowledge and social position; multiple perspectives sets several such viewpoints side by side and asks why the same event looked different to each. ' +
    'Nations remember differently: the War of 1812 has been recalled in the United States as a second war of independence, in Canada as a successful defence against invasion, and by many Indigenous nations as the loss of their last chance to halt American expansion. ' +
    'Names carry perspective: the 1857 rising in India has been called the Indian Mutiny, the Sepoy Rebellion and the First War of Indian Independence. ' +
    'Viewpoints also divide by social group within one society (rulers and ruled, owners and workers, men and women) and by scale, from one person\'s life to a nation or the world. ' +
    'The method: list the groups an event touched, find sources produced by or close to each, compare what each knew, wanted and feared, and explain why the accounts diverge. ' +
    'European history teaching calls this multiperspectivity; the joint Franco-German history textbook, first published in 2006, applies it to two national narratives. ' +
    'Multiple perspectives is not relativism: each account is still tested against evidence, some prove better founded than others, and a perspective is itself evidence to be explained, including the historian\'s own.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'hist-historical-perspective',
      description: 'Perspective-taking reconstructs one group\'s view of events without anachronism; this concept compares several such views and explains why they differ.',
    },
    {
      type: 'cross-reference',
      targetId: 'hist-corroboration',
      description: 'Comparing accounts from different groups extends corroboration: where sources disagree, the disagreement itself shows how each group saw the event.',
    },
    {
      type: 'cross-reference',
      targetId: 'hist-marginalized-voices',
      description: 'A set of perspectives is incomplete until groups that left few written records are included; recovering marginalized voices supplies them.',
    },
    {
      type: 'cross-reference',
      targetId: 'hist-global-history',
      description: 'Global history widens the set of viewpoints beyond one nation, showing an event as it appeared from several connected regions.',
    },
  ],
  // Position: abstract comparison of competing viewpoints; upper part of the wing
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.7,
    magnitude: Math.sqrt(0.5 ** 2 + 0.7 ** 2),
    angle: Math.atan2(0.7, 0.5),
  },
};
