/**
 * Evidential Argumentation Labelling Semantics -- logic concept (August-2026 arXiv scan, Formal Logic wing).
 *
 * Source: arXiv:2608.27824 (2026).
 *
 * @module departments/logic/concepts/evidential-argumentation-labelling-semantics
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 33 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const evidentialArgumentationLabellingSemantics: RosettaConcept = {
  id: "logic-evidential-argumentation-labelling-semantics",
  name: "Evidential Argumentation Labelling Semantics",
  domain: 'logic',
  description:
    "An abstract argumentation framework is a directed graph of arguments joined by attack edges; a semantics decides which arguments are acceptable. A complete labelling marks an argument in exactly when all its attackers are out, out exactly when some attacker is in, and undecided otherwise; its in-labelled set is a complete extension. Evidential argumentation adds support and requires accepted arguments to be backed by chains of evidence rooted in prima-facie elements. The Evidential-Based Higher-Order Set Argumentation Framework (arXiv 2608.27824, 2026) also lets attacks and supports target arbitrary elements and take sets as sources, and gives two complete semantics: an adjacent complete labelling semantics admitting true, false and undecided for arguments in support cycles, and an extension-based one accepting only arguments with well-founded support chains. They diverge in the presence of support cycles and are proved equivalent under support-acyclicity; in three-valued Lukasiewicz logic the models of a normal propositional encoding correspond precisely to the adjacent complete labellings. Distinct from argument structure, which treats one argument as premises and a conclusion: this concept gives a whole graph of arguments a formal acceptability semantics.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores the framework as a dict from each argument to the set of its attackers and enumerates candidates with itertools.product(('in', 'out', 'undec'), repeat=n), keeping those passing the complete-labelling test. Coding in as 1, undec as 0.5 and out as 0, the same filter is v[a] == min((1 - v[b] for b in attackers[a]), default=1), the three-valued Lukasiewicz reading; a mutual attack of a and b yields three labellings.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ numbers the arguments and keeps the attackers in a std::vector<std::vector<int>>, and a labelling as a std::vector<std::uint8_t> over 0, 1, 2 for out, undecided, in. A loop over all 3^N codes keeps those where each label equals the minimum of 2 - label over its attackers, or 2 when unattacked. The most cautious complete labelling needs no enumeration: propagate in and out from unattacked arguments until nothing changes.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares type Label = In | Out | Undec and holds a framework as a Map Text (Set Text) from each argument to its attackers. isComplete : Map Text (Set Text) -> Map Text Label -> Boolean is a pure function checking each argument against its attackers' labels; candidate labellings come from a recursive generator over the constructors. A checker that also demands a support chain back to evidence is a separate definition.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "log-argument-structure",
      description: "Argument structure analyses one argument into premises and a conclusion; this concept takes each such argument as a single node and asks which nodes stay acceptable once attacks and evidence-rooted supports among them are counted.",
    },
    {
      type: "dependency",
      targetId: "logic-many-valued-logic",
      description: "The labels in, undecided and out act as three truth values, and the paper makes the link exact: in three-valued Lukasiewicz logic the models of its encoding correspond precisely to the adjacent complete labellings.",
    },
    {
      type: "cross-reference",
      targetId: "logic-defeasible-deontic-compilation",
      description: "Both formalise conclusions that can be withdrawn: that concept compiles a statute or policy into a tree-shaped intermediate form for defeasible rules, while this one lets any argument on a graph be defeated by an accepted attacker.",
    },
    {
      type: "analogy",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "A runtime monitor that has seen only a finite prefix returns a multi-valued verdict instead of a forced true or false; the undecided label plays the same role for an argument whose evidence is still open.",
    },
    {
      type: "cross-reference",
      targetId: "logic-replication-corroboration-lineage-quotient",
      description: "In evidential argumentation, accepted arguments must be backed by chains of evidence rooted in prima-facie elements; the replication corroboration lineage quotient makes distinct evidential roots the unit of support, so relays or paraphrases of one root count once.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
