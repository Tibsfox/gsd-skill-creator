/**
 * Ecological Feedback Fixation Suppression try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/ecological-feedback-fixation-suppression
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const ecologicalFeedbackFixationSuppressionSession: TrySessionDefinition = {
  id: "adaptive-systems-ecological-feedback-fixation-suppression-first-steps",
  title: "When Ecology Holds a Beneficial Mutant Back",
  description:
    "You compute fixation probabilities for a beneficial mutant with fixed and with frequency-dependent fitness, see where the frequency dependence comes from in a two-competitor model, and watch fixation become rarer as the population grows.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Baseline with fixed fitness. In a Moran population of N = 4, a single mutant has relative fitness r = 1.25 at every frequency. Compute its fixation probability with rho = 1/(1 + sum over k = 1..N-1 of the product of gamma_1 ... gamma_k), where gamma_j = 1/r_j is the parent-to-mutant fitness ratio with j mutants present.",
      expectedOutcome:
        "Every gamma_j = 0.8, so the sum is 1 + 0.8 + 0.64 + 0.512 = 2.952 and rho is about 0.339, above the neutral value 1/4. The closed form (1 - 1/r)/(1 - 1/r^N) = 0.2/0.5904 agrees, and as N grows rho approaches 1 - 1/r = 0.2: a fixed advantage keeps a steady chance of fixation in large populations.",
      hint: "The product of the first k ratios is 0.8^k.",
      conceptsExplored: ["adaptive-systems-ecological-feedback-fixation-suppression","adaptive-systems-selection-as-large-deviation-conditioning"],
    },
    {
      instruction:
        "See where frequency dependence comes from. A parent P and a mutant M compete: dP/dt = P(1 - P - 0.9M) and dM/dt = M(1.05 - M - 0.9P), so the mutant is slightly better and the niche overlap is 0.9. Compute the growth rate of each type when rare against the other at its own equilibrium, then the joint equilibrium.",
      expectedOutcome:
        "The rare mutant against P = 1 grows at 1.05 - 0.9 = 0.15, and the rare parent against M = 1.05 grows at 1 - 0.9(1.05) = 0.055. Each invades the other, so they coexist at P = 0.055/0.19, about 0.289, and M = 0.15/0.19, about 0.789, a mutant frequency of about 0.73. With overlap 1 the parent's rate would be 1 - 1.05 = -0.05 and the mutant would fix; in this model coexistence holds whenever the mutant's edge (the 0.05 in 1.05) is below 1/0.9 - 1, about 0.11.",
      hint: "Solve P + 0.9M = 1 and M + 0.9P = 1.05 together.",
      conceptsExplored: ["adaptive-systems-ecological-feedback-fixation-suppression","adaptive-systems-invasion-criteria-backward-bifurcation"],
    },
    {
      instruction:
        "Turn this into a frequency-dependent fitness rule, this session's toy: the mutant has relative fitness 1.25 while it is at most a quarter of the population (j/N at most 1/4) and 0.8 above that. Recompute the fixation probability for N = 4.",
      expectedOutcome:
        "The ratios are gamma = 0.8, 1.25, 1.25, the running products 0.8, 1, 1.25, and the sum 1 + 0.8 + 1 + 1.25 = 4.05, so rho = 20/81, about 0.247. The same rare advantage as in step 1 now gives a fixation chance slightly below neutral.",
      hint: "Once the mutant passes a quarter of the population each further step multiplies the running product by 1.25 instead of 0.8.",
      conceptsExplored: ["adaptive-systems-ecological-feedback-fixation-suppression"],
    },
    {
      instruction:
        "Keep the same rule and enlarge the population. Compute rho for N = 8 by hand, then use a few lines of code for N = 16, 32 and 64, and compare with neutral 1/N and with the fixed-fitness value given by step 1's closed form at the same N.",
      expectedOutcome:
        "For N = 8 the products are 0.8, 0.64, 0.8, 1, 1.25, 1.5625 and 1.953125, the sum is 9.005625 and rho is about 0.111, below neutral 0.125 and far below the fixed-fitness 0.240. Code gives about 0.040 for N = 16, 0.0069 for N = 32 and 0.0002 for N = 64, while fixed fitness stays near 0.2: the suppression strengthens with population size.",
      hint: "Past the quarter mark the products grow geometrically, so the sum is dominated by its last terms and grows exponentially with N.",
      conceptsExplored: ["adaptive-systems-ecological-feedback-fixation-suppression","math-hamiltonian-large-deviations-quasipotential"],
    },
    {
      instruction:
        "Describe what a successful mutant lineage does in the deterministic limit of this rule, and why the time before it either fixes or is lost lengthens as N grows.",
      expectedOutcome:
        "The mutant rises while rare and then is held near a quarter of the population, where its advantage switches sign: parent and mutant coexist. Leaving that state in either direction requires a run of steps against selection, whose probability falls exponentially with N, so coexistence lasts longer in larger populations and fixation becomes a barrier-crossing event.",
      hint: "Near the switch point selection pushes the frequency back from both sides.",
      conceptsExplored: ["adaptive-systems-ecological-feedback-fixation-suppression","math-hamiltonian-large-deviations-quasipotential"],
    },
    {
      instruction:
        "Vary the size of the benefit relative to the feedback: let the mutant keep fitness 1.25 up to three quarters of the population and 0.8 only above that. Compute rho for N = 8 and compare with step 4.",
      expectedOutcome:
        "The products are 0.8, 0.64, 0.512, 0.4096, 0.32768, 0.262144 and 0.32768, the sum is 4.279104 and rho is about 0.234, close to the fixed-fitness 0.240 and about twice the 0.111 of step 4. A benefit large enough to carry the mutant most of the way still fixes; one that ecology cancels early on is held back.",
      hint: "Only the last ratio is 1.25, so the products barely recover before the sum ends.",
      conceptsExplored: ["adaptive-systems-ecological-feedback-fixation-suppression"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2509.23977, 2025), which uses dynamical mean-field theory to bring community ecology into population genetics. State what it finds about the selection between a parent and similar mutants, about fixation, and about the gut microbiome data.",
      expectedOutcome:
        "Near an ecological steady state, interactions generate emergent negative frequency-dependent selection between parents and phenotypically similar mutants, characterized even in species-rich communities by a single parameter measuring the strength of ecological feedback. These interactions strongly suppress the fixation of moderately beneficial mutations because they promote prolonged coexistence of parent and mutant lineages; the effects strengthen with larger effective population sizes and more open niches, and the estimated average feedback strength in human gut microbiome data is consistent with the predicted negative frequency dependence.",
      hint: "The step-function rule is this session's illustration; the paper derives its frequency dependence from community interactions.",
      conceptsExplored: ["adaptive-systems-ecological-feedback-fixation-suppression","adaptive-systems-community-stability-regime-inference"],
    },
  ],
};
