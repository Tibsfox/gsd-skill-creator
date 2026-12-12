/**
 * Causal SDE Sigma-Separation -- data-science concept (July-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2607.12140 (2026).
 *
 * @module departments/data-science/concepts/causal-sde-sigma-separation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 38 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const causalSdeSigmaSeparation: RosettaConcept = {
  id: "data-science-causal-sde-sigma-separation",
  name: "Causal SDE Sigma-Separation",
  domain: 'data-science',
  description:
    "A system of stochastic differential equations becomes a causal model when each equation is read as the mechanism that generates one process from the others. Draw one node per process and an arrow j -> i when process j enters the equation for process i; feedback makes the graph cyclic. Sigma-separation is the graphical criterion built for such graphs: it blocks paths as d-separation does, except that a conditioned non-collider blocks only when it points out of its strongly connected component. For well-posed systems the matching Markov property guarantees that sigma-separated groups of processes are conditionally independent as whole sample paths. The cited paper (arXiv 2607.12140, 2026) poses solvability conditions under which systems of causal SDEs have well-defined observational and interventional distributions, even after marginalisation, and establishes the sigma-separation Markov property and the do-calculus on the level of sample paths; for a class of additive-noise SDEs it proves a stronger d-separation Markov property, even if the system is cyclic. Distinct from d-separation, which reads independences among static variables off a finite acyclic graph: this concept carries graphical causal semantics, including interventions, to continuous-time systems with feedback.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the causal graph is a networkx.DiGraph with one node per process. nx.strongly_connected_components labels the feedback loops and nx.ancestors gives the collider test; a short function walks each path between two nodes and applies the sigma-blocking rule to return True or False. A NumPy Euler-Maruyama loop simulates the SDE system so a claimed path independence can be checked on sampled trajectories.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the graph is a std::vector<std::vector<int>> adjacency list. Tarjan's algorithm, or boost::strong_components from Boost.Graph, fills a component-id array in one linear pass; a depth-first search over paths then tests each conditioned non-collider by comparing the component id of the node it points to. Trajectories come from an Euler-Maruyama loop drawing increments from std::normal_distribution with a std::mt19937_64 engine.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the graph is an immutable Map from each process to the Set of its parents, and sigmaSeparated is a pure function of the graph, two node sets and a conditioning set, so the same inputs always give the same verdict. Simulating the system requests Brownian increments through a Random ability; running it under a seeded handler makes each Euler-Maruyama trajectory reproducible, and the definitions are stored by content hash.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "Sigma-separation keeps d-separation's collider rule but weakens the non-collider rule inside feedback loops; on an acyclic graph every strongly connected component is one node and the two criteria coincide.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-causal-density-ratio",
      description: "The density ratio compares an observational law with an interventional law for the same variables; this concept supplies conditions under which both laws exist for SDE systems and graph rules that relate them.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-invalid-instrument-plurality-identification",
      description: "Both are routes to causal conclusions from non-experimental data: instruments identify one effect despite hidden confounding, while the SDE causal graph says which independences and interventional claims the structure licenses.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-functional-identifiability",
      description: "Both ask what the structure of a differential-equation model lets data determine: functional identifiability concerns recovering unknown ODE dynamics, this concept concerns reading independences and causal effects from an SDE system's graph.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-bipartite-graphical-causal-models",
      description: "A causal SDE model reads each equation as the mechanism generating one process and uses sigma-separation with a sample-path do-calculus, while bipartite graphical causal models treat equilibrium systems lacking that equation-variable pairing with B-separation and their own do-calculus.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-excursion-scaling-diffusion-test",
      description: "Sigma-separation is the graphical criterion for causal models built from stochastic differential equations, each equation read as a mechanism; the excursion scaling diffusion test instead checks one sampled series against the eps^-2 excursion law, telling diffusive from deterministic dynamics.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
