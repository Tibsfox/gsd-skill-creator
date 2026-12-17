import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const production: RosettaConcept = {
  id: 'music-production',
  name: 'Recording and Music Production',
  domain: 'music',
  description:
    'Recording and production turn a performance into a finished record. ' +
    'Microphones convert sound pressure into an electrical signal; dynamic, condenser and ribbon types differ in sensitivity and colour, and polar patterns (omnidirectional, cardioid, figure-eight) set how much room sound they pick up. ' +
    'Close-miking captures an intimate, detailed source, while distant and room microphones capture the space. ' +
    'A record can be a live single take of the whole ensemble, or it can be assembled by multitrack recording, in which parts go on separate tracks, are overdubbed one at a time and are edited together from several takes. ' +
    'Tape and digital systems store a performance for replay, and varispeed playback runs the medium faster or slower, raising or lowering pitch and tempo together. ' +
    'Mixing sets the balance of the tracks and shapes them with equalisation (frequency balance), compression (reduced dynamic range), noise gates, reverb and delay (space) and panning (stereo position); mastering prepares the final mix for release with overall EQ, limiting and loudness. ' +
    'Production choices are aesthetic choices: a dense mix that fills every frequency band, or a sparse one that lets a held tone sustain with no compressor pumping or gate cutting it off, can define the sound of a genre, and the record becomes an artifact in its own right, distinct from any live performance.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'phys-sound',
      description: 'Microphones, equalisation and varispeed all act on sound waves, so recording starts from frequency, amplitude and how sound travels through a room.',
    },
    {
      type: 'dependency',
      targetId: 'music-instrument-families',
      description: 'Microphone choice and placement follow from how each instrument family produces and radiates its sound.',
    },
    {
      type: 'cross-reference',
      targetId: 'music-acoustics',
      description: 'Room acoustics and reverberation time decide what a room adds to a recording, which is why studios are built and treated as they are.',
    },
    {
      type: 'cross-reference',
      targetId: 'music-performance-practice',
      description: 'A live single take keeps a performance as it was played, while overdubbing and editing let a record be assembled from many performances.',
    },
  ],
  // Position: applied studio craft, above instrument families (0.35) and below the 0.5 production primitives that build on it
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.45,
    magnitude: Math.sqrt(0.65 ** 2 + 0.45 ** 2),
    angle: Math.atan2(0.45, 0.65),
  },
};
