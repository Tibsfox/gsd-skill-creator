/**
 * Learner Confidence Axioms -- data-science concept (arXiv 18-month scan 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2508.11037 (2025).
 *
 * @module departments/data-science/concepts/learner-confidence-axioms
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 84 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const learnerConfidenceAxioms: RosettaConcept = {
  id: "data-science-learner-confidence-axioms",
  name: "Learner Confidence Axioms",
  domain: 'data-science',
  description:
    "A learner's confidence is the amount of trust placed in incoming information, which sets how far the belief state moves in response. Assumed is a learner whose update takes an observation together with a confidence; nothing is estimated, the object of study being the update rule itself. In textbook terms the step size of a gradient update and the gain of a Kalman filter play this role: they say how much to move, not how probable the observation was. Oliver Ethan Richardson (arXiv 2508.11037, 2025) formally axiomatizes what it means to learn with confidence, gives two canonical ways of measuring confidence on a continuum, proves that confidence can always be represented in this way, and under additional assumptions represents it by vector fields and loss functions. It names learning rates and number of training epochs, Shafer's weight of evidence, and Kalman gain as instances and characterizes Bayes Rule as the special case of an optimizing learner whose loss representation is a linear expectation. Distinct from robust generalised Bayes, which keeps the Bayesian recipe and swaps the log-likelihood for a divergence-based loss, this concept treats trust in an observation as its own quantity, separate from probability or likelihood.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Write update(belief, obs, c) returning belief + c * (obs - belief) on numpy arrays, with c in [0, 1]. A short script shows three textbook instances as choices of c: c = 1/n reproduces the running mean, c = P / (P + R) is the scalar Kalman gain, and c = lr is one gradient step on half the squared error, as in a torch.optim.SGD step. Printing the belief after each call makes the distinction from a probability visible.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "Model the belief as struct Gaussian {double mean, var;} and the update as a function taking the belief, an observation and a confidence c by value and returning a new Gaussian. std::accumulate over a std::vector of (observation, confidence) pairs folds a whole stream. An assert checks that c = 0 returns the belief unchanged, and that gain var / (var + noise) matches the conjugate Gaussian posterior.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the update is a pure function learn : Float -> Float -> Float -> Float taking confidence, belief and observation, and a stream of evidence is a list of (observation, confidence) pairs consumed by List.foldLeft. Because confidence is an explicit argument and not hidden in a probability type, test> watch expressions can pin the laws worked by hand: zero confidence is the identity and two half steps equal one 0.75 step.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-robust-bayes-contamination-inference",
      description: "Robust generalised Bayes changes how strongly observations move a posterior by replacing the log-likelihood with a divergence-based loss inside one recipe; learner confidence makes the strength of an update an explicit, axiomatized input to any learner.",
    },
    {
      type: "dependency",
      targetId: "data-probability-basics",
      description: "Probability quantifies uncertainty about events; learner confidence is defined against it, as the trust given to an incoming observation, and the cited paper places Bayes Rule as one special case of confidence-based learning.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-birnbaum-likelihood-principle",
      description: "The likelihood principle says the likelihood function carries everything an observation says about the parameter given a model; learner confidence adds a separate question the likelihood does not answer, how much the observation is trusted.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-trust-weighted-bregman-consensus",
      description: "In trust-weighted consensus agents move their estimates toward each other by amounts set by unequal trust; a learner's confidence is the same shape for a single learner, trust in an incoming observation setting the size of the move.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
