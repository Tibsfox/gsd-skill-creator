/**
 * Climate Learnability Distribution Forecasts try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/climate-learnability-distribution-forecasts
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const climateLearnabilityDistributionForecastsSession: TrySessionDefinition = {
  id: "adaptive-systems-climate-learnability-distribution-forecasts-first-steps",
  title: "Climate Learnability: Lose the Orbit, Keep the Statistics",
  description:
    "Using the doubling map and a slightly wrong learned copy of it, you watch point forecasts fail within twenty steps while distribution forecasts stay accurate, then name the hypotheses that turn this into the learnability theorem of arXiv 2512.15530.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the doubling map T(x) = 2x mod 1 on [0, 1). Start two forecasts at x0 and x0 + 10^-6. While the gap is small it doubles each step; find the first step n at which the gap exceeds 0.5.",
      expectedOutcome:
        "The gap after n steps is 2^n x 10^-6: about 0.262 at n = 18 and 0.524 at n = 19, so n = 19. After nineteen steps a one-in-a-million initial error leaves the point forecast no better than a guess.",
      hint: "Solve 2^n x 10^-6 > 0.5, that is 2^n > 500,000; 2^19 = 524,288.",
      conceptsExplored: ["adaptive-systems-climate-learnability-distribution-forecasts","adaptive-systems-lorenz-predictability-limit"],
    },
    {
      instruction:
        "Forecast a density instead of a point. A point y has two preimages under T, y/2 and (y + 1)/2, and |T'| = 2 at both. Write the transfer operator P that maps a density rho to the density after one step, and check that the uniform density rho = 1 is fixed.",
      expectedOutcome:
        "P rho(y) = [rho(y/2) + rho((y + 1)/2)] / 2, and P1 = (1 + 1)/2 = 1, so the uniform density is invariant: it is the climate of the doubling map.",
      hint: "Mass arriving near y comes from both preimages, each squeezed by the factor 1/|T'| = 1/2.",
      conceptsExplored: ["adaptive-systems-climate-learnability-distribution-forecasts","math-perron-frobenius-flow-semigroup"],
    },
    {
      instruction:
        "Apply P repeatedly to the tilted start rho_0(x) = 2x. Compute rho_1 and rho_2, guess the general rho_n, and find the largest deviation max |rho_n(x) - 1| at n = 19.",
      expectedOutcome:
        "rho_1 = x + 1/2, rho_2 = x/2 + 3/4, and in general rho_n = 1 + 2^(1-n)(x - 1/2), whose largest deviation from uniform is 2^-n. At n = 19 that is about 1.9 x 10^-6: the density error halves each step exactly as fast as the point error doubled.",
      hint: "Write rho_0 = 1 + 2(x - 1/2); each application of P halves the coefficient of (x - 1/2) and leaves the constant 1 alone.",
      conceptsExplored: ["adaptive-systems-climate-learnability-distribution-forecasts","math-perron-frobenius-flow-semigroup"],
    },
    {
      instruction:
        "Build a learned proxy with model error: T_eps(x) = 2x + eps sin(2 pi x) mod 1 with eps = 0.05. Find the range of T_eps'(x) and the C^1 distance to T, taken here as the larger of the largest value gap and the largest derivative gap.",
      expectedOutcome:
        "T_eps'(x) = 2 + 0.1 pi cos(2 pi x) ranges over about [1.686, 2.314], so the proxy is still expanding. The value gap is at most 0.05 and the derivative gap at most 0.1 pi, about 0.314, so the C^1 distance is about 0.314. Every expanding circle map of degree 2 is topologically conjugate to T, so the proxy has the same dynamics up to a continuous change of coordinates; this robustness of T under C^1 perturbation is structural stability.",
      hint: "Differentiate eps sin(2 pi x) to get 2 pi eps cos(2 pi x); with eps = 0.05 its size is at most 0.1 pi.",
      conceptsExplored: ["adaptive-systems-climate-learnability-distribution-forecasts"],
    },
    {
      instruction:
        "Simulate both. Draw 100,000 initial points from the density 2x (x = sqrt(u) with u uniform), iterate each 30 times under T and under T_eps, and compare (a) the mean pointwise gap |T^30(x) - T_eps^30(x)| and (b) the two 10-bin histograms.",
      expectedOutcome:
        "The mean pointwise gap is close to 1/3, the value for two independent uniform points, so the proxy's point forecasts carry no information about the true ones. Yet every bin of both histograms holds close to 0.1 of the points, and the two histograms differ by less than 0.01 in every bin: the distribution forecast survives.",
      hint: "Keep floating-point runs of 2x mod 1 to a few dozen steps: each doubling discards one bit of a double's 53-bit mantissa, so long runs collapse to 0.",
      conceptsExplored: ["adaptive-systems-climate-learnability-distribution-forecasts"],
    },
    {
      instruction:
        "Repeat the simulation from a point mass: start every particle at x0 = 0.3, so the initial distribution is a single spike, and compare the two forecast distributions after 30 steps.",
      expectedOutcome:
        "Each model's forecast is again a single spike at its own orbit point, and the two orbits separate within a few steps, so the forecast distributions do not agree. A distribution forecast from a point mass is just a point forecast; the averaging that made step 5 work needs an initial distribution spread out like a density.",
      hint: "The push-forward of a spike is a spike, so the transfer operator has nothing to average.",
      conceptsExplored: ["adaptive-systems-climate-learnability-distribution-forecasts"],
    },
    {
      instruction:
        "State what Louw and Ortega prove and map it onto your experiment: say which hypothesis steps 3, 4 and 6 illustrated, and what the theorem adds over the Lorenz predictability limit.",
      expectedOutcome:
        "The main result: if the data-generating process is structurally stable and possesses a mixing or an attracting measure, then a sufficiently regular initial probability distribution remains close to the true future distribution at arbitrarily long time horizons when forecasted by a C^1-close state-space proxy (arXiv 2512.15530, 2025). Step 3 illustrated mixing, step 4 structural stability with a C^1-close proxy, and step 6 why the start must be spread out. The Lorenz limit says only statistics survive; this says when a learned model provably delivers them.",
      hint: "Step 5 illustrates the behaviour the theorem makes rigorous: horizon 30 is already past the point-forecast horizon of step 1, and the theorem says such agreement holds at arbitrarily long horizons.",
      conceptsExplored: ["adaptive-systems-climate-learnability-distribution-forecasts","adaptive-systems-lorenz-predictability-limit"],
    },
  ],
};
