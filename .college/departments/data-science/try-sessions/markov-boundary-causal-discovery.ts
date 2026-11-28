/**
 * Markov Boundary Causal Discovery try-session (September-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/markov-boundary-causal-discovery
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const markovBoundaryCausalDiscoverySession: TrySessionDefinition = {
  id: "data-science-markov-boundary-causal-discovery-first-steps",
  title: "Markov Boundary Causal Discovery: From Shielding Sets to a CPDAG",
  description:
    "Find Markov boundaries by hand in small graphs, see why pairwise dependence is the wrong membership test, and assemble boundaries into an equivalence class. The last step ties this to how the cited paper finds boundaries by reweighting.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the chain E -> A -> T with binary variables: E is a fair coin, A copies E with probability 0.9, and T copies A with probability 0.9. Compute P(T=1 | E=1), P(T=1 | A=1) and P(T=1 | A=1, E=0). Which variables must you know to predict T as well as possible?",
      expectedOutcome:
        "P(T=1 | E=1) = 0.9 * 0.9 + 0.1 * 0.1 = 0.82, against P(T=1) = 0.5, so E and T are dependent. P(T=1 | A=1) = 0.9 and P(T=1 | A=1, E=0) = 0.9: once A is known, E adds nothing. The smallest set that shields T from everything else is {A}, and that set is the Markov boundary of T.",
      hint: "T copies A whatever E was, so conditioning on A blocks the only path from E to T.",
      conceptsExplored: ["data-science-markov-boundary-causal-discovery","data-science-d-separation"],
    },
    {
      instruction:
        "Now a collider T -> C <- S: T and S are independent fair coins, and C equals (T or S) but is flipped with probability 0.1. Compute P(T=1 | S=1), P(T=1 | C=1), P(T=1 | C=1, S=1) and P(T=1 | C=1, S=0). Is S needed to predict T?",
      expectedOutcome:
        "P(T=1 | S=1) = 0.5: on its own S says nothing about T. P(C=1) = 0.25 * 0.1 + 0.75 * 0.9 = 0.7 and P(T=1, C=1) = 0.5 * 0.9 = 0.45, so P(T=1 | C=1) = 0.45 / 0.7, about 0.643. Given C=1 and S=1 it is 0.5; given C=1 and S=0 it is 0.9. Once the child C is known, its other parent S changes the prediction (explaining away), so the boundary of T is {C, S} although S is marginally independent of T.",
      hint: "If S=1 already explains C=1, then C=1 is no evidence about T. If S=0, then C=1 points strongly at T.",
      conceptsExplored: ["data-science-markov-boundary-causal-discovery","data-science-d-separation"],
    },
    {
      instruction:
        "Join the pieces into one DAG with six variables: E -> A -> T -> C <- S and C -> D. Using d-separation, find the smallest set that separates T from all other variables, then write the boundary of every variable.",
      expectedOutcome:
        "The boundary of T is {A, C, S}: its parent, its child and its child's other parent. E is blocked by A, D is blocked by C, and S must be included because conditioning on C opens the path T -> C <- S. The six boundaries are E: {A}; A: {E, T}; T: {A, C, S}; S: {T, C}; C: {T, S, D}; D: {C}. Membership is symmetric here: X is in the boundary of Y exactly when Y is in the boundary of X.",
      hint: "For a graph and a distribution faithful to it, the boundary is parents, children and co-parents. Check that dropping any one of A, C, S leaves an open path to T.",
      conceptsExplored: ["data-science-markov-boundary-causal-discovery","data-science-d-separation"],
    },
    {
      instruction:
        "Check whether being dependent on T identifies boundary members: classify E from step 1 and S from step 2. Then try a toy reweighting on the chain of step 1. Give each record the weight P(E) P(A) / P(E, A), which makes E and A independent, and recompute P(T=1 | E=1), P(T=1 | E=0) and P(T=1 | A=1) under the weights.",
      expectedOutcome:
        "E is dependent on T (0.82 against 0.5) yet outside the boundary; S is independent of T yet inside it. Marginal dependence fails in both directions. Weights: records with E = A get 0.25 / 0.45 = 5/9, records with E != A get 0.25 / 0.05 = 5. Under the weights P(T=1 | E=1) = P(T=1 | E=0) = 0.5 * 0.9 + 0.5 * 0.1 = 0.5, while P(T=1 | A=1) is still 0.9. After E is decoupled from A, only the boundary member A remains dependent on T.",
      hint: "The weight changes how often each (E, A) pair occurs and leaves P(T | A) untouched. It is an illustration of the reweighting idea, not the construction used in the paper.",
      conceptsExplored: ["data-science-markov-boundary-causal-discovery","data-science-causal-density-ratio"],
    },
    {
      instruction:
        "Repeat the toy reweighting on the collider of step 2, with a few lines of code if you like: weight each record by P(C) P(S) / P(C, S), which makes C and S independent, and compute P(T=1 | S=1), P(T=1 | S=0), P(T=1 | C=1) and P(T=1 | C=0) under the weights.",
      expectedOutcome:
        "Under the weights P(T=1 | S=1) = 0.5 and P(T=1 | S=0) = 0.9 * 0.7 + 0.1 * 0.3 = 0.66, so the co-parent S, invisible to a pairwise check on the raw data, is now visibly dependent on T. The child C stays dependent too: P(T=1 | C=1) = 0.7 and P(T=1 | C=0) = 0.3. In both toy cases the variables that depend on the target under the decoupled distribution are exactly the boundary members.",
      hint: "Under the weights the joint is P(T | C, S) P(C) P(S). You need P(T=1 | C=0, S=0) = 0.1 and P(T=1 | C=0, S=1) = 0.5, and P(C=1) = 0.7.",
      conceptsExplored: ["data-science-markov-boundary-causal-discovery","data-science-causal-density-ratio"],
    },
    {
      instruction:
        "Turn to Markov equivalence. First list the four ways to orient the path E - A - T and group those that imply the same conditional independences. Then, for the six-variable DAG of step 3, find the skeleton and the v-structures and decide which edges point the same way in every DAG of its equivalence class.",
      expectedOutcome:
        "E -> A -> T, E <- A <- T and E <- A -> T all imply only that E and T are independent given A, so observational data cannot tell them apart; E -> A <- T implies that E and T are independent marginally and stands alone. For the six-variable DAG the skeleton has 5 edges and the only v-structure is T -> C <- S. C -> D is forced as well, because D -> C would create new v-structures at C. The edges E - A and A - T stay undirected, and exactly 3 DAGs share this skeleton and v-structure. The CPDAG has 3 directed and 2 undirected edges.",
      hint: "Two DAGs are Markov equivalent exactly when they have the same skeleton and the same v-structures. In boundary terms, T and S lie in each other's boundaries without being adjacent, which signals their common child C.",
      conceptsExplored: ["data-science-markov-boundary-causal-discovery","data-science-d-separation","adaptive-systems-functional-identifiability"],
    },
    {
      instruction:
        "Connect the exercise to the cited paper (arXiv 2609.23535). From its abstract, state how Decoupled Causal Discovery (DCD) finds a Markov boundary, how it reaches the CPDAG, which three kinds of existing methodology it does not rely on, and which theoretical properties are established.",
      expectedOutcome:
        "DCD directly identifies the Markov boundary by decoupling non-target variables via weighting functions, such that only variables within the boundary preserve dependence with the target under the decoupled distribution. Building on this, it iteratively constructs the CPDAG by exploiting structural asymmetries within the boundaries. It does not rely on conditional independence tests, structure scores or restrictive functional assumptions. The paper establishes the theoretical identifiability, soundness and completeness of DCD.",
      hint: "Soundness and completeness are claimed here for a discovery procedure. Compare how the same two words are used for the d-separation criterion on a known graph.",
      conceptsExplored: ["data-science-markov-boundary-causal-discovery","data-science-d-separation"],
    },
  ],
};
