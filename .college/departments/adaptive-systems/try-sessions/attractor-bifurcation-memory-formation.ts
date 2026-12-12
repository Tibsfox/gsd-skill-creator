/**
 * Attractor Bifurcation Memory Formation try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/attractor-bifurcation-memory-formation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const attractorBifurcationMemoryFormationSession: TrySessionDefinition = {
  id: "adaptive-systems-attractor-bifurcation-memory-formation-first-steps",
  title: "Memories Are Born and Lost at Bifurcations",
  description:
    "Follow one self-coupled neuron while learning changes its weight and its bias: a pitchfork creates two memories, and a saddle-node removes one of them all at once. The one-neuron numbers are a toy for the mechanism analysed in arXiv 2508.10765.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take one neuron with state x obeying dx/dt = -x + tanh(w x), where w is its self-coupling. For w = 0.5, find the fixed points and decide stability from the slope of the right-hand side, -1 + w * (1 - tanh(w x)^2), at each one.",
      expectedOutcome:
        "The only fixed point is x = 0, with slope -1 + 0.5 = -0.5, so it is stable. Every starting state decays to 0: the network has a single attractor and stores nothing.",
      hint: "A fixed point needs x = tanh(w x). For w below 1 the curve tanh(w x) lies below the line y = x for every positive x, and above it for every negative x.",
      conceptsExplored: ["adaptive-systems-attractor-bifurcation-memory-formation"],
    },
    {
      instruction:
        "Let a stimulus hold the neuron at x = 1 while a Hebbian rule dw/dt = 0.1 * x^2 acts, starting from w = 0.5. Find the time at which w reaches 1 and the time at which it reaches 2. Then remove the stimulus at w = 2 and find the fixed points and their slopes.",
      expectedOutcome:
        "w(t) = 0.5 + 0.1 t reaches 1 at t = 5 and 2 at t = 15. At w = 2 there are three fixed points: x = 0 with slope +1, now unstable, and x = +0.957 and x = -0.957 with slope -0.834, both stable. At w = 1 the origin lost stability and two attractors were born from it: a pitchfork bifurcation.",
      hint: "Solve x = tanh(2x) by iterating x -> tanh(2x) from x = 1. At a fixed point tanh(w x) = x, so the slope is -1 + w * (1 - x^2).",
      conceptsExplored: ["adaptive-systems-attractor-bifurcation-memory-formation","adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "At w = 2, decide where a state starting at x = 0.2 ends up, and where one starting at x = -0.2 ends up. Name the set of starting states that reach each attractor and the point that separates the two sets.",
      expectedOutcome:
        "x = 0.2 goes to +0.957 and x = -0.2 goes to -0.957. The basin of the positive attractor is every x > 0 and that of the negative attractor every x < 0; the boundary is the unstable fixed point x = 0. Two categories of input are now represented by two basins.",
      hint: "In one dimension a state moves in the direction of the sign of -x + tanh(2x) and cannot cross a fixed point.",
      conceptsExplored: ["adaptive-systems-attractor-bifurcation-memory-formation"],
    },
    {
      instruction:
        "Further learning adds a constant input b, so dx/dt = -x + tanh(2x + b). Two fixed points merge where the slope -1 + 2 * (1 - x^2) is zero. Find those x values, and the value of b at which the negative attractor merges with the unstable point.",
      expectedOutcome:
        "The slope is zero at x^2 = 1/2, x = +0.707 or -0.707. Putting x = -0.707 into x = tanh(2x + b) gives b = atanh(-0.707) + 1.414 = -0.881 + 1.414 = 0.533. For b above 0.533 the negative attractor and the unstable point no longer exist: a saddle-node bifurcation. By symmetry the positive attractor is lost below b = -0.533.",
      hint: "From x = tanh(2x + b), b = atanh(x) - 2x; atanh(0.707) = 0.881.",
      conceptsExplored: ["adaptive-systems-attractor-bifurcation-memory-formation","adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Track the old memory at negative x as b grows through 0, 0.5 and 0.6. For each value find the negative attractor, if there is one, and the basin boundary, and say where a state resting on the old memory goes.",
      expectedOutcome:
        "b = 0: attractor -0.957, boundary 0. b = 0.5: attractor -0.802, boundary -0.585, so the memory has moved a little and its basin has shrunk to x < -0.585. b = 0.6: one fixed point remains, x = +0.989, and a state that rested on the old memory moves all the way to it. Between b = 0.5 and b = 0.6 the memory does not fade; it ceases to exist.",
      hint: "Find roots of tanh(2x + b) - x by bisection: for b = 0.5 look in [-1, -0.7], in [-0.7, -0.3] and in [0, 1.5]; for b = 0.6 only the last interval has a root.",
      conceptsExplored: ["adaptive-systems-attractor-bifurcation-memory-formation"],
    },
    {
      instruction:
        "Run step 5 backwards: lower b from 0.6 to 0.5. Describe what appears, and state in one sentence why creating a memory and destroying a memory are the same event read in opposite directions.",
      expectedOutcome:
        "Crossing b = 0.533 downward, a stable fixed point and an unstable one appear together near x = -0.707 and separate, to -0.802 and -0.585 at b = 0.5. The new attractor arrives with its own basin, bounded by the unstable point born with it. A saddle-node crossed one way creates an attractor and crossed the other way destroys one, so which you see depends only on the direction in which learning moves the parameters.",
      hint: "The fold has no preferred direction; only the path of the parameters has one.",
      conceptsExplored: ["adaptive-systems-attractor-bifurcation-memory-formation"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2508.10765 and match its statements to your steps. Note what changes when the single neuron becomes a network.",
      expectedOutcome:
        "You state that in an 81-neuron Hopfield network undergoing Hebbian learning the applied stimuli induce a pitchfork and then a cascade of saddle-node bifurcations creating new attractors with their basins that can code true or spurious memories, and an abrupt disappearance of old memories (catastrophic forgetting). Step 2 is the pitchfork, steps 4 to 6 the saddle-nodes. In the network the basin boundaries are the stable manifolds of new saddles, where your toy has a single unstable point, and the authors describe their strategy as applicable to recurrent ANNs of any form.",
      hint: "In one dimension the unstable fixed point plays the part of the saddle, and the point itself plays the part of its stable manifold.",
      conceptsExplored: ["adaptive-systems-attractor-bifurcation-memory-formation","adaptive-systems-lyapunov-gradient-stability"],
    },
  ],
};
