/**
 * Piecewise Deterministic Markov Samplers -- data-science concept (August-2026 arXiv scan, Statistical Inference wing).
 *
 * Source: arXiv:2608.27770 (2026).
 *
 * @module departments/data-science/concepts/piecewise-deterministic-markov-samplers
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 44 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const piecewiseDeterministicMarkovSamplers: RosettaConcept = {
  id: "data-science-piecewise-deterministic-markov-samplers",
  name: "Piecewise Deterministic Markov Samplers",
  domain: 'data-science',
  description:
    "A piecewise deterministic Markov process sampler explores a target density by moving a point with a velocity along a deterministic path and changing the velocity only at random event times, whose rate is set by the gradient of the negative log density. Assumed is a differentiable log density; estimated is any posterior expectation, as a time average along the continuous path; guaranteed is that the target is the invariant distribution, with no Metropolis accept-reject step and no reversibility. In sticky variants a coordinate that reaches zero may remain there for a random duration before re-entering while the other parameters keep moving, so the path visits the exact zeros that spike-and-slab variable selection requires. The cited paper extends sticky samplers beyond independent spike-and-slab priors to dependent model priors and dependent slab distributions, investigates unbiased stochastic gradients that retain the same target distribution, and compares ZigZag, Bouncy Particle and Boomerang dynamics with reversible-jump MCMC in simulation studies (arXiv 2608.27770, 2026). Distinct from the Wasserstein gradient-flow concept, which treats Langevin diffusion as a gradient flow on probability measures; this concept adds non-reversible continuous-time samplers that can rest at exact zeros.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy idiom a one-dimensional Zig-Zag sampler is an event loop over position x and velocity v in {-1, +1}: draw e = rng.exponential(), solve the integrated flip rate for the next event time, advance x by v times that time, flip v. A short program keeps the event skeleton in arrays and gets posterior means by exact integration over the straight segments; the sticky version adds an exponential pause whenever a coordinate reaches zero.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the sampler state in a struct holding std::vector<double> position and velocity plus a std::vector<bool> frozen mask, and schedules candidate events in a std::priority_queue keyed by time so the earliest flip, freeze or release is handled first. Exponential clocks come from std::exponential_distribution on a std::mt19937_64; the program accumulates each coordinate's time away from zero and prints it as an inclusion estimate.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison models the event skeleton as an immutable list of (time, position, velocity) records and the sampler as a pure fold whose randomness is requested through an ability, so one handler replays a fixed seed and another runs live. A sum type with cases Moving and Stuck per coordinate makes the sticky state explicit, and the inclusion estimate is a total function over the skeleton, cached under the hash of its definition.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "Mean-field Langevin dynamics moves particles by a diffusion that descends an entropy-regularized functional on measures; a piecewise deterministic sampler reaches its target by deterministic motion with random velocity changes and no diffusion term.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-jeffreys-approximate-bayes-factor",
      description: "A Bayes factor compares how well two hypotheses predicted the data; a sticky sampler estimates posterior inclusion probability as the fraction of time a coordinate is nonzero, and the implied posterior odds divided by the prior odds give an inclusion Bayes factor.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-monte-carlo-test-validity",
      description: "Both replace an intractable calculation with simulation: a Monte Carlo test simulates copies of the data to calibrate a p-value, while a piecewise deterministic sampler simulates one continuous path to approximate posterior expectations.",
    },
    {
      type: "dependency",
      targetId: "math-perron-frobenius-flow-semigroup",
      description: "Between events the sampler is a deterministic flow, so its density is carried by that flow as a transfer operator describes; adding the random velocity changes gives the evolution whose stationary density is the target.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-relative-entropy-sampler-iteration-length",
      description: "Piecewise deterministic Markov samplers estimate posterior expectations as time averages along a continuous path, with no Metropolis accept-reject step; relative entropy sampler iteration length takes a fixed-proposal Metropolis-Hastings sampler and asks what run length makes its running mean accurate.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-generalized-hamiltonian-monte-carlo",
      description: "Piecewise deterministic Markov samplers keep the target as the invariant distribution with no reversibility; generalized Hamiltonian Monte Carlo samplers also lack the reversibility that standard effective sample size estimators assume, and their optional acceptance test removes the bias of the leapfrog integrator.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
