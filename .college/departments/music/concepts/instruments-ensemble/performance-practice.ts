import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const performancePractice: RosettaConcept = {
  id: 'music-performance-practice',
  name: 'Performance Practice',
  domain: 'music',
  description:
    'Performance practice is how musicians turn a score or an inherited tradition into sound. ' +
    'A score fixes pitches and rhythms but leaves much open, so performers interpret tempo (including rubato), dynamics, articulation, phrasing and ornamentation. ' +
    'Historically informed performance studies how music was played in its own time, through period instruments, tuning and pitch standards, treatises and conventions such as French notes inégales or improvised Baroque ornaments, and it revives repertoire that went unplayed for generations. ' +
    'Individual practice builds the skill: slow, deliberate work on hard passages, practice with a metronome, varied repetition and listening back to recordings. ' +
    'Preparing for a performance means building stamina for a whole programme, memorising music by ear, by hand, by its harmony and by the look of the page, and managing nerves through routine and run-throughs under concert conditions. ' +
    'Because mistakes will happen, performers rehearse recovery: keeping the pulse, rejoining at the next strong beat or section, and having planned fallbacks such as a simpler version of a passage or a cue between players, so that the performance goes on without stopping. ' +
    'In an ensemble these skills become collective, as shared tempo, breathing and cues let a group sustain long performances together.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'music-ensemble-playing',
      description: 'Performing with others applies ensemble skills, namely blend, balance, cueing and mutual listening, under the pressure of a live performance.',
    },
    {
      type: 'dependency',
      targetId: 'music-rhythm',
      description: 'A steady inner pulse is what lets a performer recover from a slip and rejoin the music at the next beat or bar.',
    },
    {
      type: 'cross-reference',
      targetId: 'music-staff-notation',
      description: 'Interpretation starts from the score, so performance practice reads the dynamic, articulation and tempo markings that staff notation writes down.',
    },
  ],
  // Position: practical skill above ensemble playing (0.3), below the 0.55 performance-practice primitives that extend it
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.45,
    magnitude: Math.sqrt(0.65 ** 2 + 0.45 ** 2),
    angle: Math.atan2(0.45, 0.65),
  },
};
