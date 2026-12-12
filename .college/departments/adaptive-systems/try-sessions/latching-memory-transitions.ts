/**
 * Latching Memory Transitions try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/latching-memory-transitions
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const latchingMemoryTransitionsSession: TrySessionDefinition = {
  id: "adaptive-systems-latching-memory-transitions-first-steps",
  title: "Latching Memory Transitions: What Lets a Memory Hand Off to the Next",
  description:
    "Count by hand how two stored memories share units, first with binary units and then with three-state Potts units, to see which representation lets a unit belong to two memories in different states and why the overlap between them must fall in a limited range for a structured hop. The toy patterns and the adaptation rule are this session's illustration; the phase diagram is the cited paper's (arXiv 2611.16999).",
  estimatedMinutes: 18,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take binary units (S = 1, a single active state). Over 8 units, memory A has units 1 to 4 active and memory B has units 3 to 6 active. Count the units active in both memories, and among them the units whose active state differs between A and B.",
      expectedOutcome:
        "Units 3 and 4 are active in both, an overlap of 2 of the 4 active units (0.5). Both are in the same state in A and B, because a binary unit has only one active state, so the count of shared units in different states is 0, and with S = 1 it is 0 for every pair of memories.",
      hint: "With one active state, being active in both memories already fixes the state in both.",
      conceptsExplored: ["adaptive-systems-latching-memory-transitions","adaptive-systems-hopfield-potential-game-equivalence"],
    },
    {
      instruction:
        "Give each unit S = 3 active states, labelled a, b and c, plus the inactive state. Memory A assigns units 1 to 4 the states (a, b, c, a); memory B assigns units 3 to 6 the states (c, b, a, c). Repeat the count.",
      expectedOutcome:
        "Units 3 and 4 are again active in both. Unit 3 is in state c in both memories, while unit 4 is in a in A and b in B. So one shared unit is in the same state and one is active in both memories in different states, a category binary units cannot provide.",
      hint: "Line the two patterns up unit by unit: A gives unit 3 = c and unit 4 = a; B gives unit 3 = c and unit 4 = b.",
      conceptsExplored: ["adaptive-systems-latching-memory-transitions"],
    },
    {
      instruction:
        "As this session's toy assumption, let adaptation be specific to the state a unit is in: while A is active, each active unit's threshold for its current state slowly rises. For the two shared units of step 2, say whether B needs them in a state that has been fatigued.",
      expectedOutcome:
        "Unit 3 is needed by B in state c, the state it was fatigued in during A. Unit 4 was fatigued in state a, but B needs it in state b, which has not adapted, so adaptation pushes unit 4 out of A's pattern while leaving B's state for it fresh. In the binary case every shared unit stays in the one state it was fatigued in.",
      hint: "Fatigue in one state says nothing, in this toy, about the unit's other states.",
      conceptsExplored: ["adaptive-systems-latching-memory-transitions"],
    },
    {
      instruction:
        "For random patterns in which a shared active unit takes each of its S states with equal probability, independently in the two memories, compute the probability that it is in different states in the two memories, for S = 1, 2, 3 and 5.",
      expectedOutcome:
        "The probability is (S - 1)/S: 0 for S = 1, 0.5 for S = 2, about 0.67 for S = 3 and 0.8 for S = 5. Only S > 1 supplies units that join two memories in different states, matching the paper's statement that with S=1 no unit can be active in both memories but in different Potts states, which strongly suppresses the structured transitions that exist for S>1.",
      hint: "The two states agree with probability 1/S.",
      conceptsExplored: ["adaptive-systems-latching-memory-transitions"],
    },
    {
      instruction:
        "Vary the overlap. With 4 active units per memory, the number of shared active units runs from 0 to 4; at the top end, let the shared units also be in the same states in both memories. Argue which ends of this range cannot give a structured hop from A to B.",
      expectedOutcome:
        "With 0 shared units nothing in A favours B over any other stored memory, so a hop to B cannot be structured; with all 4 units shared in the same states, A and B are one pattern and there is nowhere to go. The toy rules out both ends of the range, in line with the paper's finding that transitions only occur within certain ranges of the overlap between the two memories, so adaptation alone is not sufficient.",
      hint: "Overlap is what ties B to A; too little gives no tie, too much gives no difference.",
      conceptsExplored: ["adaptive-systems-latching-memory-transitions"],
    },
    {
      instruction:
        "Connect to the paper and to attractor formation. State what the effective drive term distinguishes in the finite-load regime, what latching does in the extensive-load regime, and how this differs from attractor bifurcation memory formation.",
      expectedOutcome:
        "In the finite-load regime the sign and temporal evolution of an effective drive term distinguish high-latching (structured), low-latching (random) and non-latching regimes; in the extensive-load regime latching trajectories change the effective timescale of the memory kernel (arXiv 2611.16999). Attractor bifurcation memory formation explains how learning creates and destroys attractors, while latching takes them as given and asks how activity moves between them.",
      hint: "One concept is about building the landscape, the other about travelling across it.",
      conceptsExplored: ["adaptive-systems-latching-memory-transitions","adaptive-systems-attractor-bifurcation-memory-formation"],
    },
  ],
};
