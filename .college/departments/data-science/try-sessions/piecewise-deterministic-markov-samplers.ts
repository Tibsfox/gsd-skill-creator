/**
 * Piecewise Deterministic Markov Samplers try-session (August-2026 arXiv scan).
 *
 * @module departments/data-science/try-sessions/piecewise-deterministic-markov-samplers
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const piecewiseDeterministicMarkovSamplersSession: TrySessionDefinition = {
  id: "data-science-piecewise-deterministic-markov-samplers-first-steps",
  title: "Piecewise Deterministic Samplers: Straight Lines, Random Turns and Pauses at Zero",
  description:
    "Simulate a one-dimensional Zig-Zag path by hand, see why the path and not its turning points is the sample, then add a pause at zero and derive the release rate that makes the path target a spike-and-slab posterior.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Target a standard normal, so the negative log density is U(x) = x^2/2 with derivative x. A Zig-Zag particle has velocity v = +1 or -1 and flips v at rate max(0, v x). Start at x = 0 with v = +1. Write the rate as a function of time, integrate it, and find the flip time for an exponential draw E = 2.",
      expectedOutcome:
        "The position is x = t, so the rate is t and the integrated rate is t^2/2. Setting t^2/2 = 2 gives t = 2: the particle travels in a straight line to x = 2 and then flips to v = -1. In general the first flip from the mode comes at sqrt(2E); no step size is tuned and no proposal is rejected.",
      hint: "An event of a Poisson process with time-varying rate occurs when its integrated rate first reaches an independent Exponential(1) draw.",
      conceptsExplored: ["data-science-piecewise-deterministic-markov-samplers"],
    },
    {
      instruction:
        "Continue from x = 2 with v = -1 and a new draw E = 0.5. Find the next flip time and position. Then compute the time average of x over the whole path so far and compare it with the plain average of the three turning points 0, 2, -1.",
      expectedOutcome:
        "Heading back toward 0 the rate max(0, -(2 - s)) is zero for 2 time units; past the mode it is s - 2, so (s - 2)^2/2 = 0.5 gives s = 3 and the flip happens at x = -1, at total time 5. The integral of x is 2 on the first segment and 1.5 on the second, so the time average is 3.5/5 = 0.7, while the turning points average 1/3. The turning points are not draws from the target; the continuous path is the sample.",
      hint: "The particle never flips while it moves toward higher density. Averages are integrals along straight segments, which are exact for polynomials.",
      conceptsExplored: ["data-science-piecewise-deterministic-markov-samplers","data-measures-of-center"],
    },
    {
      instruction:
        "Add a spike. The posterior for x now has a continuous part with unnormalized density rho(x) and a point mass m at zero. Let the particle freeze on reaching zero and release at rate kappa. Balance the flow into the point mass against the flow out to express kappa. Evaluate it for a standard normal slab with prior inclusion probability w = 0.2, where rho(0) = 0.2 x 0.3989 and m = 0.8.",
      expectedOutcome:
        "Half the continuous mass moves each way at unit speed, so arrivals at zero occur at rate rho(0)/2 from each side, rho(0) in total, and departures occur at rate m kappa. Balance gives kappa = rho(0)/m = 0.2 x 0.3989 / 0.8 = 0.0997, a mean pause of about 10.03 time units. A free excursion from zero and back lasts 2 sqrt(2E), with mean sqrt(2 pi) = 2.507, so the fraction of time at zero is 10.03 / 12.53 = 0.8 = 1 - w.",
      hint: "The mean of sqrt(2E) for a unit exponential E is sqrt(pi/2) = 1.2533, and the return leg takes the same time because no flip can occur while heading toward the mode.",
      conceptsExplored: ["data-science-piecewise-deterministic-markov-samplers","data-normal-distribution"],
    },
    {
      instruction:
        "Take two coordinates with a bivariate normal slab of unit variances and correlation 0.5, so the partial derivative of U in x2 is (x2 - 0.5 x1)/0.75. Coordinate 2 is at x2 = 1.5 with v2 = +1. Compute its flip rate when coordinate 1 is frozen at x1 = 0 and when coordinate 1 is active at x1 = 2.",
      expectedOutcome:
        "With x1 = 0 the rate is 1.5/0.75 = 2; with x1 = 2 it is (1.5 - 1)/0.75 = 0.667. While coordinate 1 sits out of the model, coordinate 2 keeps moving and its rate is that of the submodel with x1 = 0, so the remaining parameter adapts continuously instead of waiting for a separate between-model proposal to be accepted.",
      hint: "Contrast this with a sampler that adds or deletes one parameter as a discrete proposal that is then accepted or rejected.",
      conceptsExplored: ["data-science-piecewise-deterministic-markov-samplers"],
    },
    {
      instruction:
        "Subsample the gradient. Suppose U is a sum of 4 factors whose derivatives at the current point are 1, -2, 3 and 2. Compute the full flip rate max(0, v U') for v = +1 and for v = -1. Then compute the average over a uniformly chosen factor i of max(0, 4 v U_i') for each sign of v, and compare the two differences.",
      expectedOutcome:
        "The full derivative is 4, so the full rates are 4 for v = +1 and 0 for v = -1. The subsampled rates average (4 + 0 + 12 + 8)/4 = 6 for v = +1 and (0 + 8 + 0 + 0)/4 = 2 for v = -1. Both differences equal 4, and that difference is what fixes the invariant distribution: using one factor per event keeps the same target and pays for it with a higher flip rate, 6 instead of 4.",
      hint: "4 U_i' for a uniformly chosen i is an unbiased estimate of U'. The one-dimensional Zig-Zag keeps its target whenever the rate at v minus the rate at -v equals v U'.",
      conceptsExplored: ["data-science-piecewise-deterministic-markov-samplers"],
    },
    {
      instruction:
        "Connect to the cited paper. In step 3 the coordinate had its own inclusion probability. Suppose instead the prior makes inclusion of one parameter depend on which others are included. Using the balance argument, say what has to change, then read the abstract and list what the paper contributes and what it compares.",
      expectedOutcome:
        "The ratio of continuous mass at zero to point mass for one coordinate now depends on the current configuration of the others, so a single fixed release rate per coordinate no longer balances the flow. The paper (arXiv 2608.27770) extends sticky samplers beyond independent spike-and-slab priors to dependent model priors and dependent slab distributions, investigates unbiased stochastic gradients that retain the same target distribution, studies these extensions on a Gaussian random intercept cross-lagged panel model and an ordinal Markov random field, and in simulation studies compares ZigZag, Bouncy Particle and Boomerang dynamics with reversible-jump MCMC.",
      hint: "The abstract calls the mechanism potentially advantageous for strongly dependent parameters and describes the comparison; it does not state a numerical speed-up.",
      conceptsExplored: ["data-science-piecewise-deterministic-markov-samplers"],
    },
  ],
};
