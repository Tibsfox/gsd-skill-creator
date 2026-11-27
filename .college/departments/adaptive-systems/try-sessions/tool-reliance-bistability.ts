/**
 * Tool Reliance Bistability try-session (July-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/tool-reliance-bistability
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const toolRelianceBistabilitySession: TrySessionDefinition = {
  id: "adaptive-systems-tool-reliance-bistability-first-steps",
  title: "Tool Reliance Bistability: Walk the Hysteresis Loop",
  description:
    "Work a standard bistable toy equation by hand to see how a competent and a dependent state can coexist and why crossing a threshold is not undone by stepping back. The toy is a textbook normal form, not the paper's model; the last step maps it to what the paper reports.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Use a textbook toy, not the paper's model: let x be competence measured from a midpoint and let dx/dt = 3x - x^3 - a, where a is tool availability measured from a neutral setting. Set a = 0. Find the equilibria and classify each by the sign of the slope 3 - 3x^2.",
      expectedOutcome:
        "The equilibria are x = 0 and x = ±sqrt(3), about ±1.73. The slope is +3 at x = 0, so that point is unstable, and 3 - 9 = -6 at x = ±1.73, so both of those are stable. One setting of the tool supports two lasting states, a competent one (x > 0) and a dependent one (x < 0): this is bistability.",
      hint: "Factor x(3 - x^2) = 0. An equilibrium is stable when the slope of the rate law there is negative.",
      conceptsExplored: ["adaptive-systems-tool-reliance-bistability","adaptive-systems-context-equilibrium"],
    },
    {
      instruction:
        "Find which starting points lead where. At a = 0 the unstable equilibrium is the boundary between the two basins. Now set a = 1 and solve x^3 - 3x + 1 = 0 numerically (it has three real roots). Identify the two stable states and the new boundary, then decide the fate of a user who starts at x = 0.2 under each setting.",
      expectedOutcome:
        "At a = 0 the boundary is x = 0. At a = 1 the roots are about 1.53, 0.35 and -1.88; the outer two are stable and 0.35 is the unstable boundary. Raising availability moved the boundary from 0 to about 0.35, so a user starting at x = 0.2 ends competent when a = 0 but dependent when a = 1.",
      hint: "Try numpy.roots([1, 0, -3, 1]), or substitute x = 2 cos(theta). Equilibria with |x| > 1 are stable because 3 - 3x^2 is negative there.",
      conceptsExplored: ["adaptive-systems-tool-reliance-bistability","elec-region-of-attraction-estimation"],
    },
    {
      instruction:
        "Locate the collapse threshold. The curve g(x) = 3x - x^3 has one local maximum and one local minimum; find them. Equilibria satisfy g(x) = a, so read off the range of a that gives three equilibria. Then factor x^3 - 3x + 2 to see what is left at a = 2.",
      expectedOutcome:
        "g has a local maximum g(1) = 2 and a local minimum g(-1) = -2, so three equilibria exist only for -2 < a < 2. At a = 2, x^3 - 3x + 2 = (x - 1)^2 (x + 2): the competent state has merged with the unstable one at x = 1, and the only other equilibrium is x = -2. Just above a = 2 the competent state no longer exists and x falls about 3 units to the dependent branch.",
      hint: "g'(x) = 3 - 3x^2 vanishes at x = ±1. A double root marks two equilibria colliding, which is a fold (saddle-node) bifurcation.",
      conceptsExplored: ["adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Try to undo the collapse. Starting on the dependent branch just above a = 2, lower a slowly back to 0 and find the state. Keep lowering, and factor x^3 - 3x - 2 to find where the dependent state finally disappears. State the width of the range of a over which both states coexist.",
      expectedOutcome:
        "Back at a = 0 the state is x = -sqrt(3), about -1.73, still dependent, while a user who never crossed a = 2 sits at about +1.73 with the same access. The dependent state survives until a = -2, where x^3 - 3x - 2 = (x + 1)^2 (x - 2) shows it merging at x = -1 and the state jumping to x = 2. Collapse happens at a = 2 and recovery at a = -2, a gap of 4: this is hysteresis.",
      hint: "The state follows its branch continuously while a changes slowly; it jumps only when its branch ends at a fold.",
      conceptsExplored: ["adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Trace the loop in code. Integrate dx/dt = 3x - x^3 - a with Euler steps of 0.01 while ramping a linearly from -3 up to 3 over 20000 steps and then back down to -3 over another 20000, never resetting x. Start at x = 2.1. Plot x against a for both directions and note the value of a at which x changes sign in each direction.",
      expectedOutcome:
        "On the way up x stays on the upper branch until a passes 2, then drops to the lower branch, changing sign near a = 2.15; on the way down it stays low until a passes -2 and changes sign near a = -2.15. Between the thresholds the two passes trace different curves, so the plot is a closed loop. The overshoot past ±2 is ramp lag: with only 2000 steps per direction the sign changes move out to about ±2.65.",
      hint: "Reuse the last x as the start of the next step. The state needs time to leave a branch that has just ended, so a slower ramp brings the jumps closer to ±2.",
      conceptsExplored: ["adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "See what sets the threshold. Replace 3x by kx, so dx/dt = kx - x^3 - a, where k > 0 measures how strongly competence reinforces itself. Find the upper fold location and the collapse threshold as functions of k, and evaluate the threshold at k = 0.75, 3 and 12.",
      expectedOutcome:
        "The slope k - 3x^2 vanishes at x = sqrt(k/3), where kx - x^3 = 2 (k/3)^(3/2). The collapse threshold is therefore 2 (k/3)^(3/2): 0.25 at k = 0.75, 2 at k = 3 and 16 at k = 12. In the toy the threshold is a property of the whole loop, not a fixed number attached to the tool.",
      hint: "At x = sqrt(k/3), kx - x^3 = x (k - x^2) = x (2k/3).",
      conceptsExplored: ["adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Map the toy back to the paper. In two or three sentences, state which features of your loop the paper reports for its own competence-reliance model, what it says sets the collapse threshold, and which further case it describes that the toy does not contain.",
      expectedOutcome:
        "The paper (arXiv 2607.18460, 2026) finds its model bistable: above a critical tool availability the competent state is destroyed and competence collapses toward a low dependent floor, and lowering availability does not reverse the collapse until a far lower threshold. Its collapse threshold depends jointly on the competence a user brings to a task and on the tool's transparency. It adds a case with an uncertain goal, in which a tool can cause agency itself to transfer to the tool, irreversibly, and it reports testing the model against several independent data sets.",
      hint: "Steps 3 and 4 are the collapse and the lower recovery threshold; step 6 is the toy's stand-in for a threshold that depends on more than the tool.",
      conceptsExplored: ["adaptive-systems-tool-reliance-bistability"],
    },
  ],
};
