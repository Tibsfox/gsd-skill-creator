/**
 * Universal Total Language Recognizability Limit -- logic concept (arXiv 18-month scan 3 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2607.16436 (2026).
 *
 * @module departments/logic/concepts/universal-total-language-recognizability-limit
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 80 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const universalTotalLanguageRecognizabilityLimit: RosettaConcept = {
  id: "logic-universal-total-language-recognizability-limit",
  name: "Universal Total Language Recognizability Limit",
  domain: 'logic',
  description:
    "A description language assigns meanings to strings; its valid descriptions are those that denote something, a set that is semi-decidable (recursively enumerable) when some procedure accepts exactly the valid strings. When every meaning is a total object, universality and recognizability collide: if the valid programs could be listed and run by one interpreter, and every total computable function had one, the diagonal g(n) = (program n)(n) + 1 would be total and computable yet differ from every listed program at its own index. Partial semantics escapes, since a program may diverge there. Böck, Boche and Fitzek establish such a limit for quantum circuit description languages (arXiv 2607.16436, 2026): any semantically universal QCDL, able to describe all computable unitary matrices, cannot have a semi-decidable set of semantically meaningful descriptions, so no such language admits a compiler that reliably recognizes all valid program descriptions; in C or C++ successful compilation witnesses validity, and the difference lies in the semantic domains: partial recursive functions versus total unitary operators. Distinct from the time-bound characterization of primitive recursion, which notes that primitive recursion misses total functions such as Ackermann's, this gives the general limit: with only total meanings, describing every total computable object rules out recognizing the valid programs.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python can run the diagonal argument behind the limit. Store a claimed list of total programs as functions such as lambda n: n + 1, lambda n: 2 * n and lambda n: n * n, define diag(n) = progs[n](n) + 1, and assert diag(i) != progs[i](i) for every index i. A numpy test np.allclose(U.conj().T @ U, np.eye(k)) checks unitarity only up to a floating-point tolerance, a weaker question than exact validity.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ is the classical side of the contrast: when g++ finishes and accepts a translation unit, that acceptance witnesses validity, and the program denotes a partial function, since nothing stops a loop from running forever. A short program keeps candidate total functions in a std::vector<std::function<long(long)>>, builds the diagonal d(n) = v[n](n) + 1 and uses assert to confirm that d disagrees with each v[i] at input i.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison also sits on the classical side: functions may recurse without bound, so a definition the typechecker accepts denotes a partial function and acceptance is the witness of validity. A scratch file holds fns : [Nat -> Nat], defines diag n by matching List.at n fns, returning f n + 1 for Some f and 0 for None, and a test> watch confirms that diag differs from each listed function at its own index.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-primitive-recursion-time-bound-characterization",
      description: "Primitive recursive programs are the recognizable horn of this trade-off: their syntax is checkable and every program is total, yet they miss total computable functions such as Ackermann's, as the limit predicts.",
    },
    {
      type: "cross-reference",
      targetId: "logic-type-system-polynomial-time-characterization",
      description: "A type system characterizing polynomial time can keep a checkable set of well-typed programs because it targets a proper subclass of the total functions; the recognizability limit says no checker for a language of only total programs covers all of them.",
    },
    {
      type: "analogy",
      targetId: "logic-abstention-coverage-inseparability-tradeoff",
      description: "Both turn a classical computability limit into a design bound: computable inseparability caps what an abstaining answerer can cover, and the diagonal argument caps which valid programs a universal language of total objects can recognize.",
    },
    {
      type: "cross-reference",
      targetId: "logic-quantum-logic-lambda-calculus",
      description: "Quantum logic studies deduction over orthomodular lattices of quantum propositions, while this limit concerns quantum programs themselves: whether the valid descriptions of computable unitaries can be recognized by any compiler.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
