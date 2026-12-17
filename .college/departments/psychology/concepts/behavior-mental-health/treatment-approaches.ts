import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const treatmentApproaches: RosettaConcept = {
  id: 'psych-treatment-approaches',
  name: 'Psychological Treatment Approaches',
  domain: 'psychology',
  description: 'Psychological treatments are judged by controlled evidence, and the strongest share one logic: change what keeps a problem going. ' +
    'CBT targets distorted thinking and medication the biological dimension; exposure therapy and the trials that test every treatment fill out the picture. ' +
    'Exposure therapy: repeated, prolonged contact with a feared but safe situation, image or bodily sensation, without escape or safety behaviors, until fear subsides -- a core treatment for phobias, panic disorder, PTSD (prolonged exposure) and OCD (exposure and response prevention). ' +
    'Mechanism: exposure applies extinction; inhibitory-learning accounts hold that it builds a new safety memory that competes with the fear memory rather than erasing it, which is why fear can return after time or in a new context. ' +
    'Forms: graded hierarchies, systematic desensitization (Wolpe, pairing steps with relaxation), flooding, and imaginal, interoceptive and virtual-reality exposure. ' +
    'Other evidence-based therapies: behavioral activation and interpersonal therapy for depression, dialectical behavior therapy for borderline personality disorder. ' +
    'Evidence base: randomized controlled trials against waitlist, placebo or active comparisons, pooled in meta-analyses, identify empirically supported treatments; evidence-based practice joins that research with clinical expertise and patient preferences. ' +
    'Findings: many well-delivered therapies perform similarly, the therapeutic alliance predicts outcome, gains from cognitive behavioral therapy for depression and anxiety tend to outlast stopped medication, and publication bias inflates apparent effects.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'psych-mental-health-models',
      description: 'Extends the CBT and psychopharmacology introduced in mental health models with exposure therapy and the trials used to test every treatment.',
    },
    {
      type: 'dependency',
      targetId: 'psych-learning-conditioning',
      description: 'Exposure therapy puts extinction to clinical use: a feared cue is met repeatedly without harm until the conditioned fear response weakens.',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-nutrition-research-literacy',
      description: 'Psychotherapy research uses the same hierarchy of randomized trials and meta-analyses as nutrition research, with the same difficulty of blinding participants.',
    },
  ],
  // Position: applied clinical practice, above mental health models because it adds trial evidence and mechanisms
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.75,
    magnitude: Math.sqrt(0.55 ** 2 + 0.75 ** 2),
    angle: Math.atan2(0.75, 0.55),
  },
};
