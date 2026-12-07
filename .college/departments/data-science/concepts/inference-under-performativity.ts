/**
 * Inference Under Performativity -- data-science concept (Q4-2026 arXiv picks scan, Statistical Inference wing).
 *
 * Source: arXiv:2611.00438 (2026).
 *
 * @module departments/data-science/concepts/inference-under-performativity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 80 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const inferenceUnderPerformativity: RosettaConcept = {
  id: "data-science-inference-under-performativity",
  name: "Inference Under Performativity",
  domain: 'data-science',
  description:
    "Performativity means the data distribution depends on the model that was deployed: a prediction informs a decision, the decision changes behaviour, and the next training set is drawn from the changed distribution. Repeated retraining then produces a sequence of iterates, each fitted to data generated under the one before, and a performatively stable point is a model that is optimal for the distribution it itself induces. Inference cannot treat the current sample as the only source of error, because estimation error in an earlier deployment shifts later distributions and carries forward. The cited paper (arXiv 2611.00438, 2026) builds an end-to-end framework: for repeated risk minimization and repeated gradient descent it establishes central limit theorems at fixed deployment rounds, derives covariance recursions that add current-round sampling variation to uncertainty inherited from earlier deployments, estimates them consistently with policy perturbations and score matching, and extends prediction-powered inference to this dynamic setting. Its experiments show that ignoring propagated uncertainty can lead to substantial undercoverage even after repeated retraining. Distinct from induced-distribution evaluation estimands, which define what to estimate when a model shapes the distribution it is judged on, this concept covers how these results can yield asymptotically valid confidence regions for the population iterates and the performative stable point.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy simulates the loop: a function draws n outcomes whose mean is a + b*theta for the deployed theta, and each round refits theta as their sample mean. Replaying the run many times with numpy.random.default_rng gives the true spread of each round's iterate; comparing it with the naive standard error np.std(y)/np.sqrt(n) and counting how often naive 95% intervals cover the population iterate exposes the undercoverage.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, the covariance recursion is a short loop over rounds with Eigen matrices: Sigma_next = V + J * Sigma * J.transpose(), where V is the current round's sampling covariance and J the Jacobian of the update with respect to the previous deployment. A Monte Carlo replay of the retraining loop, using std::mt19937 and std::normal_distribution, checks that the recursion matches the simulated spread of the iterates.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, the deployment loop is a pure function from an initial model and a seed to a list of iterates, with randomness supplied through the Random ability so a handler can replay any run exactly. A record holding each round's estimate and accumulated variance is threaded through the rounds by List.foldLeft, applying inherited-plus-fresh variance, and a test> watch compares the folded variance with a simulated spread.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-induced-distribution-evaluation-estimands",
      description: "Both treat a distribution that depends on the deployed model; induced-distribution estimands fix what quantity to estimate, while this concept gives confidence regions whose width accounts for error inherited across deployment rounds.",
    },
    {
      type: "dependency",
      targetId: "data-science-prediction-powered-inference",
      description: "Prediction-powered inference combines a small labeled sample with predictions on unlabeled data; the performative framework extends it to the dynamic setting of repeated deployment, combining labeled observations with predictions on additional unlabeled data to improve statistical efficiency.",
    },
    {
      type: "dependency",
      targetId: "data-confidence-intervals",
      description: "The coverage promise of a confidence interval is what fails here: an interval built from one round's standard error alone covers the population iterate less often than its nominal level.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-self-consistent-adaptive-equilibrium",
      description: "A controller trained on data its own dynamics produce faces the same loop between parameters and distribution; that concept studies stability of the loop, this one studies statistical uncertainty along it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
