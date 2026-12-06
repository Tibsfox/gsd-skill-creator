/**
 * Stochastic Computing Bitstreams -- electronics concept (November-2026 arXiv, digital-logic wing).
 *
 * Source: arXiv:2611.33686 (2026).
 *
 * @module departments/electronics/concepts/digital-logic/stochastic-computing-bitstreams
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 111 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const stochasticComputingBitstreams: RosettaConcept = {
  id: "elec-stochastic-computing-bitstreams",
  name: "Stochastic Computing Bitstreams",
  domain: 'electronics',
  description:
    "Stochastic computing represents a number p between 0 and 1 as the probability of ones in a random bit-stream, so single logic gates perform arithmetic. An AND gate fed two uncorrelated streams outputs ones with probability p1*p2, a multiplier in one gate. Every bit carries equal weight, so one flipped bit moves an N-bit value by only 1/N, but precision is expensive: the estimate from N independent bits has standard deviation sqrt(p*(1 - p)/N). Correlation changes the function: the same AND gate fed streams built from one shared random sequence computes min(p1, p2). The generator that turns a random source into a stream of the target probability therefore decides accuracy. One study (arXiv 2611.33686, 2026) proposes three methods for converting the unbiased outputs of a true random number generator into stochastic bit-streams with arbitrary target probabilities, which reach the accuracy of a software random generator for both independent and correlated stream generation. Distinct from combinational logic, which treats gates as Boolean operations on deterministic bits, this concept reads the same gates as arithmetic on probabilities and adds stream length, source randomness and correlation as accuracy terms. Stochastic computing suits small, fault-tolerant hardware where speed and precision can be traded away.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elec-combinational-logic",
      description: "Stochastic arithmetic is built from ordinary Boolean gates, but reinterprets them: an AND gate that computes a logical product on deterministic bits multiplies probabilities when its input streams are uncorrelated.",
    },
    {
      type: "analogy",
      targetId: "elec-averaging-optimal-repetition-count",
      description: "Reading a value from an N-bit stochastic stream is an average over N independent trials, so its error shrinks as 1/sqrt(N), the square-root law that averaging repeated noisy measurements obeys only while signal amplitude does not depend on repeat length, a condition full-weight stream bits meet.",
    },
    {
      type: "analogy",
      targetId: "elec-triple-modular-redundancy-granularity",
      description: "Both tolerate faults through redundancy: triple modular redundancy outvotes one failed copy of three, while a stochastic stream spreads a value over many equally weighted bits so one flip barely moves it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
