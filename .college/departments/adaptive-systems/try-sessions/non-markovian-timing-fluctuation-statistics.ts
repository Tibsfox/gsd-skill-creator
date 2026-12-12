/**
 * Non-Markovian Timing Fluctuation Statistics try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/non-markovian-timing-fluctuation-statistics
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const nonMarkovianTimingFluctuationStatisticsSession: TrySessionDefinition = {
  id: "adaptive-systems-non-markovian-timing-fluctuation-statistics-first-steps",
  title: "Same Mean, Different Fluctuations",
  description:
    "Hold the mean infectious period fixed, change only the shape of its distribution, and watch extinction and outbreak statistics move. You end by setting these textbook branching-process results beside the non-Markovian analysis of SIR and SIS epidemics (arXiv 2509.09480, 2025).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take gamma-distributed infectious periods with shape k and scale 1/k, so the mean is 1 for every k. Compute the variance and the coefficient of variation for k = 1 and k = 4, and say which case is memoryless.",
      expectedOutcome:
        "Gamma(k, θ) has mean kθ and variance kθ². With θ = 1/k the mean is 1 and the variance is 1/k: k = 1 gives variance 1 and coefficient of variation 1 (the exponential, the only memoryless case), and k = 4 gives variance 0.25 and coefficient of variation 0.5.",
      hint: "The coefficient of variation is the standard deviation divided by the mean, here 1/sqrt(k).",
      conceptsExplored: ["adaptive-systems-non-markovian-timing-fluctuation-statistics"],
    },
    {
      instruction:
        "An infected person makes contacts as a Poisson process with rate β = 2 throughout an infectious period τ, so R0 = β E[τ] = 2 for every k. Given τ, the number infected is Poisson(βτ). Compute the probability that the index case infects nobody, E[exp(-βτ)], for k = 1, k = 4 and a fixed period τ = 1.",
      expectedOutcome:
        "The gamma Laplace transform gives E[exp(-βτ)] = (1 + β/k)^(-k): 1/3 ≈ 0.333 for k = 1, (2/3)^4 = 16/81 ≈ 0.198 for k = 4, and e^(-2) ≈ 0.135 for the fixed period. R0 is 2 in all three cases, yet the chance that the outbreak fizzles at once falls by more than half from the exponential to the fixed period.",
      hint: "For τ ~ Gamma(k, 1/k), E[exp(-sτ)] = (1 + s/k)^(-k); the fixed period is the limit of large k.",
      conceptsExplored: ["adaptive-systems-non-markovian-timing-fluctuation-statistics"],
    },
    {
      instruction:
        "Treat early spread as a branching process whose offspring generating function is G(s) = E[exp(-βτ(1 - s))]. Find the extinction probability q, the smallest root of q = G(q), for k = 1, k = 4 and the fixed period, and from it the probability 1 - q of a major outbreak.",
      expectedOutcome:
        "For k = 1, G(s) = 1/(3 - 2s) and q = 1/2, so a major outbreak has probability 0.5. For k = 4, G(s) = (1.5 - 0.5s)^(-4) and iteration gives q ≈ 0.302 (major outbreak ≈ 0.698). For the fixed period, q = exp(-2(1 - q)) gives q ≈ 0.203 (major outbreak ≈ 0.797). Same mean rates, three different answers.",
      hint: "Iterate q ← G(q) starting from q = 0; the sequence climbs to the smallest fixed point.",
      conceptsExplored: ["adaptive-systems-non-markovian-timing-fluctuation-statistics"],
    },
    {
      instruction:
        "Write the rescaled Markovian model: replace every infectious period by an exponential with the same mean 1. Which of the answers from steps 2 and 3 does it reproduce, and what does it miss?",
      expectedOutcome:
        "It keeps R0 = 2 but always returns the k = 1 answers, a fizzle probability of 1/3 and an extinction probability of 1/2. When the true periods are gamma with k = 4 it overstates q by about 0.2 (0.5 against ≈ 0.302): matching mean rates did not match the fluctuation-driven outcome.",
      hint: "Rescaling preserves the mean of τ, and therefore R0, but not the Laplace transform E[exp(-sτ)] that the extinction probability depends on.",
      conceptsExplored: ["adaptive-systems-non-markovian-timing-fluctuation-statistics"],
    },
    {
      instruction:
        "Simulate a finite population: N = 10, one initial infective, infection rate β S I / N with β = 2, and infectious periods either exponential with mean 1 or fixed at 1. Run 10,000 outbreaks of each kind and record the fraction whose final size is 1 (the index case only).",
      expectedOutcome:
        "While S = 9 the index case infects at rate 2 × 9/10 = 1.8, so the fraction of size-1 outbreaks is E[exp(-1.8τ)]: 1/2.8 ≈ 0.357 for exponential periods and e^(-1.8) ≈ 0.165 for fixed periods, and 10,000 runs typically land within about 0.01 of each. The two final-size histograms differ although the mean rates are identical.",
      hint: "Infections arrive as a Poisson process, so draw the next infection time as an exponential with rate β S I / N and compare it with the earliest pending recovery time kept in a heap.",
      conceptsExplored: ["adaptive-systems-non-markovian-timing-fluctuation-statistics"],
    },
    {
      instruction:
        "Switch to the SIS model in a finite population. Explain why its long-run description is a quasistationary distribution and a lifetime rather than a stationary distribution.",
      expectedOutcome:
        "The disease-free state is absorbing and is reached with probability 1, so the only stationary law puts all its mass on extinction. The informative objects are the distribution of infection levels conditioned on survival (the quasistationary distribution) and the time until absorption (the disease lifetime), both set by fluctuations, since the mean-field model predicts an endemic state that never ends.",
      hint: "Ask what the infection count does once it hits zero, and what the distribution looks like if you only keep runs still alive at a late time.",
      conceptsExplored: ["adaptive-systems-non-markovian-timing-fluctuation-statistics","math-yaglom-limits-open-dynamical-systems"],
    },
    {
      instruction:
        "Connect to the paper. Shmunik and Assaf make both infection and recovery times gamma-distributed in well-mixed SIR and SIS models beyond mean field. Name the outputs they predict and their two headline findings, and say which of your steps mirrors each in textbook form.",
      expectedOutcome:
        "They derive asymptotic late-time master equations with effective memory kernels and obtain analytical predictions for the SIR final outbreak size distribution and the SIS quasistationary distribution and disease lifetime. Varying the width of the inter-event time distribution can greatly alter the outbreak size distribution or the disease lifetime (your steps 2, 3 and 5 at fixed R0), and rescaled Markovian models may fail to capture fluctuations (your step 4); the analysis is confirmed against numerical simulations.",
      hint: "Your examples varied only the recovery-time shape with Poisson infection; the paper makes both infection and recovery times gamma-distributed and studies how the width of the inter-event time distribution changes the outcome.",
      conceptsExplored: ["adaptive-systems-non-markovian-timing-fluctuation-statistics","math-hamiltonian-large-deviations-quasipotential"],
    },
  ],
};
