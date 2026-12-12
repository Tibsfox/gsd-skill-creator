/**
 * Stochastic Workflow Substitution Equivalence -- logic concept (August-2026 arXiv scan, Formal Logic wing).
 *
 * Source: arXiv:2608.03588 (2026).
 *
 * @module departments/logic/concepts/stochastic-workflow-substitution-equivalence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 29 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const stochasticWorkflowSubstitutionEquivalence: RosettaConcept = {
  id: "logic-stochastic-workflow-substitution-equivalence",
  name: "Stochastic Workflow Substitution Equivalence",
  domain: 'logic',
  description:
    "A Markov kernel assigns to each input a probability distribution over outputs, and a pipeline of stochastic stages composes kernels. Give each interface an equivalence relation chosen by an observer, and call an event equivalence-closed when it is a union of classes. A kernel is compatible when equivalent inputs give every such output event the same probability. Compatible kernels descend to kernels between quotient classes, and descent commutes with composition, so replacing a component by an equivalent one changes no downstream closed-event probability; for Markov chains this is known as lumpability. GenOS (arXiv 2608.03588, 2026) models each layer of an AI coding workflow as such a kernel and proves these laws, total-variation non-expansiveness and an additive robustness bound that attributes approximation error to individual pipeline layers; across 20,000 randomized finite-kernel trials, no exact or approximate law is violated. The other evidence is a small insertion-sort audit, and compatibility of a real language-model layer must be tested, not assumed. Distinct from formal verification of one agent workflow, which checks a given workflow and its trajectory; this adds a distributional criterion for swapping a component.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds each layer as a row-stochastic numpy array, so sequential composition is the matrix product K @ L. An equivalence is a 0/1 class-membership matrix M, and a kernel is compatible when the rows of K @ M agree inside every input class, checked with np.allclose. A short script builds the quotient kernels, composes them, and compares the total variation 0.5 * np.abs(p - q).sum() with the sum of the per-layer errors.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores a finite kernel as an Eigen::MatrixXd whose rows sum to one and an equivalence as a std::vector of int class labels, one per state. A lumping check sums each row over the columns of a class and compares rows that share an input label within a tolerance; composition is the matrix product. A short program reports whether each layer is compatible and sets the end-to-end total variation against the additive bound.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes a kernel as a function from an input to a Map of outcomes to Float weights, and composition as a fold that scales each downstream map and merges keys by addition. An observer is a function from states to class labels; pushing a distribution through it gives the quotient. Unison names a definition by the hash of its syntax tree, finer than any behavioural observer, so kernels that differ as code still need the distributional test.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "logic-local-completeness-abstract-interpretation",
      description: "Both ask when computing over abstracted states loses nothing: abstract interpretation runs a program over properties standing for sets of states, while a compatible kernel computes exactly on an observer's equivalence classes.",
    },
    {
      type: "dependency",
      targetId: "stat-conditional-probability",
      description: "A Markov kernel is a family of conditional distributions, one per input, and composing two kernels applies the law of total probability across the intermediate stage of the pipeline.",
    },
    {
      type: "cross-reference",
      targetId: "agent-correlated-failure-reliability-composition",
      description: "Both certify a pipeline from its parts: that concept corrects multiplied component reliabilities for failures that occur together, while this one adds per-layer total-variation errors along a sequential chain of kernels.",
    },
    {
      type: "cross-reference",
      targetId: "logic-probabilistic-circuits-tractable-inference",
      description: "Quotienting a kernel by an equivalence is the bisimulation-style reduction whose transfer between probabilistic model checking and weighted model counting the circuit concept's second paper discusses.",
    },
    {
      type: "cross-reference",
      targetId: "logic-normalized-kernel-non-associativity",
      description: "Stochastic workflow substitution equivalence lets an equivalent component be swapped in because descent to quotient kernels commutes with composition; normalized kernel non-associativity concerns stages that renormalize after failure, where a later failure can reweight an earlier choice.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
