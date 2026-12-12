/**
 * Computation as System-Machine Map try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/computation-as-system-machine-map
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const computationAsSystemMachineMapSession: TrySessionDefinition = {
  id: "logic-computation-as-system-machine-map-first-steps",
  title: "Reading a Machine Off a System",
  description:
    "Check by hand when a decoding map makes a small dynamical system run an abstract machine, see how the choice of map changes the computation, and see why the map must hold on every state rather than one observed run.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the system with states 0, 1, 2, 3 and dynamics f(s) = (s + 1) mod 4, and the toggle machine with states E and O, where step(E) = O and step(O) = E. Use the decoding dec(s) = E for even s and O for odd s. For each s, compare dec(f(s)) with step(dec(s)).",
      expectedOutcome:
        "All four checks pass: s=0 gives dec(1)=O and step(E)=O; s=1 gives dec(2)=E and step(O)=E; s=2 gives dec(3)=O and step(E)=O; s=3 gives dec(0)=E and step(O)=E. Under this decoding the 4-cycle implements the toggle machine.",
      hint: "The square commutes when going along the system then decoding lands on the same machine state as decoding then going along the machine.",
      conceptsExplored: ["logic-computation-as-system-machine-map"],
    },
    {
      instruction:
        "Keep the same system and machine but use the decoding dec'(0) = dec'(1) = E and dec'(2) = dec'(3) = O. Run the same four checks and find which states fail.",
      expectedOutcome:
        "Two checks fail and two pass. s=0 fails (dec'(1)=E but step(E)=O) and s=2 fails (dec'(3)=O but step(O)=E); s=1 and s=3 pass. States 0 and 1 share the label E yet move to states labelled E and O, so this grouping defines no machine dynamics at all.",
      hint: "A grouping of system states can stand for machine states only if every state in a group moves into one and the same group.",
      conceptsExplored: ["logic-computation-as-system-machine-map","logic-local-completeness-abstract-interpretation"],
    },
    {
      instruction:
        "Count systematically. There are 2^4 = 16 ways to label the four states with E or O. How many of them commute with f and the toggle? Then list the 7 ways to split {0,1,2,3} into two non-empty blocks and find which splits are consistent, meaning every block moves into a single block under f.",
      expectedOutcome:
        "Exactly 2 of the 16 labellings commute: E,O,E,O and its swap O,E,O,E, since fixing dec(0) forces every other label. Of the 7 two-block splits only {0,2} | {1,3} is consistent; the four singleton splits and {0,1} | {2,3} and {0,3} | {1,2} all send some block into both blocks.",
      hint: "Going once around the 4-cycle applies the toggle four times, which returns to the start label, so the forced labelling never contradicts itself.",
      conceptsExplored: ["logic-computation-as-system-machine-map"],
    },
    {
      instruction:
        "Now fix one physical device and vary the reading. A gate has two input wires and one output wire, each at high (H) or low (L) voltage, and its output is H only when both inputs are H. Write its truth table under the reading H = 1, L = 0, and again under the reading H = 0, L = 1. Name the connective each table computes.",
      expectedOutcome:
        "Under H = 1 the output is 1 only for inputs (1,1), which is AND. Under H = 0 the output is 0 only when both inputs are 0, so it is 1 whenever at least one input is 1, which is OR. One unchanged physical behaviour computes two different connectives under two maps.",
      hint: "Swapping which voltage counts as 1 negates every input and the output, and by De Morgan the negation of AND applied to negated inputs is OR.",
      conceptsExplored: ["logic-computation-as-system-machine-map","log-logical-connectives"],
    },
    {
      instruction:
        "Test a gerrymandered reading. Take the three-state cycle machine A -> B -> C -> A and label the 4-cycle along its run from 0: dec(0) = A, dec(1) = B, dec(2) = C, dec(3) = A. Check the square at s = 0, 1, 2, the steps actually taken in a three-step run, and then at s = 3.",
      expectedOutcome:
        "The checks at s=0, 1, 2 pass (dec(1)=B=step(A), dec(2)=C=step(B), dec(3)=A=step(C)), but s=3 fails: dec(f(3)) = dec(0) = A while step(dec(3)) = step(A) = B. A labelling fitted to one run matches that run, and only the requirement on every state exposes it.",
      hint: "Any trajectory through T distinct states can be labelled to match any run of T - 1 machine steps, so matching one observed run alone makes the notion of computing trivial.",
      conceptsExplored: ["logic-computation-as-system-machine-map","adaptive-systems-graded-information-processing-capacity"],
    },
    {
      instruction:
        "Connect to the paper. Wolpert and Korbel (arXiv 2509.15855, 2025) define the computation a dynamical system performs in terms of maps between that system's evolution and the evolution of an abstract computational machine, and contrast designed computers, where input, output and intermediate logical variables are identified by construction, with naturally occurring computers such as the brain. For the gate of step 4, say what its designer supplies and what someone studying an unlabelled natural system has to do instead.",
      expectedOutcome:
        "The designer's convention fixes which wires are inputs and output and that H reads as 1, so the gate computes AND by construction. Facing an unlabelled system, one must search for maps between its evolution and a machine's evolution: step 4 shows that different maps yield different computations, while steps 3 and 5 show that requiring the square on every state prunes the candidates (1 consistent split of 7) and rules out labels fitted to a single run.",
      hint: "The abstract also notes that some examples from the literature do not fully fall within the framework, and it briefly discusses uncomputability in dynamical systems and how to quantify the value of computation in naturally occurring computers.",
      conceptsExplored: ["logic-computation-as-system-machine-map","logic-formalization-proof-transfer-gap","elec-landauer-erasure-bound"],
    },
  ],
};
