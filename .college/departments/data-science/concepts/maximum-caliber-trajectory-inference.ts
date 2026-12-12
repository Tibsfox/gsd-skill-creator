/**
 * Maximum Caliber Trajectory Inference -- data-science concept (arXiv 18-month scan 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2506.17495 (2025).
 *
 * @module departments/data-science/concepts/maximum-caliber-trajectory-inference
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 93 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const maximumCaliberTrajectoryInference: RosettaConcept = {
  id: "data-science-maximum-caliber-trajectory-inference",
  name: "Maximum Caliber Trajectory Inference",
  domain: 'data-science',
  description:
    "Maximum Caliber is maximum entropy applied to trajectories. Assume a stochastic system observed over time and a few path-level averages taken as known, such as the mean number of transitions of each kind. Among all probability distributions over whole paths that reproduce those averages, choose the one with the largest path entropy; it is an exponential family in the constrained path quantities, and its Lagrange multipliers are the dynamical parameters to be estimated. The fitted distribution reproduces the constrained averages exactly and assumes nothing beyond them. Because a path and its time reverse receive separate probabilities, their log-ratio measures irreversibility as entropy production. Zachary Jackson, Mathew A. Leibold, Robert D. Holt and BingKan Xue (arXiv 2506.17495, 2025) apply the framework to species occupancy in a metacommunity: the parameters can be estimated through a simple logistic regression to reveal migration rates between patches, interactions between species, and local environmental suitabilities, and over a range of system sizes and time periods they can be estimated without bias. Distinct from Hamiltonian large deviations and the quasipotential, which gives exponential decay rates for atypical outcomes of a diffusion, this adds the inverse step of inferring dynamical parameters from observed paths.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, count transitions in an observed state sequence, then fit an unpenalized sklearn.linear_model.LogisticRegression (penalty=None) of each site's next state on the current configuration; its coefficients are the Lagrange multipliers of the path-entropy problem. Entropy production per step sums pi[i]*P[i,j]*np.log(P[i,j]/P[j,i]) over pairs with both probabilities positive, and is zero for a reversible chain.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the observed trajectory is a std::vector of int and a single pass fills an Eigen::MatrixXd of transition counts; dividing each row by its sum gives the fitted transition matrix. Logistic coefficients come from a few Newton steps on the log-likelihood using Eigen's LDLT solver. Entropy production is a double loop over state pairs that skips pairs where either direction has zero probability.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a trajectory is a List of states and a path statistic is a pure function from that List to a Float, so constraints are ordinary values passed to the fitting function. The path log-probability is a fold over consecutive pairs, and entropy production is the same fold applied to the List and to its reverse, then subtracted. Being pure, the fit gives the same parameters for the same trajectory every time.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-hamiltonian-large-deviations-quasipotential",
      description: "The large deviation principle gives a rate function for atypical outcomes of a diffusion; Maximum Caliber runs the other way, choosing a distribution over paths from constraints so that parameters are estimated from observed trajectories.",
    },
    {
      type: "analogy",
      targetId: "data-science-density-evolution",
      description: "Density evolution reads a dataset as a scale-indexed path of densities; Maximum Caliber puts one probability distribution on the space of time-indexed paths and estimates its parameters from data.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-forced-response-emulator-validation",
      description: "Maximum Caliber fits a dynamical model from spatio-temporal data; forced-response validation then asks whether such a fitted model reproduces the system's response to external perturbations and not only its observed statistics.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-thermodynamic-lag-error-bound",
      description: "The thermodynamic lag bound limits a tracking system's lag error through its entropy production rate; Maximum Caliber estimates entropy production from the forward and reversed path probabilities of a fitted model.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
