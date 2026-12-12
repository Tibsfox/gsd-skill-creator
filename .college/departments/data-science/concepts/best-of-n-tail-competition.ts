/**
 * Best-of-N Tail Competition -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2610.19362 (2026).
 *
 * @module departments/data-science/concepts/best-of-n-tail-competition
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 95 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const bestOfNTailCompetition: RosettaConcept = {
  id: "data-science-best-of-n-tail-competition",
  name: "Best-of-N Tail Competition",
  domain: 'data-science',
  description:
    "Best-of-N sampling draws N candidate responses, scores each with a reward model and returns the highest-scoring one. With an imperfect reward model, the winner is the maximum over a mixture of correct and incorrect responses, so as N grows the outcome depends on which class owns the upper tail of the reward distribution, not only on how often a correct response is drawn. Yano, Ishibashi and Oyamada (arXiv 2610.19362, 2026) treat Best-of-N as a competition between the extreme reward tails of correct and incorrect responses and, using extreme value theory, characterize three asymptotic regimes, correct-tail-dominant, incorrect-tail-dominant and critical, explaining both monotonic gains and reward-hacking-induced degradation. Under Gaussian rewards, incorrect responses with sufficiently large variance can dominate selection even when their mean reward is lower, and unlike oracle selection, convergence with an incomplete selector can be polynomial rather than exponential. They propose a tail-tension criterion to estimate when additional sampling may become harmful, and experiments on synthetic data and real reward model scores are consistent with the predicted regimes. Distinct from the account that splits the gain from extra calls into coverage and conversion, this concept explains through tail dominance when a max-reward selector's conversion improves, stalls or reverses as N grows.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy draws N rewards per trial from two normal distributions, one for correct and one for incorrect responses, mixed by the chance of a correct sample; np.argmax picks the winner and the mean over trials gives Best-of-N accuracy as a function of N. Giving the incorrect class a lower mean but larger standard deviation and sweeping N on a log grid shows accuracy rising, then falling.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, std::bernoulli_distribution and std::normal_distribution driven by a std::mt19937_64 generate each candidate's class and reward, and a running maximum over the N draws keeps only the best reward and its label, so memory stays constant even for very large N. Repeating the loop for each N and counting correct winners traces the scaling curve and shows which class owns the upper tail.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a candidate can be a record of correctness and reward, and Best-of-N is a fold over a List that keeps the maximum by reward, with sampling supplied through the Random ability so each experiment is a pure function of its seed. Because definitions are content-addressed, each simulation is reproducible and cached, and tests can assert which class wins as N grows.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "data-science-extreme-value-causal-identification",
      description: "Both read a conclusion off the extreme tail: extreme-value causal identification uses which term dominates a large sum to identify an effect, while Best-of-N uses which class dominates the largest reward to predict selection.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-selective-inference-pvalue-fission",
      description: "Selective inference corrects for choosing a hypothesis after looking at the data; Best-of-N faces the same selection effect, since the response picked for its maximal proxy score tends to have that score inflated by noise.",
    },
    {
      type: "dependency",
      targetId: "data-normal-distribution",
      description: "The Gaussian-reward case rests on normal tail areas: z-score arithmetic shows that a lower-mean class with a larger standard deviation puts more mass beyond a high threshold than a higher-mean, narrower class.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-finite-evaluation-hacking-equilibrium",
      description: "Finite-evaluation hacking explains why an optimized agent under-invests in what its evaluation misses; Best-of-N tail competition is the selection-side counterpart, where high proxy scores for incorrect responses decide whether sampling more hurts.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
