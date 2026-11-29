/**
 * Relative Entropy Sampler Iteration Length -- data-science concept (October-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2610.34531 (2026).
 *
 * @module departments/data-science/concepts/relative-entropy-sampler-iteration-length
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 61 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const relativeEntropySamplerIterationLength: RosettaConcept = {
  id: "data-science-relative-entropy-sampler-iteration-length",
  name: "Relative Entropy Sampler Iteration Length",
  domain: 'data-science',
  description:
    "Assume a target distribution reached only by drawing from a proposal and correcting each draw with the importance weight, the ratio of target to proposal density. Estimated is the target average of a bounded function, by the running mean of the corrected draws; sought is a run length after which that mean is accurate. An independence Metropolis-Hastings sampler draws every proposal from one fixed distribution, accepting it with probability min(1, new weight over current weight). The cited paper characterizes the high-dimensional convergence of the arithmetic mean from this sampler initialized at its proposal, in worst-case expected absolute error over bounded functions: it proves necessary and sufficient conditions for convergence in relation to the importance weight, and describes a logarithmic cutoff profile of the sharp decay to convergence in which the relative entropy between the target and proposal determines the required iteration length (arXiv 2610.34531, 2026). It also shows a standard cutoff phenomenon is absent and proves that popular convergence diagnostics based on simulation output can validate inaccurate simulations. Distinct from piecewise deterministic Markov samplers, which cover building a sampler whose target is invariant: this concept adds how long a proposal-based sampler must run.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In NumPy the sampler is a loop over proposal draws that carries the current log weight logw = logpi(x) - logq(x) and accepts a proposal when np.log(rng.uniform()) falls below the difference of log weights. np.cumsum(f)/np.arange(1, n+1) gives the running mean, and np.average(logw, weights=np.exp(logw)) over proposal draws estimates the relative entropy of target from proposal when both densities are normalized.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the current state and its cached log weight in a struct, draws proposals with std::mt19937_64 and std::normal_distribution, and accepts when std::log of a std::uniform_real_distribution draw is below the log-weight difference, so densities never overflow. A running sum in a long double gives the arithmetic mean, and a std::vector of log weights lets one pass report the largest weight and the weighted mean log weight.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the transition is a pure function from the current state and a proposal draw to the next state, with randomness requested through an ability, so a seeded handler replays a run exactly. A left fold over a List of draws threads the current log weight and a running sum to give the mean; since definitions are content-addressed, acceptance and the relative-entropy estimate share one log-weight function, named by its hash.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-piecewise-deterministic-markov-samplers",
      description: "Piecewise deterministic Markov samplers guarantee by construction that the target is the invariant distribution; this concept asks the next question, how many iterations a sampler needs before its running mean is accurate.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-monte-carlo-test-validity",
      description: "Both ask what a finite simulation can certify: Monte Carlo test validity bounds the type-I error of a p-value built from m simulated copies, while this concept concerns the error of a sampler's running mean.",
    },
    {
      type: "analogy",
      targetId: "data-science-causal-density-ratio",
      description: "The importance weight is a density ratio between target and proposal, the same change-of-measure device as the causal density ratio, which reweights observational samples into expectations under intervention.",
    },
    {
      type: "analogy",
      targetId: "math-kemeny-constant",
      description: "Kemeny's constant condenses a Markov chain's expected hitting times into one number tied to its eigenvalues; here one number, a relative entropy, determines how many iterations a proposal-based chain requires.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
