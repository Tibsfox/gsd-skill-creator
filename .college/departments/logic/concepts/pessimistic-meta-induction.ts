/**
 * Pessimistic Meta-Induction -- logic concept (August-2026 arXiv scan, Arguments & Reasoning wing).
 *
 * Source: arXiv:2608.17213 (2026).
 *
 * @module departments/logic/concepts/pessimistic-meta-induction
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 37 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const pessimisticMetaInduction: RosettaConcept = {
  id: "logic-pessimistic-meta-induction",
  name: "Pessimistic Meta-Induction",
  domain: 'logic',
  description:
    "The pessimistic meta-induction is an argument against scientific realism, the view that the success of our best theories is good reason to think them true or nearly so. It joins a historical premise, that many once-successful theories were later rejected as false, to an inductive step that projects this record onto present theories. One way to grade an inductive method is convergence to the truth: as data accumulate, its conjectures should settle on the true answer. Everywhere convergence demands this in every possibility the problem leaves open; almost everywhere convergence, the weaker grade, excuses failure on a negligible set of them. Hanti Lin (arXiv 2608.17213, 2026) uses this standard to undermine the inductive step instead of the historical premise, arguing that ordinary enumerative induction can achieve everywhere convergence, whereas meta-induction fails even to achieve almost everywhere convergence, and that in the problem context where meta-induction arises no inference method whatsoever achieves almost everywhere convergence. Distinct from inductive reasoning and scientific reasoning, which cover enumerative induction, Hume's problem and falsifiability, this concept adds induction over science's own record and convergence to the truth as the grading standard.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python models an inference method as a function from a finite tuple of observations to a conjecture, and a possible world as a generator of 0/1 data. A short script feeds growing prefixes to the enumerative rule (answer 'all' until a 0 appears), collects the conjectures in a list, counts changes of mind with zip over neighbouring entries, and reports the stage after which the answer stayed fixed at the truth.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ writes a method as a callable from std::span<const int> to an enum class Answer, and a world as a std::function<int(std::size_t)> giving the n-th observation. A loop grows a std::vector<int> prefix and counts mind changes in a std::size_t; an adversary routine extends the prefix against the method's current answer up to a step bound, which shows a method on a harder question still switching answers at every bound tried.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison states a method as a pure function `[Nat] -> Answer` with `type Answer = Yes | No`, and a world as `Nat -> Nat`. Mapping the method over the prefixes of a world gives its conjecture history, and a fold counts changes of mind. Definitions are content-addressed, so the same enumerative rule has one hash wherever it is written, and a `test>` watch can assert that it answers Yes on all-ones data and No once a zero appears.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "log-inductive-reasoning",
      description: "The meta-induction is an enumerative induction whose instances are past scientific theories instead of ravens or swans, so it borrows the form of ordinary induction while the convergence standard asks whether it shares the reliability.",
    },
    {
      type: "cross-reference",
      targetId: "log-scientific-reasoning",
      description: "Scientific reasoning describes how theories are tested and replaced; the pessimistic meta-induction takes that history of replacement as its evidence and asks what it implies about the theories accepted today.",
    },
    {
      type: "cross-reference",
      targetId: "logic-abductive-reasoning",
      description: "Scientific realism is commonly defended by inference to the best explanation of science's predictive success, and the pessimistic meta-induction is the standard inductive reply to that abductive argument.",
    },
    {
      type: "analogy",
      targetId: "math-experimental-probability",
      description: "The law of large numbers says observed frequency approaches the true probability as trials accumulate, the frequentist prototype of the convergence-to-the-truth guarantee used here to grade inductive methods.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
