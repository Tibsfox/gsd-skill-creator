import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const prejudiceStereotyping: RosettaConcept = {
  id: 'psych-prejudice-stereotyping',
  name: 'Prejudice and Stereotyping',
  domain: 'psychology',
  description: 'Prejudice and stereotyping concern judging people by the groups they belong to. ' +
    'Three components: a stereotype is a belief about a group (cognitive), prejudice is a negative attitude toward its members (affective), and discrimination is unfair treatment (behavioral). ' +
    'In-groups and out-groups: in Tajfel\'s minimal group experiments people favored members of groups assigned on trivial grounds; social identity theory (Tajfel and Turner) explains this as self-esteem drawn from group membership. ' +
    'Out-group homogeneity: members of other groups are seen as more alike than members of one\'s own. ' +
    'Realistic conflict: in Sherif\'s Robbers Cave study (1954), competition for prizes made two groups of boys hostile, and superordinate goals requiring cooperation reduced the hostility. ' +
    'Implicit bias: automatic associations measured by the Implicit Association Test can diverge from stated beliefs, though how well they predict individual behavior is debated. ' +
    'Stereotype threat (Steele and Aronson, 1995): the risk of confirming a negative stereotype about one\'s group can lower performance, as when Black students scored lower on a test described as diagnostic of ability; replications show smaller, less consistent effects. ' +
    'Reduction: Allport\'s contact hypothesis (1954) says contact reduces prejudice under equal status, common goals, cooperation and institutional support; Pettigrew and Tropp\'s 2006 meta-analysis confirmed the effect, and the jigsaw classroom applies the idea.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'psych-social-cognition',
      description: 'Stereotypes are schemas about groups and implicit associations are automatic social cognition -- prejudice builds on both.',
    },
    {
      type: 'cross-reference',
      targetId: 'psych-cognitive-biases',
      description: 'Stereotyping works like the representativeness heuristic -- judging a person by resemblance to a group prototype while neglecting individual information.',
    },
    {
      type: 'cross-reference',
      targetId: 'psych-conformity-influence',
      description: 'Prejudice is kept up and reduced through social norms -- people express less of it when their group signals that it is unacceptable.',
    },
  ],
  // Position: abstract intergroup processes with contested findings and social stakes
  complexPlanePosition: {
    real: 0.45,
    imaginary: 0.7,
    magnitude: Math.sqrt(0.45 ** 2 + 0.7 ** 2),
    angle: Math.atan2(0.7, 0.45),
  },
};
