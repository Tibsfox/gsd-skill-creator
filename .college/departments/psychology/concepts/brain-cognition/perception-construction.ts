import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const perceptionConstruction: RosettaConcept = {
  id: 'psych-perception-construction',
  name: 'Constructive Perception',
  domain: 'psychology',
  description: 'Perception is not a copy of the world -- the brain builds it from incomplete, ambiguous sensory signals. ' +
    'Sensation detects energy at the receptors; perception interprets those signals as objects and events. ' +
    'Bottom-up processing starts from features in the signal; top-down processing adds expectation and context -- the same ambiguous shape reads as H in "THE" and A in "CAT". ' +
    'Gestalt principles: elements are grouped by proximity, similarity, closure and continuity, and a scene is split into figure and ground. ' +
    'Constancies: size, shape, color and lightness look stable although the retinal image changes with distance, angle and lighting. ' +
    'Depth: binocular cues (retinal disparity, convergence) and monocular cues (linear perspective, relative size, interposition) rebuild a 3-D scene from flat retinal images. ' +
    'Filling in: each eye has a blind spot where the optic nerve leaves the retina, yet no gap is seen because the brain fills it from the surround. ' +
    'Illusions such as the Müller-Lyer figure show rules that are usually right applied in the wrong setting. ' +
    'Perception as inference: building on Helmholtz\'s unconscious inference, predictive-processing accounts hold that the brain predicts its input and updates on the prediction error. ' +
    'Imagery: imagining a scene activates many of the same visual areas as seeing it, so vivid description can feel close to real sensory experience.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'psych-neurons-brain-structure',
      description: 'Perception is computed by neural circuits -- receptors, sensory pathways and cortical areas carry the signals that the brain\'s inference works on.',
    },
    {
      type: 'cross-reference',
      targetId: 'psych-attention-memory',
      description: 'Attention selects which signals are processed in depth -- inattentional blindness shows that unattended input may never become a percept.',
    },
    {
      type: 'cross-reference',
      targetId: 'data-visual-design',
      description: 'Chart design applies Gestalt grouping and pre-attentive features on purpose, so the viewer perceives the intended structure first.',
    },
  ],
  // Position: grounded in sensory systems and observable illusions; a basic building block
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.3,
    magnitude: Math.sqrt(0.7 ** 2 + 0.3 ** 2),
    angle: Math.atan2(0.3, 0.7),
  },
};
