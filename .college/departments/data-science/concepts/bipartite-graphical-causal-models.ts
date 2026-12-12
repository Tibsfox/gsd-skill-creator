/**
 * Bipartite Graphical Causal Models -- data-science concept (August-2026 arXiv scan, Statistical Inference wing).
 *
 * Source: arXiv:2608.19831 (2026).
 *
 * @module departments/data-science/concepts/bipartite-graphical-causal-models
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 47 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const bipartiteGraphicalCausalModels: RosettaConcept = {
  id: "data-science-bipartite-graphical-causal-models",
  name: "Bipartite Graphical Causal Models",
  domain: 'data-science',
  description:
    "A structural causal model gives every variable its own equation, so the perfect intervention do(X = x) is unambiguous: remove the equation for X and set X to x. An equilibrium system is instead a set of simultaneous equations with no built-in pairing of equations to variables, and under feedback several physically different interventions can enforce the same value by overriding different equations, with different effects. A bipartite graphical causal model draws variable nodes and equation nodes, joined wherever a variable appears in an equation, so an intervention names the equation replaced, the variable targeted and the value. Causal Reasoning with Bipartite Graphical Causal Models (arXiv 2608.19831, 2026) proposes this framework with the hard intervention do(f_j : X_v = ξ_v), a Markov property stated through a new separation criterion, B-separation, that exploits the functional determinism of the equations, and a do-calculus for reasoning about domain invariances; the models strictly generalize causal Bayesian networks and structural causal models. Distinct from sigma-separation for causal stochastic differential equations, which keeps one mechanism per process and adapts the separation rule to feedback, this concept adds equation nodes so interventions target a named equation.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In networkx the model is a Graph with variable nodes and equation nodes and an edge wherever a variable appears in an equation; networkx.bipartite.maximum_matching pairs each equation with a variable it can determine. With the equations held as sympy Eq objects in a dict, an intervention replaces one entry by Eq(X, value) and sympy.solve returns the new equilibrium, so two interventions fixing the same variable can be compared.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the bipartite structure as two adjacency lists, std::vector of std::vector of int, from equations to variables and back, and finds an equation-to-variable matching by depth-first augmenting paths. The equations are residual functions in a std::vector of std::function over a state vector; an intervention overwrites one slot with the residual x[v] - value, and a linear solve or Newton iteration recomputes the equilibrium.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison models the system as a map from equation names to pure residual functions over a map of variable values, plus a set of equation-variable pairs for the bipartite edges. An intervention builds a new map with one equation replaced by a constant-fixing one, leaving the original untouched. Definitions are content-addressed, so each intervened model written as a term has its own hash and the ways of fixing one variable stay distinct.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-causal-sde-sigma-separation",
      description: "Sigma-separation handles feedback on a graph with one node and one mechanism per process; the bipartite model drops that pairing and adds equation nodes, so an intervention can target a named equation.",
    },
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "d-separation reads conditional independences off a directed acyclic graph of variables; B-separation is the graphical separation criterion formulated for bipartite graphical causal models, and it also uses the determinism of the equations.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-causal-density-ratio",
      description: "The causal density ratio compares the observational law with the law after forcing a change to X; in an equilibrium system that interventional law can be ambiguous until the intervention says which equation it overrides.",
    },
    {
      type: "dependency",
      targetId: "math-systems-polynomials",
      description: "A bipartite graphical causal model is a system of simultaneous equations solved together; its graph records which variables appear in which equation, and an intervention swaps one equation before re-solving.",
    },
    {
      type: "analogy",
      targetId: "data-science-aggregate-treatment-intervention-ambiguity",
      description: "A bipartite model has each intervention name the equation it replaces, because under feedback different overrides can fix one value with different effects; aggregate treatment intervention ambiguity finds a parallel gap in coarse treatments like education, whose effect turns on component-level instantiation.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
