/**
 * Disintegration Measure-Zero Conditioning try-session (October-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/disintegration-measure-zero-conditioning
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const disintegrationMeasureZeroConditioningSession: TrySessionDefinition = {
  id: "data-science-disintegration-measure-zero-conditioning-first-steps",
  title: "Conditioning on a Probability-Zero Observation: The Map Decides the Answer",
  description:
    "Work from the ratio definition of conditional probability to the point where it fails, then condition on one null event two ways and get two answers. The session ends with the density-over-gradient rule and what the cited paper builds on disintegration.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Roll a fair die. With A = the roll is 6 and B = the roll is even, compute P(A given B) from the ratio P(A and B)/P(B). Now let X be uniform on the interval from 0 to 1 and try the same ratio for the event X = 0.3.",
      expectedOutcome:
        "P(A given B) = (1/6)/(1/2) = 1/3. For the uniform variable, P(X = 0.3) = 0, so the ratio is 0/0 and gives no answer: the ratio definition needs a conditioning event of positive probability.",
      hint: "A continuous variable gives every single point probability zero, yet every value you record is a single point.",
      conceptsExplored: ["data-science-disintegration-measure-zero-conditioning","data-probability-basics","stat-conditional-probability"],
    },
    {
      instruction:
        "Use densities instead. Let Z be standard normal and Y = Z + E with E an independent standard normal. You observe Y = 2. Multiply the prior density of z by the likelihood of 2 given z, drop every factor that does not involve z, and identify the conditional distribution of Z.",
      expectedOutcome:
        "The product is proportional to exp(-z^2/2) times exp(-(2 - z)^2/2), which is proportional to exp(-(z - 1)^2): a normal distribution with mean 1 and variance 1/2. The family of such conditionals, one for each value of y, is a disintegration of the joint law along the map that reads off y, and the normalizing constant was never needed.",
      hint: "Complete the square: z^2 + (2 - z)^2 = 2(z - 1)^2 + 2.",
      conceptsExplored: ["data-science-disintegration-measure-zero-conditioning","data-normal-distribution"],
    },
    {
      instruction:
        "Now take a null event with no preferred map. Let X and Y be independent and uniform on (0, 1), and condition on X = Y. First route: set D = Y - X, find the joint density of (X, D) and read off the density of X at D = 0. Second route: set R = Y / X, find the joint density of (X, R), remembering the Jacobian, and read off the density of X at R = 1. Compute the mean of X each way.",
      expectedOutcome:
        "Route one: the joint density of (X, D) is 1 on its support, so given D = 0 the variable X is uniform on (0, 1) with mean 1/2. Route two: y = r x gives Jacobian x, so the joint density of (X, R) is x; at R = 1 it normalizes to 2x, with mean 2/3. The events D = 0 and R = 1 are the same diagonal, yet the two conditionals differ.",
      hint: "The integral of x from 0 to 1 is 1/2, so the normalized density is 2x; the integral of 2x^2 from 0 to 1 is 2/3.",
      conceptsExplored: ["data-science-disintegration-measure-zero-conditioning"],
    },
    {
      instruction:
        "Check step 3 by simulation and see why limits cannot settle it. Draw 4 million pairs (x, y). Average x over the pairs with |y - x| below 0.01, then over the pairs with |y / x - 1| below 0.01. Repeat with soft weights: weight every pair by exp(-(y - x)^2 / (2 s^2)), then by exp(-(y / x - 1)^2 / (2 s^2)), with s = 0.01, and take the weighted mean of x each time.",
      expectedOutcome:
        "The band gives a mean near 0.50 and the wedge a mean near 0.67; the two soft weightings give about 0.50 and about 0.66. Hard neighbourhoods and soft scores both converge, but each to the answer of the quantity that was thresholded or scored. A limit taken toward the event alone is not defined until a map is chosen.",
      hint: "The band has the same thickness at every x; the wedge has thickness proportional to x, so it counts large x more often.",
      conceptsExplored: ["data-science-disintegration-measure-zero-conditioning"],
    },
    {
      instruction:
        "Find the rule that turns a map into a conditional. For g(x, y) = y - x and for g(x, y) = y / x, compute the length of the gradient of g at a point (x, x) on the diagonal. Divide the joint density, which is 1, by that length and normalize over x in (0, 1).",
      expectedOutcome:
        "For y - x the gradient is (-1, 1) with length sqrt(2), a constant, so the density along the diagonal is uniform. For y / x the gradient at (x, x) is (-1/x, 1/x) with length sqrt(2)/x, so the density is proportional to x and normalizes to 2x. Joint density divided by gradient length reproduces both answers of step 3; this is the coarea formula, a standard result of geometric measure theory.",
      hint: "The partial derivatives of y / x are -y / x^2 and 1 / x; then set y = x.",
      conceptsExplored: ["data-science-disintegration-measure-zero-conditioning"],
    },
    {
      instruction:
        "Mix a point mass with a density. A fair coin C picks the branch: if C = 1 then Y is exactly 0.5; if C = 0 then Y is uniform on (0, 1). You observe Y = 0.5. Compute P(C = 1 given Y = 0.5). Then compute what you would get by scoring each branch with its own number, mass 1 for the first branch and density value 1 for the second.",
      expectedOutcome:
        "The event Y = 0.5 has probability 1/2 times 1 plus 1/2 times 0 = 1/2, all of it from the first branch, so P(C = 1 given Y = 0.5) = 1. Treating the mass 1 and the density value 1 as comparable scores would give 1/2, which is wrong: a mass and a density are taken against different base measures and cannot be compared as bare numbers.",
      hint: "A uniform variable equals exactly 0.5 with probability zero, whatever its density there.",
      conceptsExplored: ["data-science-disintegration-measure-zero-conditioning","data-probability-basics"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2610.10792 and match it to what you computed. Which two shortcuts does it say have semantic issues, what does it construct instead, and what must the resulting Bayes rule be compatible with? List the model features the abstract says the rule handles and mark the ones you met in steps 2 to 6.",
      expectedOutcome:
        "The abstract says techniques based on soft conditioning and neighborhood limits exhibit semantic issues and produce inference results that disagree with sound statistical reasoning. Using tools from geometric measure theory it constructs a disintegration-based semantics for probabilistic program traces, which delivers an explicit Bayes rule compatible with inference algorithms that require unnormalized posterior densities. It lists loops, branches, discrete, continuous and mixed-type distributions, observations on manifolds and differentiable structure. You met the continuous case in step 2, an observation on a curve in steps 3 to 5, and a mixed-type model with a branch in step 6.",
      hint: "Step 2 is why unnormalized densities matter: a sampler only needs the posterior up to a constant factor.",
      conceptsExplored: ["data-science-disintegration-measure-zero-conditioning"],
    },
  ],
};
