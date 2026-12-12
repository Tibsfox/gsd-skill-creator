/**
 * Epistemic Potency Experiment Selection -- data-science concept (arXiv 18-month scan 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2605.06993 (2026).
 *
 * @module departments/data-science/concepts/epistemic-potency-experiment-selection
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 85 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const epistemicPotencyExperimentSelection: RosettaConcept = {
  id: "data-science-epistemic-potency-experiment-selection",
  name: "Epistemic Potency Experiment Selection",
  domain: 'data-science',
  description:
    "A causal query is partially identified when the observed data and the assumed causal graph confine it to an interval of values and not to a single number. Assume a graph, observational data and a menu of candidate experiments, each with a cost. Epistemic potency scores an experiment, before any outcome is seen, by the reduction in bound width it guarantees in the worst case over possible results; the design problem is to choose the affordable subset that tightens the bounds most. Optimal Experiments for Partial Causal Effect Identification (arXiv 2605.06993, 2026) formalizes this max-potency problem, shows it is NP-hard via a reduction from 0-1 knapsack, and gives two graphical pruning criteria that depend only on the causal graph and the query: a path-interception rule certifying zero potency in linear time and an identifiability check based on the ID algorithm. On Erdos-Renyi random graphs and 11 bnlearn benchmark networks the two criteria together prune 50-88% of candidate experiments on average without solving a single polynomial program. Distinct from Bayesian optimal experimental design, which ranks experiments by expected information gain about a parameter under a prior; this concept ranks them by the guaranteed tightening of partial-identification bounds.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the smallest case needs only numpy: store the observed joint of binary X and Y as a 2x2 array, compute the no-assumption interval [P(X=1,Y=1), P(X=1,Y=1)+P(X=0)] and its width, then recompute the width under each possible experimental result and take the smallest reduction. For larger discrete models networkx holds the graph and an optimizer is called once per experiment that survives pruning.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "A C++ sketch keeps the causal graph as std::vector<std::vector<int>> adjacency lists and each candidate experiment as a struct with a cost and a potency. A graph traversal marks experiments certified to have zero potency before any optimization runs, and the budgeted choice among the rest is the classic 0-1 knapsack table, a std::vector<double> indexed by remaining budget, when potencies are assumed to add.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison an experiment is a record with a cost and a list of the bound widths that could remain after each possible outcome; potency is a pure function that folds over that list to find the smallest reduction from the current width. Because definitions are content-addressed, the pruning predicate over the graph and the potency function are each identified by hash, so a stored result stays tied to the definitions that produced it.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "data-science-bayesian-optimal-experimental-design",
      description: "Both choose an experiment before any data are collected; Bayesian optimal design maximizes expected information about a parameter under a prior, while epistemic potency maximizes the guaranteed worst-case shrinkage of a bound interval.",
    },
    {
      type: "dependency",
      targetId: "data-science-probabilities-of-causation-bounds",
      description: "Probabilities of causation are a standard example of quantities that data only bound; epistemic potency starts from such bounds and asks which experiment is guaranteed to narrow them most.",
    },
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "D-separation reads conditional independence off a directed acyclic graph without touching the numbers; the zero-potency certificates are likewise decided from the causal graph and the query alone.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-dynamic-treatment-regime-sharp-bounds",
      description: "Sharp bounds on the value of a dynamic treatment regime are another partially identified target; potency-based selection addresses the next question of which experiment would tighten such an interval.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-ternary-tests-partial-identification",
      description: "Epistemic potency picks affordable experiments by the bound-width reduction they guarantee in the worst case; ternary tests for partial identification decide a yes-or-no causal query and may answer undetermined on data where the two hypotheses' distribution sets overlap.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
