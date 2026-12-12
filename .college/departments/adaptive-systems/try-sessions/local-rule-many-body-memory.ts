/**
 * Local Rule Many-Body Memory try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/local-rule-many-body-memory
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const localRuleManyBodyMemorySession: TrySessionDefinition = {
  id: "adaptive-systems-local-rule-many-body-memory-first-steps",
  title: "Many-Body Memory: Erasing Errors with Only Local Votes",
  description:
    "You compare majority-vote rules on small islands of wrong cells, then add noise, to see why some local rules forget and Toom's rule remembers. The last step places these textbook cases in the wider landscape of 2D memories mapped in arXiv 2508.15726.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "On a ring of 0s, update every cell at once to the majority of itself and its two neighbours. Flip one cell to 1 and run the rule; then flip two adjacent cells to 1 and run it again.",
      expectedOutcome:
        "A single 1 has only one vote for 1 among three and is erased in one step. Each of two adjacent 1s has two votes for 1, itself and its partner, so the pair is frozen forever: one-dimensional majority voting cannot remove an island of width 2 or more.",
      hint: "Count votes for each island cell and for each 0 beside it; a 0 next to the pair sees only one 1 in its window.",
      conceptsExplored: ["adaptive-systems-local-rule-many-body-memory"],
    },
    {
      instruction:
        "Move to a 2D lattice of 0s with the symmetric five-cell majority: a cell takes the majority of itself and its north, south, east and west neighbours. Plant a 2x2 island of 1s and apply one update.",
      expectedOutcome:
        "Each island cell has itself plus two island neighbours, 3 of 5 votes for 1, and stays 1; each outside cell touches at most one island cell, 1 of 5, and stays 0. The island is a fixed point, a permanent error, and every larger square island is frozen the same way.",
      hint: "Diagonal cells are not in the five-cell window, so no outside cell ever sees two island cells.",
      conceptsExplored: ["adaptive-systems-local-rule-many-body-memory"],
    },
    {
      instruction:
        "Now use Toom's rule: a cell takes the majority of itself, its north neighbour and its east neighbour. Label the island cells (0,0), (0,1), (1,0), (1,1), with row numbers increasing southward, and track the island step by step. Then time larger L by L islands.",
      expectedOutcome:
        "The north-east corner (0,1) falls first, leaving (0,0), (1,0), (1,1); next only the south-west cell (1,0) remains; then nothing: erased in 3 steps. An L by L island takes 2L - 1 steps (1, 3, 5, 7 for L = 1 to 4), so the time to erase an error grows only linearly with its size.",
      hint: "An outside 0 becomes 1 only if its north and east neighbours are both 1, which never happens here; island cells on the north or east edge lose a vote.",
      conceptsExplored: ["adaptive-systems-local-rule-many-body-memory"],
    },
    {
      instruction:
        "Add noise. On a 32 by 32 torus that starts all 0, apply each synchronous update and then set every cell to 1 with probability p = 0.05, a noise biased toward the wrong state. Run 2000 steps with Toom's rule and with the symmetric five-cell majority, recording the fraction of 1s after each noise step.",
      expectedOutcome:
        "Under Toom's rule the fraction of 1s averages about 0.065 and stays well below 0.15 for all 2000 steps: the initial 0 is remembered. Under symmetric majority the lattice is overrun and reaches all 1s well before step 2000, often between steps 500 and 1000. Toom's theorem says that for small enough noise his rule keeps the initial state even when the noise is biased.",
      hint: "Use np.roll for the north and east neighbours; changing the random seed moves the step at which symmetric majority is overrun, but Toom's lattice stays mostly 0 in every run.",
      conceptsExplored: ["adaptive-systems-local-rule-many-body-memory","adaptive-systems-conformity-induced-ergodicity-breaking"],
    },
    {
      instruction:
        "Look at noise from the other side. Under the symmetric five-cell majority, take the frozen 2x2 island and let one noise event remove its cell (0,1). Run the noiseless rule from the resulting L-shaped island.",
      expectedOutcome:
        "The L-shape (0,0), (1,0), (1,1) loses its two end cells, each now at 2 of 5 votes, leaving the corner (1,0); that single cell has 1 of 5 votes and vanishes on the next step. One flip unfroze an error the noiseless rule would have kept forever, so noise can help a rule clear errors as well as create them.",
      hint: "The corner cell keeps 3 votes for one step because both arms still touch it; once the arms are gone it stands alone.",
      conceptsExplored: ["adaptive-systems-local-rule-many-body-memory"],
    },
    {
      instruction:
        "Connect to the paper: state what Pajouheshgar, Bhardwaj, Selub and Lake found about two-dimensional memories, and relate two of the findings to what you saw in steps 3 and 5.",
      expectedOutcome:
        "Combining rigorous proofs and machine learning methods, they show the landscape of 2D memories is quite vast: memories that correct errors in ways qualitatively distinct from Toom's rule, have ordered phases stabilized by fluctuations, and preserve information only in the presence of noise (arXiv 2508.15726, 2025). Step 3 is one error-correcting mechanism among many, and step 5 shows that noise can do useful work, which makes a memory that needs noise less paradoxical than it sounds.",
      hint: "Robustness belongs to the whole local rule under noise, not to any single cell; contrast the mean-field consensus of conformity-induced ergodicity breaking and the forgetting that filter stability asks for.",
      conceptsExplored: ["adaptive-systems-local-rule-many-body-memory","adaptive-systems-conformity-induced-ergodicity-breaking","adaptive-systems-nonlinear-filter-stability-duality"],
    },
  ],
};
