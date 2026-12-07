/**
 * Multiple Time Scales Method try-session (December-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/multiple-time-scales-method
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const multipleTimeScalesMethodSession: TrySessionDefinition = {
  id: "math-multiple-time-scales-method-first-steps",
  title: "Multiple Time Scales: Taming Secular Growth",
  description:
    "Watch a naive perturbation series blow up, repair it with a fast and a slow time, derive amplitude equations for a damped and a self-excited oscillator, and then decide which modes a resonance forces you to keep.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the linear oscillator x'' + (1 + epsilon) x = 0 with x(0) = 1, x'(0) = 0, whose exact solution is cos(sqrt(1 + epsilon) t). Expand naively, x = x0 + epsilon x1: solve x0'' + x0 = 0 and then x1'' + x1 = -x0 with zero initial data. Check your x1 by differentiating it twice.",
      expectedOutcome:
        "You find x0 = cos t and x1 = -(t/2) sin t. The correction grows linearly in t, so the two-term series is useless once t is of order 1/epsilon, even though the exact solution stays bounded by 1. This growing term is a secular term.",
      hint: "Forcing a unit-frequency oscillator at its own frequency gives a response proportional to t. Compare with cos(t + epsilon t/2) expanded to first order in epsilon.",
      conceptsExplored: ["math-multiple-time-scales-method","math-trig-functions"],
    },
    {
      instruction:
        "Introduce a fast time T0 = t and a slow time T1 = epsilon t and treat them as independent, so d/dt = D0 + epsilon D1 and d^2/dt^2 = D0^2 + 2 epsilon D0 D1 + O(epsilon^2). Apply this to the damped oscillator x'' + 2 epsilon x' + x = 0. Write x0 = A(T1) exp(i T0) + complex conjugate and collect the order-epsilon equation.",
      expectedOutcome:
        "At order epsilon you get D0^2 x1 + x1 = -2i(A' + A) exp(i T0) + complex conjugate. The right side oscillates at the natural frequency 1, so it would produce a secular term unless its coefficient vanishes: A' + A = 0.",
      hint: "D0 acting on exp(i T0) multiplies by i; D1 acts only on A(T1). The damping term 2 epsilon x' contributes 2 D0 x0 at order epsilon.",
      conceptsExplored: ["math-multiple-time-scales-method","math-euler-formula"],
    },
    {
      instruction:
        "Solve the secularity condition A' = -A from the previous step and translate back to the original time t. Compare the predicted amplitude with the exact solution of x'' + 2 epsilon x' + x = 0, which is a cosine at frequency sqrt(1 - epsilon^2) multiplied by exp(-epsilon t).",
      expectedOutcome:
        "A(T1) = A(0) exp(-T1) = A(0) exp(-epsilon t), so the leading-order approximation decays like exp(-epsilon t), matching the exact envelope. The frequency shift sqrt(1 - epsilon^2) - 1 is of order epsilon^2 and does not appear at this order.",
      hint: "The slow time absorbs the decay: exp(-T1) with T1 = epsilon t is the exact envelope.",
      conceptsExplored: ["math-multiple-time-scales-method","math-exponential-decay"],
    },
    {
      instruction:
        "Now take a self-excited Rayleigh oscillator, x'' + x = epsilon (x' - (x')^3/3). With x0 = A exp(i T0) + complex conjugate, find the coefficient of exp(i T0) in (D0 x0)^3, impose the secularity condition, and write A = (a/2) exp(i beta) to get real equations for the amplitude a and the phase beta. Find the steady amplitude and check whether amplitudes 1 and 3 grow or shrink.",
      expectedOutcome:
        "The exp(i T0) coefficient of (D0 x0)^3 is 3i A^2 conj(A), so the secularity condition is 2A' = A - A^2 conj(A). This gives a' = a/2 - a^3/8 = (a/8)(4 - a^2) and beta' = 0. The steady amplitude is a = 2; at a = 1, a' = 3/8 > 0 (grows), and at a = 3, a' = 3/2 - 27/8 = -15/8 < 0 (shrinks), so the limit cycle of amplitude 2 is stable.",
      hint: "D0 x0 = iA exp(i T0) - i conj(A) exp(-i T0). Choosing two factors of the first term and one of the second gives 3 (iA)^2 (-i conj(A)).",
      conceptsExplored: ["math-multiple-time-scales-method","math-euler-formula"],
    },
    {
      instruction:
        "Move to several modes. Suppose the linear problem has natural frequencies 1, 2 and 3.5 and the nonlinearity is quadratic, so products of modes 1 and 2 produce sum and difference frequencies. Only mode 1 is excited initially. List the frequencies that the products x_1^2, x_1 x_2 and x_2^2 generate and say which natural frequencies they hit.",
      expectedOutcome:
        "x_1^2 produces frequencies 2 and 0; x_1 x_2 produces 3 and 1; x_2^2 produces 4 and 0. The frequency 2 equals the second natural frequency, so mode 2 is resonantly excited by mode 1 (a 1:2 internal resonance), and the difference 2 - 1 = 1 feeds back on mode 1. None of 0, 1, 2, 3, 4 equals 3.5, so mode 3 is not reached at this order and the retained set is {1, 2}.",
      hint: "A product of exp(i omega_j t) and exp(+/- i omega_k t) oscillates at omega_j +/- omega_k. A secular term arises when that combination equals a natural frequency, exactly or within an order-epsilon detuning.",
      conceptsExplored: ["math-multiple-time-scales-method"],
    },
    {
      instruction:
        "Repeat the resonance test for a difference equation. Check that x_{n+1} - 2 cos(theta) x_n + x_{n-1} = 0 is solved by exp(i theta n), and explain why, for integer n, two angles that differ by 2 pi give the same sequence. What does that change about the resonance condition compared with the continuous case?",
      expectedOutcome:
        "Substituting gives exp(i theta) - 2 cos(theta) + exp(-i theta) = 0, which holds because exp(i theta) + exp(-i theta) = 2 cos(theta). Since exp(2 pi i n) = 1 for integer n, a combination of angles resonates when it equals another mode's angle modulo 2 pi, not only exactly, so the discrete test compares angles on the circle.",
      hint: "In discrete time the role of exp(i omega t) is played by exp(i theta n); the slow amplitude then varies over many steps instead of over long continuous time.",
      conceptsExplored: ["math-multiple-time-scales-method","math-trig-functions"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2612.01562). In your three-mode example, which data did you need to detect the resonances, and which data would you need to write the amplitude equations? Compare with the abstract's statement about the spectrum and the eigenvectors.",
      expectedOutcome:
        "Detecting resonances needed every natural frequency, the full spectrum, plus the form of the nonlinearity; writing the amplitude equations needs mode shapes only for the retained modes 1 and 2. This matches the abstract: the master set is built from the initially excited modes and those excitable through resonant interactions, and the construction requires the full spectrum but only the eigenvectors associated with the retained modes, which can reduce the computational cost.",
      hint: "Projecting the nonlinearity onto a mode needs that mode's eigenvector; deciding whether a mode is ever excited needs only its frequency.",
      conceptsExplored: ["math-multiple-time-scales-method"],
    },
  ],
};
