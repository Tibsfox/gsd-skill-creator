import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const staffNotation: RosettaConcept = {
  id: 'music-staff-notation',
  name: 'Staff Notation',
  domain: 'music',
  description:
    'Western staff notation writes pitch on a vertical axis and time on a horizontal axis, so a melody reads from left to right while its rise and fall is drawn up and down. ' +
    'It grew out of medieval neumes, signs above a chant text that showed its melodic contour; staff lines, credited to Guido of Arezzo in the eleventh century, later fixed exact pitch. ' +
    'The modern staff has five lines and four spaces, and a clef assigns pitches to them: the treble (G) clef curls around the second line as the G above middle C, and the bass (F) clef marks the fourth line as the F below middle C. ' +
    'Ledger lines extend the staff, and the grand staff joins treble and bass staves with middle C between them. ' +
    'Rhythm is written by note shape: whole, half, quarter, eighth and sixteenth notes differ in hollow or filled heads, stems, flags and beams, with rests of matching value and a dot adding half a value. ' +
    'Accidentals (sharp, flat, natural) alter single notes; the key signature states the sharps or flats in force, the time signature states the meter, and bar lines mark the measures. ' +
    'Dynamic marks (pp to ff), articulation (staccato, accent, slur) and tempo words tell the performer how to play.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'music-rhythm',
      description: 'Note values, rests and dots on the staff are the written forms of the durations and pulse that rhythm describes.',
    },
    {
      type: 'dependency',
      targetId: 'music-meter',
      description: 'The time signature and bar lines on the staff write down the meter\'s grouping of beats into measures.',
    },
    {
      type: 'cross-reference',
      targetId: 'music-tonality',
      description: 'The key signature at the start of each staff states the sharps or flats of the key, so reading the staff means knowing which key is in force.',
    },
  ],
  // Position: foundational reading skill above meter (0.3), set below the folder's 0.25/0.7 notation primitives because they depend on it
  complexPlanePosition: {
    real: 0.45,
    imaginary: 0.4,
    magnitude: Math.sqrt(0.45 ** 2 + 0.4 ** 2),
    angle: Math.atan2(0.4, 0.45),
  },
};
