/**
 * Linear Regime Intensional Semantics -- logic concept (arXiv 18-month scan 3 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2602.02940 (2026).
 *
 * @module departments/logic/concepts/linear-regime-intensional-semantics
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 81 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const linearRegimeIntensionalSemantics: RosettaConcept = {
  id: "logic-linear-regime-intensional-semantics",
  name: "Linear Regime Intensional Semantics",
  domain: 'logic',
  description:
    "A vector encoding of formal semantics makes each domain the basis of a free vector space and each function the linear operator sending d to f(d), so composition becomes matrix multiplication. Encode a subset by the matrix of its characteristic function into {true, false}; the encodings of S and T sum to those of S∪T and S∩T, so a linear functional F needs F(S) + F(T) = F(S∪T) + F(S∩T). 'Contains a' and its negation pass, but 'every' over the restrictor {a, b} fails, scoring 0 + 0 on {a}, {b} but 1 + 0 on {a, b}, ∅. Quigley (arXiv 2602.02940, 2026) shows that Kripke-style intensional models embed injectively into vector spaces and that a Boolean-valued functional of a power set acts linearly on operator encodings exactly when it is constant, an ultrafilter indicator, or the complement of one, so on finite domains the nonconstant ones are Montague's individuals and their negations; determiners, modals and attitude operators over two or more restrictor elements, accessible indices or alternatives respectively take the form of a linear accumulation followed by a decision. Distinct from the semantical embedding into higher-order logic, which encodes intensional semantics as terms, this uses vector spaces and locates the linear boundary.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python with numpy builds the encoding directly: n individuals become the standard basis of R^n, a function f becomes the 0/1 matrix M with M[f(d), d] = 1, and np.array_equal(Mg @ Mf, Mgf) checks that composition is preserved. A subset is an indicator vector v, the individual a is the coordinate v[a], and every over a restrictor A is v[A].sum() == len(A): a linear sum, then a decision. np.kron builds accessibility over compound indices.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ with Eigen stores each function as an Eigen::SparseMatrix<int> with one nonzero entry per column, so applying an intension to a world is a sparse product and composition is a matrix multiply. The box operator at world w takes the two-stage shape: accumulate R.col(w).dot(p), the number of accessible worlds where p holds, then decide by comparing that count with R.col(w).sum(), the number of accessible worlds.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison can declare a finite domain as type Ind = A | B | C, represent a subset by its characteristic function Ind -> Boolean, and encode it as a Map from (Ind, Boolean) pairs to Nat. A test> watch checks F(S) + F(T) = F(S union T) + F(S intersect T) on {A} and {B}: the individual for A and its negation pass, while every over {A, B} gives 0 + 0 against 1 + 0 and fails.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "logic-semantical-embedding-universal-metalogic",
      description: "Both represent intensional semantics inside a host formalism: the semantical embedding writes modal semantics as terms of higher-order logic, while this writes it as vectors and linear operators and asks which operations survive linearly.",
    },
    {
      type: "cross-reference",
      targetId: "logic-dynamic-epistemic-logic",
      description: "The knowledge operator of epistemic logic quantifies over all indistinguishable worlds, so whenever an agent has two or more alternatives it leaves the linear regime and becomes an accumulation followed by a decision.",
    },
    {
      type: "cross-reference",
      targetId: "math-stone-duality-relational-extension",
      description: "Stone duality recovers points as ultrafilters of a Boolean algebra; on finite domains the linear-regime theorem finds ultrafilter indicators and their complements, Montague individuals and negations, as the only nonconstant functionals acting linearly.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-linear-abstraction-learning-dynamics",
      description: "That concept studies how linear concept directions form during training through abstraction; this one marks which semantic operations a linear map on meaning vectors can compute at all, and which need a nonlinear decision.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
