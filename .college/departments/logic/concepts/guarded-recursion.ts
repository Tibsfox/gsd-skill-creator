/**
 * Guarded Recursion -- logic concept (September-2026 arXiv, Applied Logic wing).
 *
 * Source: arXiv:2609.24345 (2026).
 *
 * @module departments/logic/concepts/guarded-recursion
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 43 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const guardedRecursion: RosettaConcept = {
  id: "logic-guarded-recursion",
  name: "Guarded Recursion",
  domain: 'logic',
  description:
    "Guarded recursion is a type-based principle for adding recursive definitions to a formal system without making it inconsistent. Unrestricted recursion lets a term be defined as itself, and when types are read as propositions such a term proves anything. Nakano's remedy is a type former, the later modality: Later A is the type of an A available one step from now, and any A can be delayed into Later A. The fixed-point rule turns a function from Later A to A into an element of A, so the self-reference arrives at a later type: it can be stored under a constructor but not inspected now. Every accepted definition is therefore productive, which makes infinite structures such as streams safe. The cited paper implements guarded recursion as an embedded language in Lean consisting of a simply-typed lambda calculus for definitions and a higher-order logic for reasoning, with a presheaf model used to prove soundness and to export definitions and theorems into standard Lean developments (arXiv 2609.24345, 2026). Distinct from formal proof systems, which covers axioms, inference rules, soundness and proof assistants, this concept isolates one recursion principle and the typed guard that keeps it sound.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python has no later type, but a generator emulates the delay: def nats(n): yield n; yield from nats(n + 1) hands over the head before the recursive call runs, and list(itertools.islice(nats(0), 5)) gives [0, 1, 2, 3, 4]. The unguarded def bad(): return bad() raises RecursionError. No checker enforces the guard, so productivity stays a discipline the programmer keeps by hand. See Nakano 2000.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ writes the delay as a thunk: a struct Stream with an int head and a std::function<Stream()> tail stores the rest of the stream as a call not yet made, so from(n) returning {n, [n] { return from(n + 1); }} finishes at once and each tail() yields one more cell. C++23 std::generator with co_yield has the same effect. The compiler does not check the delay; an eager self-call recurses until the stack overflows. See Nakano 2000.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison is strict, so the delay is an explicit thunk: structural type Stream a = Cons a (() -> Stream a) keeps the tail as a delayed computation, nats n = Cons n (do nats (n + 1)) returns at once, and a take function forces one tail per element, so take 5 (nats 0) lists 0, 1, 2, 3, 4. Unison's types track abilities, not time steps, so the guard is a convention here; a guarded type system turns it into a typing rule. See Nakano 2000.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "log-formal-proof-systems",
      description: "Formal proof systems covers axioms, inference rules and soundness in general; guarded recursion adds one rule to such a system, a fixed-point principle, and the typed guard is what keeps the system sound.",
    },
    {
      type: "analogy",
      targetId: "logic-cyclic-proofs-infinite-descent",
      description: "Cyclic proofs admit circular reasoning subject to a global soundness condition on traces; guarded recursion admits circular definitions subject to a local condition, checked by typing, that the self-reference is one step delayed.",
    },
    {
      type: "cross-reference",
      targetId: "logic-intuitionistic-modal-logic",
      description: "Intuitionistic modal logic studies box and diamond over an intuitionistic base; the later operator of guarded recursion is a further modality over such a base, read as availability one step from now and paired with a fixed-point rule.",
    },
    {
      type: "cross-reference",
      targetId: "logic-weak-normalization-of-proofs",
      description: "Weak normalization guarantees that a proof can be rewritten to a normal form; unrestricted recursion breaks such guarantees with terms that unfold forever, and the guard ensures each unfolding yields output before the next recursive call.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
