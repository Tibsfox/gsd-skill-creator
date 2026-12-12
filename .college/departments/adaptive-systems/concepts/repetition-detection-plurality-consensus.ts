/**
 * Repetition Detection Plurality Consensus -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2604.03648 (2026).
 *
 * @module departments/adaptive-systems/concepts/repetition-detection-plurality-consensus
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 71 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const repetitionDetectionPluralityConsensus: RosettaConcept = {
  id: "adaptive-systems-repetition-detection-plurality-consensus",
  name: "Repetition Detection Plurality Consensus",
  domain: 'adaptive-systems',
  description:
    "Plurality consensus asks a population of extremely simple agents, each initially holding one of k opinions, to agree on the initially most frequent one through random contacts. In h-majority, arguably the simplest and most studied rule, each agent samples h neighbours and adopts the most frequent opinion in the sample, which needs counting and a chosen sample size. d'Amore, D'Archivio, Giakkoupis, Giroire and Natale propose DéjàVu (arXiv 2604.03648, 2026): an agent queries neighbours until it encounters an opinion for the second time and adopts that duplicate. It needs no counters, frequency estimates or parameter such as a sample size h, only the ability to detect repetition, and their rigorous analysis shows it is competitive with h-majority and, in some regimes, substantially more communication-efficient. A short calculation shows the bias: with two opinions at shares p and 1 - p and independent queries, the duplicate is A, the opinion with share p, with probability p^2(3 - 2p), above p whenever 1/2 < p < 1. Distinct from higher-order interaction symmetry breaking, which breaks deadlock through faster-than-proportional group recruitment, this concept is an individual, parameter-free rule in which waiting for the first repeat is itself the frequency-biased amplifier.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, random.choices(opinions, weights=shares) draws one query at a time and a set records the opinions seen; the loop stops at the first opinion already in the set and the agent adopts it. Running that over a population and tallying with collections.Counter tracks shares round by round, and an exact enumeration with itertools confirms the two-opinion adoption probability p**2 * (3 - 2*p).",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, an agent's memory is a std::bitset<K> of opinions seen; each query draws from a std::discrete_distribution over current shares, and the first draw whose bit is already set ends the loop. The population is a std::vector<uint8_t> updated into a second buffer each round, and a short program counts rounds to consensus and total queries, the communication cost on which the paper finds DéjàVu, in some regimes, substantially more efficient than h-majority.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the rule is a tail-recursive function carrying the list of opinions seen: (dejavu seen) queries a neighbour, returns the opinion when (member op seen) holds and otherwise recurses on (cons op seen). No counter or sample size appears anywhere. Mapping the rule over the population list and tallying with a hash table shows the plurality's share rising round by round.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-higher-order-interaction-symmetry-breaking",
      description: "Higher-order interaction symmetry breaking escapes deadlock among equal options through faster-than-proportional group recruitment, while DéjàVu gets its frequency bias from one agent's stopping rule, adopting the first opinion that repeats among the neighbours it queries.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-majority-sample-time-tradeoff",
      description: "Both are sampling rules for plurality consensus: h-Majority fixes a sample size h that trades against the number of rounds, while DéjàVu has no sample size and lets the first repeated opinion end each agent's sampling.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-cross-inhibition-collective-decision",
      description: "Cross-inhibition shapes a group's choice through the rule by which one opinion changes another in encounters, while DéjàVu changes an agent's opinion only after its own run of queries produces a repeat, with no counting.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-conformity-induced-ergodicity-breaking",
      description: "Both rest on positive feedback from peers' opinions: in conformity-induced ergodicity breaking imitation of the group average can lock a population into one opinion, while DéjàVu's first-repeat rule favours the current majority and drives the population toward consensus.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
