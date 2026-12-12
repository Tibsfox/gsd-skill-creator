/**
 * Edge Transmissibility Outbreak Reduction try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/edge-transmissibility-outbreak-reduction
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const edgeTransmissibilityOutbreakReductionSession: TrySessionDefinition = {
  id: "adaptive-systems-edge-transmissibility-outbreak-reduction-first-steps",
  title: "Edge Transmissibility: One Number for All the Timing",
  description:
    "Compute the edge transmissibility for several infection and recovery time laws, see that equal mean times can give different transmissibilities, and turn T into a reproductive number, an effective Markovian rate and a well-mixed outbreak size. End by placing the paper's claim that T carries the full outbreak-size statistics, right tail included.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take one infected node and one susceptible neighbour. Infection fires after an exponential time with rate beta = 1 and recovery after an exponential time with rate gamma = 1. Compute the transmissibility T, the probability that infection fires first.",
      expectedOutcome:
        "T = beta/(beta + gamma) = 1/2. The race between two independent exponential clocks is won by the infection clock with probability equal to its share of the total rate.",
      hint: "For independent exponential clocks with rates a and b, the first one fires first with probability a/(a + b).",
      conceptsExplored: ["adaptive-systems-edge-transmissibility-outbreak-reduction"],
    },
    {
      instruction:
        "Keep beta = 1 but make the infectious period a fixed length tau = 1, the same mean as in step 1. Compute T = 1 - exp(-beta tau) and compare it with step 1.",
      expectedOutcome:
        "T = 1 - e^(-1) ≈ 0.632, larger than 0.5 although the mean recovery time is 1 in both cases. Matching mean rates does not match transmissibility, so a memoryless model fitted to the mean recovery time misstates the chance of each transmission.",
      hint: "The chance of transmitting before recovery is 1 - exp(-beta tau) for an infectious period tau; average it over the distribution of tau, which here takes one value.",
      conceptsExplored: ["adaptive-systems-edge-transmissibility-outbreak-reduction","adaptive-systems-non-markovian-timing-fluctuation-statistics"],
    },
    {
      instruction:
        "Now let the infectious period be gamma-distributed with shape 2 and mean 1, two stages each lasting an exponential time with rate 2. Use T = 1 - E[exp(-beta tau)] with the gamma Laplace transform (rate/(rate + beta))^shape, and order the three transmissibilities.",
      expectedOutcome:
        "E[exp(-tau)] = (2/3)^2 = 4/9, so T = 5/9 ≈ 0.556. The order is exponential 0.5 < gamma 0.556 < fixed 0.632: among these three laws with mean 1 (gamma shapes 1 and 2 and the fixed-length limit), the less variable infectious period gives the larger T, and by Jensen's inequality no infectious-period law with mean 1 gives a larger T than the fixed period.",
      hint: "exp(-beta tau) is convex in tau, so by Jensen's inequality its mean is at least exp(-beta times the mean of tau), with equality only when tau does not vary.",
      conceptsExplored: ["adaptive-systems-edge-transmissibility-outbreak-reduction","adaptive-systems-non-markovian-timing-fluctuation-statistics"],
    },
    {
      instruction:
        "Place the process on an Erdős-Rényi random network with mean degree 3, whose mean excess degree <k(k-1)>/<k> is also 3. Compute the bond-percolation reproductive number R = 3T for the three cases, the threshold T_c, and the recovery rate gamma above which the exponential model of step 1 is subcritical.",
      expectedOutcome:
        "R = 1.5, 1.667 and 1.896, all above 1. The threshold is T_c = 1/3, and with beta = 1 the exponential model has T = 1/(1 + gamma) below 1/3 only when gamma > 2. The fixed period gives an R about 26 percent above the exponential one at the same mean.",
      hint: "On a configuration-model network a newly infected node has on average <k(k-1)>/<k> neighbours besides its infector, and each is infected with probability T.",
      conceptsExplored: ["adaptive-systems-edge-transmissibility-outbreak-reduction"],
    },
    {
      instruction:
        "Build an effective Markovian replacement for the fixed-period process: keep exponential recovery with gamma' = 1 and choose an exponential infection rate beta' so that beta'/(beta' + 1) equals 1 - e^(-1). Compare it with the rate-matched model beta = gamma = 1.",
      expectedOutcome:
        "beta' = T/(1 - T) = e - 1 ≈ 1.718. This Markovian model has T ≈ 0.632 and R ≈ 1.896, the same as the fixed-period process, while the rate-matched model has T = 0.5 and R = 1.5. The replacement matches transmissibility, not rates.",
      hint: "Solve beta'/(beta' + 1) = T for beta'; with T = 1 - 1/e, the ratio T/(1 - T) simplifies to e - 1.",
      conceptsExplored: ["adaptive-systems-edge-transmissibility-outbreak-reduction"],
    },
    {
      instruction:
        "For a well-mixed SIR model with the same R, solve the textbook final-size relation z = 1 - exp(-R z) for R = 1.5 and R ≈ 1.896 by fixed-point iteration. Note that keeping each edge of an Erdős-Rényi graph with probability T leaves an Erdős-Rényi graph of mean degree 3T, whose giant-cluster fraction solves the same equation.",
      expectedOutcome:
        "z ≈ 0.583 for R = 1.5 and z ≈ 0.766 for R ≈ 1.896, so the timing law moves the typical large-outbreak fraction by about 18 percentage points. This is one number per R; it says nothing yet about how likely an outbreak far larger than typical is.",
      hint: "Start from z = 0.9 and iterate z <- 1 - exp(-R z) until it stops changing; z = 0 also solves the equation but repels the iteration when R > 1.",
      conceptsExplored: ["adaptive-systems-edge-transmissibility-outbreak-reduction"],
    },
    {
      instruction:
        "Connect to the paper. Read its claim that arbitrary infection and recovery time statistics enter through a single edge transmissibility, and say what it adds to steps 4 to 6.",
      expectedOutcome:
        "Steps 4 to 6 used T only for a threshold and a typical size. The paper (arXiv 2607.24615, 2026) claims the effective Markovian process reproduces the full outbreak-size statistics, including the right tail that sets extreme-outbreak risk: a universal well-mixed semiclassical theory governed by the bond-percolation reproductive number for weakly heterogeneous networks, with statistics collapsing onto one predictive curve, and effective Markovian dynamics on the network for highly heterogeneous and empirical networks.",
      hint: "A semiclassical theory estimates rare-event probabilities in an exponential large-deviation form; compare the Hamiltonian large-deviation concept.",
      conceptsExplored: ["adaptive-systems-edge-transmissibility-outbreak-reduction","math-hamiltonian-large-deviations-quasipotential"],
    },
  ],
};
