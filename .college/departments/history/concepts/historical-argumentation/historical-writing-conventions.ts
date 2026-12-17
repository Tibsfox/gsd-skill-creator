import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const historicalWritingConventions: RosettaConcept = {
  id: 'hist-historical-writing-conventions',
  name: 'Historical Writing Conventions',
  domain: 'history',
  description: 'Historians write within shared conventions of structure, voice and citation that let readers follow an argument and check every claim against its evidence. ' +
    'Structure: an introduction poses a question and states a thesis, often placing it among existing interpretations; body paragraphs are organized by argument rather than plain chronology, each opening with a topic sentence and tying its evidence back to the thesis; the conclusion explains why the answer matters. ' +
    'Voice: events are narrated in the past tense, while what documents say, and in many guides what historians argue, are discussed in the present ("Hobsbawm argues"). ' +
    'The tone is analytical and measured, avoids anachronism and presentist judgment, and qualifies claims to match the evidence ("suggests", "probably"). ' +
    'Citation: history usually follows the Chicago Manual of Style notes-bibliography system, or its student version Turabian, with a footnote or endnote for each quotation, statistic or borrowed idea -- full on first reference, shortened after -- and a bibliography that often separates primary from secondary sources. ' +
    'Notes let readers trace each claim to its source. ' +
    'Quotations are kept short, introduced and explained rather than left to speak for themselves, and sweeping phrases such as "throughout history" are avoided.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'hist-primary-secondary-sources',
      description: 'Citation tells readers whether a claim rests on a primary source or on another historian\'s interpretation, so that distinction comes first',
    },
    {
      type: 'cross-reference',
      targetId: 'hist-evidence-based-writing',
      description: 'Evidence-based writing decides which evidence supports the argument; these conventions govern how it is quoted, attributed and footnoted',
    },
    {
      type: 'cross-reference',
      targetId: 'hist-historiography',
      description: 'Introductions place a thesis among existing interpretations, so the conventions make historiography part of every argument',
    },
    {
      type: 'cross-reference',
      targetId: 'writ-voice-development',
      description: 'Historical prose restrains personal voice in favor of a measured analytical tone -- a case of knowing when voice fits academic writing',
    },
  ],
  // Position: disciplinary writing norms, practical but within argumentation
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.5 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.5),
  },
};
