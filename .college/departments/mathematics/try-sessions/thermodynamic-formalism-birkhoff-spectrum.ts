/**
 * Thermodynamic Formalism Birkhoff Spectrum try-session (September-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/thermodynamic-formalism-birkhoff-spectrum
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const thermodynamicFormalismBirkhoffSpectrumSession: TrySessionDefinition = {
  id: "math-thermodynamic-formalism-birkhoff-spectrum-first-steps",
  title: "The Birkhoff Spectrum of the Doubling Map",
  description:
    "Compute time averages along orbits of the doubling map, count how many orbits share an average, and recover the dimension of each level set from a pressure function. Then see what changes when a map has a parabolic point.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let T(x) = 2x mod 1 on [0, 1) and let phi(x) = 1 if x >= 1/2 and 0 otherwise (the first binary digit of x). Follow the orbits of 1/3, 1/7 and 3/7 exactly, with fractions, and compute the Birkhoff average of phi along each.",
      expectedOutcome:
        "1/3 -> 2/3 -> 1/3 gives phi = 0, 1 repeating: average 1/2. 1/7 -> 2/7 -> 4/7 -> 1/7 gives 0, 0, 1: average 1/3. 3/7 -> 6/7 -> 5/7 -> 3/7 gives 0, 1, 1: average 2/3. The Birkhoff average of phi is the frequency of the digit 1 in the binary expansion of x.",
      hint: "1/7 = 0.001001... in binary, and T shifts the expansion one place to the left.",
      conceptsExplored: ["math-thermodynamic-formalism-birkhoff-spectrum"],
    },
    {
      instruction:
        "Which average does a typical point have? Use Birkhoff's ergodic theorem for Lebesgue measure, which T preserves and for which T is ergodic, or simulate 10000 random binary digits. What follows for the level sets E(alpha) = {x : the average equals alpha} when alpha is not 1/2?",
      expectedOutcome:
        "Lebesgue-almost every x has average 1/2 (Borel's normal number theorem), so E(1/2) has full measure and every other E(alpha) has Lebesgue measure zero. Yet E(1/3) is not empty, since it contains 1/7. Measure cannot tell the remaining level sets apart; dimension can.",
      hint: "A simulation of 10000 fair digits gives about 0.50, with fluctuations of order 0.005.",
      conceptsExplored: ["math-thermodynamic-formalism-birkhoff-spectrum"],
    },
    {
      instruction:
        "Count. A binary string of length n with exactly k ones names an interval of length 2^(-n) whose points have digit-1 frequency k/n over their first n digits. Compute the number of such strings for n = 12, k = 4 and for n = 30, k = 10, and the exponent (1/n) log2 of each count. Compare with H(1/3), where H(a) = -a log2 a - (1 - a) log2 (1 - a).",
      expectedOutcome:
        "C(12, 4) = 495 and C(30, 10) = 30045015, with exponents 0.746 and 0.828, climbing toward H(1/3) = log2(3) - 2/3 = 0.918. Roughly 2^(0.918 n) intervals of length 2^(-n) cover the points of frequency 1/3, which suggests dimension 0.918 for E(1/3).",
      hint: "Dimension is the exponent d for which the number of covering intervals of length e grows like e^(-d).",
      conceptsExplored: ["math-thermodynamic-formalism-birkhoff-spectrum"],
    },
    {
      instruction:
        "The Besicovitch-Eggleston theorem confirms the guess: the Birkhoff spectrum of this example is b(alpha) = H(alpha). Tabulate b at alpha = 0.1, 1/4, 1/3, 1/2, 2/3 and describe the shape of the graph.",
      expectedOutcome:
        "b = 0.469, 0.811, 0.918, 1, 0.918. The graph is a concave arch over [0, 1], symmetric about 1/2 and real-analytic on (0, 1), strictly increasing on (0, 1/2) and strictly decreasing on (1/2, 1), with maximum 1 at the typical value 1/2 and b(0) = b(1) = 0.",
      hint: "H(1/4) = 1/4 * 2 + 3/4 * log2(4/3).",
      conceptsExplored: ["math-thermodynamic-formalism-birkhoff-spectrum"],
    },
    {
      instruction:
        "Now the variational view. The Bernoulli(p) measure (digits independent, equal to 1 with probability p) is T-invariant, with integral of phi equal to p, entropy H(p) log 2 and Lyapunov exponent log 2, since |T'| = 2 everywhere. The measure spread evenly over the orbit {1/7, 2/7, 4/7} is also invariant, with integral 1/3. Compute entropy divided by Lyapunov exponent for both and compare with b(1/3).",
      expectedOutcome:
        "Bernoulli(1/3): H(1/3) log 2 / log 2 = 0.918. Periodic-orbit measure: entropy 0, ratio 0. Both satisfy the constraint that the integral of phi is 1/3, and the supremum of the ratio over all invariant measures with that constraint is 0.918 = b(1/3), attained only by Bernoulli(1/3). This is a conditional variational principle: the spectrum is a constrained supremum over invariant measures.",
      hint: "A measure on a finite orbit has entropy 0. Among invariant measures with digit-1 frequency p, the independent one has the largest entropy.",
      conceptsExplored: ["math-thermodynamic-formalism-birkhoff-spectrum"],
    },
    {
      instruction:
        "Get the same number from pressure. For the potential q*phi on this system the pressure is P(q) = log(1 + e^q). Find P(0), solve P'(q) = 1/3 for q, and evaluate (P(q) - q/3) / log 2.",
      expectedOutcome:
        "P(0) = log 2 = 0.6931, the topological entropy. P'(q) = e^q/(1 + e^q) = 1/3 gives e^q = 1/2, so q = -log 2 = -0.6931. Then P(q) - q/3 = log(3/2) + (1/3) log 2 = 0.4055 + 0.2310 = 0.6365 nats, and dividing by log 2 gives 0.918 again. The equilibrium measure of q*phi is Bernoulli(1/3), the maximiser of step 5, and P is real-analytic in q, which is the source of the real analyticity of b.",
      hint: "P(q) is the logarithm of the largest eigenvalue of the matrix [[1, 1], [e^q, e^q]], and P'(q) is the mean of phi under the equilibrium measure.",
      conceptsExplored: ["math-thermodynamic-formalism-birkhoff-spectrum","math-perron-frobenius-centrality","math-information-geometry"],
    },
    {
      instruction:
        "What breaks without uniform expansion? Take f(z) = z^2 + 1/4. Find its fixed point and the derivative there. For the invariant point mass at that fixed point, what are the entropy and the Lyapunov exponent log|f'|? Then read the abstract of arXiv 2609.20036 and list which conclusions of steps 4 to 6 it obtains for parabolic rational maps, and with what qualifier.",
      expectedOutcome:
        "z^2 + 1/4 = z means (z - 1/2)^2 = 0, so z = 1/2 with f'(1/2) = 1: a parabolic fixed point. Its point mass has entropy 0 and Lyapunov exponent log 1 = 0, so entropy over exponent is 0/0 and the uniform-expansion reasoning of step 5 no longer applies. The paper (arXiv 2609.20036, 2026) establishes a conditional variational principle for parabolic rational maps and proves real analyticity and strict monotonicity of the Birkhoff spectrum, and existence and uniqueness of the measure attaining the supremum, on a certain region; its tools are the existence and uniqueness of an expanding equilibrium measure and real analyticity of the pressure function on a suitable domain.",
      hint: "A fixed point whose derivative is a root of unity is called parabolic; here the derivative is exactly 1.",
      conceptsExplored: ["math-thermodynamic-formalism-birkhoff-spectrum","math-fractal-geometry"],
    },
  ],
};
