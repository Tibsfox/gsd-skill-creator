import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const tonality: RosettaConcept = {
  id: 'music-tonality',
  name: 'Tonality and Key',
  domain: 'music',
  description:
    'Tonality organises pitches and chords around a central pitch, the tonic, the point of rest and reference against which every other note and chord is heard as stable or tense. ' +
    'A key names that centre and its scale: C major uses the C major scale, and A minor the A natural minor scale, usually with a raised seventh (G sharp) as its leading tone. ' +
    'A key signature lists the sharps or flats a key needs, and the circle of fifths orders the keys so that each step clockwise adds one sharp or removes one flat, and each step anticlockwise does the reverse. ' +
    'A key is established by its scale, its tonic triad and above all the dominant-to-tonic (V-I) cadence, where the leading tone rises a semitone to the tonic. ' +
    'Relative keys share a key signature (C major and A minor); parallel keys share a tonic (C major and C minor). ' +
    'Modulation moves the centre to a new key, often through a pivot chord and a cadence in the new key, and most tonal pieces end back home. ' +
    'Modal music centres on a pitch through the pattern of its mode rather than the dominant-to-tonic pull; music with an ambiguous or withheld centre, and atonal music such as Schoenberg\'s from about 1908, shows by contrast how firmly a tonic anchors hearing.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'music-scales-intervals',
      description: 'A key is defined by its scale: the pattern of whole and half steps fixes which pitches belong to it and where the leading tone lies.',
    },
    {
      type: 'dependency',
      targetId: 'music-harmony',
      description: 'Tonality is heard through harmony, since the tonic triad and the dominant chord\'s pull toward it are what make one pitch the centre.',
    },
    {
      type: 'cross-reference',
      targetId: 'music-chord-progressions',
      description: 'Cadences and secondary dominants in chord progressions are the means by which a key is confirmed, briefly left and regained.',
    },
  ],
  // Position: builds on harmony and scales (0.5), below the 0.65-0.7 harmony primitives that assume a key
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.5 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.5),
  },
};
