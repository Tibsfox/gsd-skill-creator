/**
 * Causal Estimands for Unstructured Data -- data-science concept (August-2026 arXiv scan, Statistical Inference wing).
 *
 * Source: arXiv:2608.03085, arXiv:2608.00657 (2026).
 *
 * @module departments/data-science/concepts/causal-estimands-unstructured-data
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 43 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const causalEstimandsUnstructuredData: RosettaConcept = {
  id: "data-science-causal-estimands-unstructured-data",
  name: "Causal Estimands for Unstructured Data",
  domain: 'data-science',
  description:
    "An average treatment effect subtracts the mean control potential outcome from the mean treated one. That subtraction is ill-defined when the outcome is a clinical note or an image, and when the treatment is itself a text almost no exact value recurs, so no comparable group exists. The remedy defines the causal query through a feature-scoring function that maps each object to a scalar: assuming an assignment mechanism that identifies potential-outcome distributions, as in a randomized study, one estimates the score with the largest causal contrast, which is a well-defined effect on that feature. For unstructured outcomes the maximally contrasting feature exposes the sharpest contrast between treated and control potential outcomes; empirical studies on text and images show the algorithm recovers salient aspects of an outcome changed by a treatment (arXiv 2608.03085, 2026). For unstructured treatments the maximally influential feature is a binary feature, constrained so both of its values stay well populated and chosen to maximize the causal effect it induces (arXiv 2608.00657, 2026). Distinct from the causal density ratio, which reweights an observational law into an interventional law of given variables; this concept adds how to define the estimand at all.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy and scikit-learn idiom, embed each outcome text as a vector and search for a score s(y) whose treated and control samples differ most. A short program fits LogisticRegression to predict treatment from outcome embeddings on one split of a randomized study, then reports the treated-minus-control mean of the fitted score on a held-out split; shuffling the treatment labels with rng.permutation gives the null spread of that gap.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores outcome embeddings as rows of an Eigen::MatrixXd beside a std::vector<bool> of treatment flags. A linear score s(y) = w.dot(y), with w set to the difference of the treated and control mean rows on a selection split, costs one pass over the matrix; the program then projects the held-out rows onto w and prints the gap between the two group means, so the feature is never scored on the rows that chose it.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes a feature score as a pure function Outcome -> Float and the estimand as a higher-order function that takes any such score with two lists of outcomes and returns the difference of mean scores. Definitions are content-addressed, so a reported contrast names its exact scoring function by hash, and an ability supplies the random split so that the selection step and the evaluation step stay separate and replayable.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-causal-density-ratio",
      description: "The causal density ratio relates the observational law to the interventional law of given variables; an unstructured-data estimand first decides which scalar feature of a text or image those two laws are compared on.",
    },
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "Identifying a feature contrast from observational data by covariate adjustment needs covariates that block every back-door path from treatment to outcome, and d-separation is the graphical criterion that decides whether a path is blocked.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-causal-variance-decomposition",
      description: "Both fix the estimand before estimating: variance decomposition uses a causal graph to give ordered variance components a causal meaning, while this concept uses a learned feature to give text or image outcomes a causal contrast.",
    },
    {
      type: "analogy",
      targetId: "math-riemannian-active-subspaces",
      description: "An active subspace keeps the few directions along which a function changes most on average; the maximally contrasting feature keeps the one scalar score along which treatment changes the outcome most.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-target-trial-estimand-specification",
      description: "Where causal estimands for unstructured data assume an assignment mechanism as in a randomized study and define the effect through a scalar feature score, target trial estimand specification fixes the estimand through a randomized trial's protocol, before any estimator is chosen.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-interference-exposure-mapping-estimands",
      description: "Causal estimands for unstructured data define the causal query through a feature-scoring function that maps each text or image to a scalar, whereas interference exposure mapping estimands use an exposure mapping that reduces the treatments in a unit's interference neighborhood to a summary.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
