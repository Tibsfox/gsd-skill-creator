import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const prosocialBehavior: RosettaConcept = {
  id: 'psych-prosocial-behavior',
  name: 'Prosocial Behavior and Helping',
  domain: 'psychology',
  description: 'Prosocial behavior is any voluntary action meant to benefit others -- helping, sharing, comforting, donating; altruism is helping motivated by concern for another person\'s welfare even at a cost to oneself. ' +
    'Bystander non-intervention: bystander-intervention research by Latané and Darley explains how a crowd inhibits helping through diffusion of responsibility and pluralistic ignorance; Latané and Darley\'s decision model shows where help fails, since a bystander must notice the event, interpret it as an emergency, accept personal responsibility, know how to help and decide to act. ' +
    'Why people help: kin selection (Hamilton\'s rule) favors aiding relatives; reciprocal altruism (Trivers) favors helping those who can return the favor; social exchange theory weighs costs against rewards; the norms of reciprocity and social responsibility prescribe helping. ' +
    'Empathy-altruism hypothesis (Batson): empathic concern for someone in need produces a genuinely altruistic motive, whereas the negative-state relief model (Cialdini) holds that helpers mainly relieve their own sadness or negative mood. ' +
    'Situational factors: people help more when not in a hurry (Darley and Batson\'s Good Samaritan study), when in a good mood, after seeing others help, and when the person in need seems similar or deserving. ' +
    'Promoting helping: reduce ambiguity, single out one person ("you in the blue jacket, call an ambulance"), and teach the bystander effect itself -- people who learn about it are more likely to intervene later.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'psych-conformity-influence',
      description: 'Builds on the bystander effect, diffusion of responsibility and pluralistic ignorance taught with conformity, then turns to what makes people help.',
    },
    {
      type: 'dependency',
      targetId: 'psych-social-cognition',
      description: 'Empathic concern rests on perspective-taking and on judgments of whether a person in need deserves help, both social cognitive processes.',
    },
    {
      type: 'cross-reference',
      targetId: 'diglit-cyberbullying-response',
      description: 'Online harassment replays the bystander decision steps before a large audience, so choosing to be an upstander applies what promotes helping.',
    },
  ],
  // Position: social-psychology level like conformity, set higher for the competing motive theories it weighs
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.8,
    magnitude: Math.sqrt(0.5 ** 2 + 0.8 ** 2),
    angle: Math.atan2(0.8, 0.5),
  },
};
