/**
 * Dynamically Constructed Predictability try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/dynamically-constructed-predictability
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const dynamicallyConstructedPredictabilitySession: TrySessionDefinition = {
  id: "adaptive-systems-dynamically-constructed-predictability-first-steps",
  title: "Dynamically Constructed Predictability: Reading a Fate from a Winding Number",
  description:
    "Use a three-state cyclic automaton on a small ring to see two starts with identical state counts reach different fates, find the collective variable that tells them apart, and see when such a variable is not yet defined. The automaton is this session's illustration of the idea in the paper (arXiv 2604.01088, 2026), not the paper's model.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Set up the illustration. Six cells sit on a ring, each in state 0, 1 or 2. At every step, all cells at once, a cell in state s moves to s+1 (mod 3) if at least one of its two neighbours is in state s+1 (mod 3); otherwise it stays. Apply one step to ring A = 0,0,1,1,2,2.",
      expectedOutcome:
        "The result is 0,1,1,2,2,0: the same pattern shifted one cell to the left. Every later step shifts it again, so ring A carries a travelling wave that returns to its starting arrangement after 6 steps and never stops.",
      hint: "Only the second, fourth and sixth cells have a neighbour one state ahead; the last cell sees the first cell across the ring closure.",
      conceptsExplored: ["adaptive-systems-dynamically-constructed-predictability","math-ultradiscretisation-cellular-automata"],
    },
    {
      instruction:
        "Apply the same rule to ring B = 0,1,2,2,1,0 until it stops changing.",
      expectedOutcome:
        "After one step B becomes 1,2,2,2,2,1 and after two steps 2,2,2,2,2,2, which never changes again. Ring B ends static.",
      hint: "In the first step the two 2s have no neighbour in state 0, so they stay; every other cell advances.",
      conceptsExplored: ["adaptive-systems-dynamically-constructed-predictability"],
    },
    {
      instruction:
        "Compare what a simple statistic says about the two starts: count how many cells are in each state in A and in B.",
      expectedOutcome:
        "Both rings have two cells in state 0, two in state 1 and two in state 2. The counts are identical, yet A waves forever and B freezes, so no predictor that sees only state counts can do better than guess between these two fates.",
      hint: "The fate depends on the order of states around the ring, which a count discards.",
      conceptsExplored: ["adaptive-systems-dynamically-constructed-predictability"],
    },
    {
      instruction:
        "Compute a collective variable. Going once around the ring, write each neighbour difference wrapped to -1, 0 or +1 (a difference of 2 counts as -1, of -2 as +1), add them, and divide by 3. Do this for A and B.",
      expectedOutcome:
        "For A the differences are 0,+1,0,+1,0,+1, sum 3, winding number 1. For B they are +1,+1,0,-1,-1,0, sum 0, winding number 0. The winding number separates the travelling fate from the static one where the counts could not.",
      hint: "Include the closing step from the last cell back to the first: 2 to 0 is +1 for A and 0 to 0 is 0 for B.",
      conceptsExplored: ["adaptive-systems-dynamically-constructed-predictability","adaptive-systems-koopman-generator-edmd-approximation"],
    },
    {
      instruction:
        "See when the variable does not exist yet. With four states 0,1,2,3 on a cycle, a neighbour difference of 2 is halfway round and has no sign. For the disordered ring 0,2,1,3, list the four differences and the winding numbers you get from each choice of sign.",
      expectedOutcome:
        "The differences are 2 (no sign), -1, 2 (no sign), +1. Choosing signs gives sums of 4, 0, 0 or -4, so the winding number could be +1, 0 or -1: it is undefined. A disordered state need not carry the variable that would make its fate legible.",
      hint: "A winding number needs every neighbouring pair to differ by less than half a turn; the dynamics must first remove the halfway jumps.",
      conceptsExplored: ["adaptive-systems-dynamically-constructed-predictability"],
    },
    {
      instruction:
        "Contrast with chaos. In one or two sentences, say how forecast skill changes with time in a chaotic system and how it changed with time in this session's picture.",
      expectedOutcome:
        "In a chaotic flow a forecast starts good and degrades as nearby states diverge. Here nothing diverges; the forecast starts uninformative because the deciding variable is hidden or undefined, and it improves once ordering makes that variable well defined and stable.",
      hint: "Ask in which direction along the time axis information about the fate becomes easier to read.",
      conceptsExplored: ["adaptive-systems-dynamically-constructed-predictability","adaptive-systems-lorenz-predictability-limit"],
    },
    {
      instruction:
        "Connect to the paper. State what its machine-learning models achieved from initial configurations, which entities its geometric recoding revealed, and how predictability developed for each of the three fates.",
      expectedOutcome:
        "Machine-learning models did no better than randomly guessing fates from initial configurations, although those configurations fixed each fate. Recoding cell states geometrically revealed vortices, non-contractible-loop strings and a winding field. As the winding field self-organized, static and rectilinear-wave fates became progressively predictable, whereas spiral-wave fate became accurately predictable only near wave formation.",
      hint: "The paper's lattices are two-dimensional and its entities self-organize from disorder; the ring only shows why a winding variable can decide a fate.",
      conceptsExplored: ["adaptive-systems-dynamically-constructed-predictability"],
    },
  ],
};
