/**
 * Guess-Guided Test Ordering try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/guess-guided-test-ordering
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const guessGuidedTestOrderingSession: TrySessionDefinition = {
  id: "data-science-guess-guided-test-ordering-first-steps",
  title: "Let the Guess Order the Tests, Never Decide Them",
  description:
    "Run PC by hand on a small chain, count how finite-sample errors grow with the number of tests, and see why a guess that only reorders tests cannot break correctness while a guess imposed as a constraint can.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take three variables generated as a chain X -> Y -> Z. List the conditional independences that hold, then run PC by hand: start from the complete undirected graph, test each pair marginally, then each remaining pair given the third variable. Which edges survive, and how far can they be oriented?",
      expectedOutcome:
        "Only X independent of Z given Y holds; every pair is marginally dependent. PC starts with 3 edges, keeps all of them after the marginal tests, removes X - Z after the test given Y, and ends with the skeleton X - Y - Z. Y is in the separating set, so there is no collider and the edges stay unoriented: the chain, the reverse chain and the fork X <- Y -> Z form one equivalence class of 3 graphs.",
      hint: "A collider X -> Y <- Z gives the opposite pattern: X and Z independent marginally but dependent given Y.",
      conceptsExplored: ["data-science-guess-guided-test-ordering","data-science-d-separation"],
    },
    {
      instruction:
        "With 10 variables, how many edges does the complete starting graph have? Suppose a true edge is tested against k conditioning sets and each test, independently, wrongly reports independence with probability 0.1. Compute the chance the true edge survives for k = 1, 4 and 8.",
      expectedOutcome:
        "The starting graph has 10 x 9 / 2 = 45 edges. The true edge survives with probability 0.9, 0.9^4 = 0.6561 and 0.9^8, about 0.430. The more tests a true edge faces, the more likely one finite-sample error deletes it, so which tests run matters even though with a perfect oracle it would not.",
      hint: "One wrong report of independence is enough to delete an edge for good.",
      conceptsExplored: ["data-science-guess-guided-test-ordering","data-hypothesis-testing"],
    },
    {
      instruction:
        "Suppose an edge X - W is truly absent and a guess says so, naming Y as the separating variable. Compare running the test of X and W given Y first with working through other conditioning sets first. Why can removing false edges early help the true edges?",
      expectedOutcome:
        "If the right test comes first and accepts independence, the false edge is gone after one test. While it stays, W remains among X's neighbours and enlarges the pool of conditioning sets PC must try for X's other edges. Removing it early shrinks those pools, so true edges face fewer tests and, by step 2, survive more often.",
      hint: "PC conditions only on current neighbours of an edge's endpoints. This scheduling story is an illustration, not the paper's algorithm.",
      conceptsExplored: ["data-science-guess-guided-test-ordering"],
    },
    {
      instruction:
        "Now let the guess be wrong: it calls a true edge absent and names a wrong separating variable. With a perfect independence oracle, does the wrong guess change PC's output? With finite samples, what is the most it can change?",
      expectedOutcome:
        "With an oracle every verdict is correct, so the edge is kept whichever tests run first and the output equals PC's; the guess changed only the order. With finite samples a wrong guess can only schedule tests less well, because no edge is ever kept or deleted except by a test verdict. That is why correctness does not depend on guess quality.",
      hint: "Separate the two questions: what the procedure converges to, and how quickly it gets there.",
      conceptsExplored: ["data-science-guess-guided-test-ordering","data-science-causal-graph-confidence-regions"],
    },
    {
      instruction:
        "Suppose instead the expert's guesses were imposed as hard constraints: forbid every pair the expert calls non-adjacent and keep every pair it calls adjacent. With 45 pairs and an expert right on 90% of them, how many pair decisions are wrong on average, and does more data fix them?",
      expectedOutcome:
        "45 x 0.1 = 4.5 pairs are forced wrong on average, and because constraints bypass the tests no sample size corrects them, so the procedure is no longer consistent. Ordering the tests by the same guesses leaves every decision with the data.",
      hint: "A constraint fixes a pair before any test is run; an ordering only says which test to run next.",
      conceptsExplored: ["data-science-guess-guided-test-ordering","data-science-prediction-powered-inference"],
    },
    {
      instruction:
        "Connect the exercise to the paper. State how Guess2Graph uses expert guesses, name its two instantiations, and say what is proved for each and what is observed empirically.",
      expectedOutcome:
        "Hiremath and coauthors use expert guesses to guide the sequence of statistical tests rather than replacing them, which maintains statistical consistency. PC-Guess augments the PC algorithm and gPC-Guess is a learning-augmented variant; both preserve correctness regardless of expert error, and gPC-Guess provably outperforms its non-augmented counterpart in finite samples when experts are \"better than random.\" Empirically both show monotonic improvement with expert accuracy, with gPC-Guess achieving significantly stronger gains.",
      hint: "The abstract notes that guarantees for existing methods require perfect predictions or uncertainty estimates; this is the gap the framework closes.",
      conceptsExplored: ["data-science-guess-guided-test-ordering","data-science-causal-graph-confidence-regions"],
    },
  ],
};
