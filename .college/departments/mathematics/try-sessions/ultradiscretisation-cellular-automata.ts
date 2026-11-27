/**
 * Ultradiscretisation Cellular Automata try-session (July-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/ultradiscretisation-cellular-automata
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const ultradiscretisationCellularAutomataSession: TrySessionDefinition = {
  id: "math-ultradiscretisation-cellular-automata-first-steps",
  title: "Ultradiscretisation: From a Differential Equation to an Integer Automaton",
  description:
    "Take by hand the limit that turns addition into max, apply it to a sign-free discretisation of the logistic equation, and run the resulting integer automaton beside the box-ball soliton system. The last step connects the freedom in the limit to the cited paper.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the limit itself. For A = 3 and B = 1, compute eps*ln(exp(A/eps) + exp(B/eps)) at eps = 1, 0.5 and 0.1, to four decimals.",
      expectedOutcome:
        "You get 3.1269, 3.0091 and 3.0000: the values fall toward max(3, 1) = 3. Factoring out the larger exponential shows why: the expression equals 3 + eps*ln(1 + exp(-2/eps)), and the correction vanishes as eps tends to 0.",
      hint: "Write exp(A/eps) + exp(B/eps) = exp(A/eps)*(1 + exp(-(A - B)/eps)) before taking the logarithm.",
      conceptsExplored: ["math-ultradiscretisation-cellular-automata","math-logarithmic-scales"],
    },
    {
      instruction:
        "Build the dictionary. Put x = exp(X/eps) and y = exp(Y/eps), apply eps*ln to x*y, x/y, x + y and the constant 1, and let eps tend to 0. Then try the same with x - y.",
      expectedOutcome:
        "x*y becomes X + Y, x/y becomes X - Y, x + y becomes max(X, Y) and 1 becomes 0. For x - y no rule exists: whenever X is at most Y the logarithm has a zero or negative argument. Only sign-free expressions can be ultradiscretised.",
      hint: "The product and quotient rules are exact for every eps; only the sum needs the limit from step 1.",
      conceptsExplored: ["math-ultradiscretisation-cellular-automata","math-logarithmic-scales"],
    },
    {
      instruction:
        "Pick a continuous model: the logistic equation dx/dt = x(1 - x), whose solutions starting between 0 and 1 rise monotonically to 1. Compare two discretisations with step parameter d. (a) x_new = (1 + d)*x/(1 + d*x): show that (x_new - x)/d tends to x(1 - x) as d tends to 0, then iterate three times from x = 0.1 with d = 1. (b) Forward Euler, x_new = x + d*x*(1 - x): iterate three times from x = 0.1 with d = 3.",
      expectedOutcome:
        "(a) (x_new - x)/d = x(1 - x)/(1 + d*x), and the orbit 0.1, 0.1818, 0.3077, 0.4706 climbs toward 1 without overshoot, as it does for every d > 0; the formula contains no minus sign. (b) The orbit 0.1, 0.37, 1.0693, 0.8470 overshoots 1 and bounces around it, behaviour the differential equation never shows, and the formula contains a subtraction. Only (a) is a good, sign-free discretisation.",
      hint: "For (a), 1/x_new - 1 = (1/x - 1)/(1 + d), so the distance of 1/x from 1 shrinks by a fixed factor each step.",
      conceptsExplored: ["math-ultradiscretisation-cellular-automata"],
    },
    {
      instruction:
        "Ultradiscretise discretisation (a). Write x = exp(X/eps) and d = exp(D/eps) with D > 0, apply the dictionary to x_new = (1 + d)*x/(1 + d*x), and simplify.",
      expectedOutcome:
        "X_new = max(0, D) + X - max(0, D + X) = D + X - max(0, D + X), which simplifies to X_new = min(X + D, 0). The rational map has become a piecewise-linear map that sends integers to integers whenever D is an integer.",
      hint: "The factor 1 + d becomes max(0, D), which is D because D > 0. Then use a - max(0, a) = min(a, 0).",
      conceptsExplored: ["math-ultradiscretisation-cellular-automata"],
    },
    {
      instruction:
        "Run the automaton X_new = min(X + D, 0) with D = 2 from X = -7 for six steps. Then check the limit numerically: iterate map (a) with eps = 0.5, starting value x = exp(-7/eps) = exp(-14) and d = exp(2/eps) = exp(4), and list eps*ln(x) after each step.",
      expectedOutcome:
        "The automaton gives -7, -5, -3, -1, 0, 0, 0: a linear climb, which is exponential growth of x, followed by saturation at X = 0, which is x = 1. These are the two phases of logistic growth. The eps = 0.5 orbit begins -7, -4.991, -2.983, -1.040, -0.059, -0.001, already close, and at eps = 0.1 it agrees with the integers to four decimals.",
      hint: "In the X variable, multiplying x by a constant factor is adding a constant, so exponential growth looks like a straight line.",
      conceptsExplored: ["math-ultradiscretisation-cellular-automata","math-exponential-decay"],
    },
    {
      instruction:
        "Now a wave equation. The box-ball system is the ultradiscrete limit of a discrete Korteweg-de Vries equation: in a row of boxes holding at most one ball each, one time step moves every ball exactly once, leftmost first, to the nearest empty box on its right. Start from 11100010000000 (balls in boxes 1 to 3 and in box 7) and compute three time steps.",
      expectedOutcome:
        "The rows are 00011101000000, then 00000010111000, then 00000001000111. The block of three moves 3 boxes per step and the single ball 1 box per step, and both come out of the collision with their sizes intact. After three steps the block occupies boxes 12 to 14, 2 ahead of its free-motion position 10 to 12, and the single ball sits in box 8, 2 behind its free-motion position 10: a phase shift, as in soliton collisions.",
      hint: "Equivalent rule: a carrier sweeps left to right, picks up every ball it meets, and drops one ball into each empty box while it is carrying any.",
      conceptsExplored: ["math-ultradiscretisation-cellular-automata","math-solitons"],
    },
    {
      instruction:
        "See that the limit has adjustable choices. Redo step 4 with d = exp(D/eps) but D = -2, so that d shrinks together with eps, and run the new automaton from X = -7 and from X = 5. Compare with the D = 2 automaton, then read what the cited paper states about tweaking the limit.",
      expectedOutcome:
        "Now max(0, D) = 0 and X_new = X - max(0, X - 2) = min(X, 2): from -7 the state stays at -7 forever, and from 5 it drops to 2 and stops, so the growth phase has disappeared. One discrete map yields two automata with different dynamics, depending on how the limit is taken. The paper (arXiv 2607.15627, 2026) states that, on a simple but generic model, even if one starts from a discrete system with different dynamical features than the ODE obtained as its continuum limit, the ultradiscrete limit can be tweaked such that the dynamics of the resulting cellular automaton is closer to that of the continuum limit than to that of the discrete model itself.",
      hint: "The abstract does not say which adjustment the paper makes; this exercise only shows that the outcome of the limit depends on choices such as how parameters scale with eps.",
      conceptsExplored: ["math-ultradiscretisation-cellular-automata"],
    },
  ],
};
