/**
 * Causal SDE Sigma-Separation try-session (July-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/causal-sde-sigma-separation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const causalSdeSigmaSeparationSession: TrySessionDefinition = {
  id: "data-science-causal-sde-sigma-separation-first-steps",
  title: "Sigma-Separation: Reading Independence Off a Causal Graph With Feedback",
  description:
    "Draw the causal graph of a small system of stochastic differential equations, see d-separation assert an independence that the general criterion does not license once a feedback loop appears, and apply the sigma-separation rule. Pencil and paper is enough.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with two processes: dX1 = -X1 dt + dW1 and dX2 = (X1 - X2) dt + dW2, with independent Brownian motions W1 and W2. Draw one node per process and an arrow j -> i whenever process j appears in the equation for a different process i. How many arrows are there, and is there a directed path from X2 back to X1?",
      expectedOutcome:
        "One arrow, X1 -> X2, because X1 appears in the equation for X2 and X2 does not appear in the equation for X1. There is no directed path from X2 to X1, the graph has no cycle, and each node is its own strongly connected component (2 components).",
      hint: "Read each equation as a recipe: the processes on its right-hand side are the parents of the process on its left.",
      conceptsExplored: ["data-science-causal-sde-sigma-separation"],
    },
    {
      instruction:
        "Now take four processes. X1 and X2 are each driven only by their own noise. The equation for X3 involves X1 and X4; the equation for X4 involves X2 and X3; make no assumption about how the noise enters these two equations. Draw the graph, count the arrows, and list the strongly connected components (maximal sets of nodes that can all reach each other along arrows).",
      expectedOutcome:
        "Four arrows: X1 -> X3, X4 -> X3, X2 -> X4 and X3 -> X4. X3 and X4 point at each other, so the graph is cyclic. There are 3 strongly connected components: {X1}, {X2} and the feedback loop {X3, X4}.",
      hint: "A two-node loop X3 -> X4 -> X3 is the smallest possible cycle; a node with no way back to itself is a component on its own.",
      conceptsExplored: ["data-science-causal-sde-sigma-separation"],
    },
    {
      instruction:
        "Apply ordinary d-separation rules to X1 and X2 in this graph, even though it is cyclic. There are two paths: (a) X1 -> X3 -> X4 <- X2 and (b) X1 -> X3 <- X4 <- X2. Decide whether each path is blocked given the empty set, and then given {X3, X4}.",
      expectedOutcome:
        "Given the empty set both paths are blocked by an unconditioned collider (X4 on path a, X3 on path b), so X1 and X2 are separated. Given {X3, X4}, path (a) is blocked by the conditioned non-collider X3 and path (b) by the conditioned non-collider X4, so d-separation would also assert that X1 and X2 are independent given X3 and X4.",
      hint: "A collider has both arrows pointing into it. A conditioned collider opens a path; a conditioned chain or fork node closes it.",
      conceptsExplored: ["data-science-causal-sde-sigma-separation","data-science-d-separation"],
    },
    {
      instruction:
        "Redo the conditional check with the sigma-separation rule: a conditioned non-collider blocks a path only if, along that path, it points to a node in a different strongly connected component. Colliders are treated exactly as before. Is X1 sigma-separated from X2 given {X3, X4}?",
      expectedOutcome:
        "No. On path (a) the non-collider X3 points to X4, which lies in the same component {X3, X4}, so it does not block, and the collider X4 is conditioned, so it is open: path (a) is sigma-open. Path (b) is sigma-open for the same reason with the roles of X3 and X4 swapped. Sigma-separation therefore makes no independence claim here, while it agrees with d-separation that X1 and X2 are separated given the empty set. Whether the extra claim from step 3 can be trusted depends on the class of system, not on the graph alone.",
      hint: "Conditioning on a node inside a feedback loop need not cut the flow around the loop in general; the loop is treated as one unit. In a graph without cycles every component is a single node, so the extra requirement is always met and the two criteria agree.",
      conceptsExplored: ["data-science-causal-sde-sigma-separation","data-science-d-separation"],
    },
    {
      instruction:
        "Show that sigma-separation is not vacuous on cyclic graphs. Add a fifth process X5 whose equation involves only X4 (arrow X4 -> X5). List the paths between X1 and X5 and check whether each is sigma-blocked given {X4}.",
      expectedOutcome:
        "There are two paths: X1 -> X3 -> X4 -> X5 and X1 -> X3 <- X4 -> X5. On both, X4 is a conditioned non-collider that points to X5, and X5 is in a different component from X4, so both paths are sigma-blocked. X1 is sigma-separated from X5 given X4. For a system that meets the solvability conditions, the sigma-separation Markov property then says the path of X1 is conditionally independent of the path of X5 given the path of X4.",
      hint: "On the second path X3 is a collider, but it is an ancestor of the conditioned node X4, so it is open; the block comes from X4 pointing out of the loop to X5.",
      conceptsExplored: ["data-science-causal-sde-sigma-separation","data-science-d-separation"],
    },
    {
      instruction:
        "Return to the four-process graph and use it for causal questions. For each ordered pair of distinct processes (i, j), decide whether a directed path runs from i to j. How many of the 12 ordered pairs have no directed path, and which are they?",
      expectedOutcome:
        "Six pairs have a directed path: X1 to X3, X1 to X4, X2 to X3, X2 to X4, X3 to X4 and X4 to X3. The other six have none: X1 to X2, X2 to X1, X3 to X1, X3 to X2, X4 to X1 and X4 to X2. For those six the graph rules out a causal effect; for example, intervening on X1 leaves the law of X2 unchanged, so its interventional and observational laws coincide.",
      hint: "The implication runs one way only: no directed path means no causal effect, but a directed path does not by itself prove that an effect is present.",
      conceptsExplored: ["data-science-causal-sde-sigma-separation","data-science-causal-density-ratio"],
    },
    {
      instruction:
        "Connect your pencil work to the cited paper (arXiv 2607.12140). Using only its abstract, state which of the facts you used are theorems there for systems of causal SDEs, and what else the framework is used for.",
      expectedOutcome:
        "You state that the paper poses solvability conditions under which systems of causal SDEs have well-defined observational and interventional distributions, even after marginalisation; establishes the sigma-separation Markov property and the do-calculus for independence and interventions on the level of sample paths; proves a stronger d-separation Markov property for a class of additive-noise SDEs, even if the system is cyclic; and obtains as a corollary that the absence of a directed path implies the absence of a causal effect. It also introduces time-split systems to reason about subsampled time-series, continuous-time Granger non-causality and local independence, and discusses how PC, FCI, CCD and CCI apply directly when conditional independence between sample paths can be consistently tested.",
      hint: "Step 4 and step 3 correspond to the two Markov properties: which one you may use depends on the class of SDE system, not only on the graph.",
      conceptsExplored: ["data-science-causal-sde-sigma-separation","data-science-d-separation"],
    },
  ],
};
