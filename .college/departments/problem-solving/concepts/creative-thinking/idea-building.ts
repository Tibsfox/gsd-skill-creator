import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const ideaBuilding: RosettaConcept = {
  id: 'prob-idea-building',
  name: 'Building on Ideas',
  domain: 'problem-solving',
  description:
    'Brainstorming lists "build on others\' ideas" as one of its rules; this concept is the skill behind that rule, answering a teammate\'s suggestion by developing it instead of judging it. ' +
    'Alex Osborn, who devised brainstorming, put the rule as "combination and improvement are sought": besides offering their own ideas, members suggest how others\' ideas could be made better or joined into a new one. ' +
    'Improvisational theatre gives the habit its usual name, "yes, and": accept what a partner offers and add to it, where "yes, but" agrees in words and then blocks. ' +
    'The practical moves are to restate the idea to check understanding, name what is useful in it, then extend it, combine it with another or repair its weak point ("what if...", "how might we..."). ' +
    'Building turns a flawed idea into raw material, since its useful part can survive even when the idea as a whole fails. ' +
    'Structured methods make building routine: in 6-3-5 brainwriting six people each write three ideas in five minutes and pass the sheet on, so every round extends the ideas already written. ' +
    'Building needs a group where half-formed suggestions are safe to offer, and it postpones judgment rather than abolishing it: weak ideas are still dropped at the convergent stage, after their useful parts have been taken.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'prob-brainstorming',
      description: 'Brainstorming states the rules to defer judgment and build on others\' ideas; this concept develops the skill of extending a suggestion in practice.',
    },
    {
      type: 'cross-reference',
      targetId: 'prob-group-problem-solving',
      description: 'Psychological safety, which group problem solving requires for dissent, is also what lets people offer the half-formed ideas others can build on.',
    },
    {
      type: 'cross-reference',
      targetId: 'comm-active-listening',
      description: 'Building starts with active listening: restating a suggestion accurately before extending it shows it was heard and understood.',
    },
    {
      type: 'cross-reference',
      targetId: 'prob-design-thinking',
      description: 'Design thinking\'s ideation stage relies on teams extending each other\'s ideas before choosing which ones to prototype.',
    },
  ],
  // Position: an interpersonal habit practised in team ideation; intermediate
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.6 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.6),
  },
};
