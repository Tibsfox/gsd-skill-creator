import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const adolescentDevelopment: RosettaConcept = {
  id: 'psych-adolescent-development',
  name: 'Adolescent Development',
  domain: 'psychology',
  description: 'Adolescence runs from puberty to early adulthood and brings physical, cognitive and social change. ' +
    'Puberty: hormonal changes bring a growth spurt and sexual maturation; timing varies widely, and early maturation in girls is linked to more depression and risky behavior. ' +
    'Identity versus role confusion: Erikson saw building a coherent sense of self -- values, goals, roles -- as the central task of this stage. ' +
    'Marcia\'s identity statuses cross exploration with commitment: diffusion (neither), foreclosure (commitment without exploration), moratorium (exploring, not yet committed) and achievement (commitment after exploration). ' +
    'Cognition: formal operational thought allows hypothetical and abstract reasoning; Elkind described adolescent egocentrism -- the imaginary audience and the personal fable of being unique and invulnerable. ' +
    'Peers and family: peer approval gains weight and relationships with parents are renegotiated toward autonomy; conflict often rises in early adolescence, yet most families stay close. ' +
    'Uneven brain development: in Steinberg\'s dual-systems model, reward-sensitive limbic and striatal circuits change sharply around puberty while the prefrontal cortex, which supports planning and impulse control, matures into the mid-20s. ' +
    'Risk-taking: the gap helps explain why sensation-seeking peaks in adolescence, and in simulated-driving experiments teenagers took more risks when peers watched -- one reason choices made before an online audience call for care.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'psych-developmental-stages',
      description: 'Adolescence is the fifth of Erikson\'s stages and the start of Piaget\'s formal operations -- the general stage frameworks come first.',
    },
    {
      type: 'cross-reference',
      targetId: 'psych-conformity-influence',
      description: 'Peer influence in adolescence is social influence at its strongest -- normative pressure to fit in shapes choices about risk, style and belonging.',
    },
    {
      type: 'cross-reference',
      targetId: 'psych-neurons-brain-structure',
      description: 'The dual-systems account rests on brain structure -- limbic reward circuits change early while the prefrontal cortex is still maturing into the mid-20s.',
    },
  ],
  // Position: a concrete life stage that combines biological, cognitive and social strands
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.55 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.55),
  },
};
