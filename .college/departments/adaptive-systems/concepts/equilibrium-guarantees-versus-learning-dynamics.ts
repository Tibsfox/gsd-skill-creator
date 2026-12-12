/**
 * Equilibrium Guarantees Versus Learning Dynamics -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2607.11752 (2026).
 *
 * @module departments/adaptive-systems/concepts/equilibrium-guarantees-versus-learning-dynamics
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 32 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const equilibriumGuaranteesVersusLearningDynamics: RosettaConcept = {
  id: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
  name: "Equilibrium Guarantees Versus Learning Dynamics",
  domain: 'adaptive-systems',
  description:
    "An equilibrium guarantee says where a population of learners could rest; it does not say that their update rule goes there. The system is a set of agents repeatedly adjusting strategies from payoff feedback, and the failure mode is that a Nash or correlated equilibrium set, a Price of Anarchy bound or a regret bound holds while the trajectory cycles, diverges or is chaotic. Georgios Piliouras, Ian Gemp, Siqi Liu and Luke Marris (arXiv 2607.11752, 2026) show that the worst-case pure Nash equilibria dictating robust Price of Anarchy bounds manifest as topologically unstable strict saddles and, in canonical congestion games, as global repellers; that accommodating all strictly positive affine costs renders the Price of Anarchy unbounded; that optimal O(1/T) swap-regret minimization does not preclude chaotic limit sets even in minimal games; and that in non-atomic congestion games with tight sub-linear Θ(p/ln p) Price of Anarchy bounds, discrete-time learning destabilizes the unique equilibrium into Li-Yorke chaos and global attractors whose time-averaged inefficiency degrades exponentially as 2^p. Distinct from soft-update equilibrium selection, which proves convergence in weakly acyclic stochastic games and asks which equilibrium the update rate picks: here equilibrium and regret bounds may not describe the dynamics at all, so guarantees need dynamically grounded metrics.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python iterates the learning map and compares it with the equilibrium. With numpy, apply multiplicative weights to a two-link congestion game, x = x*exp(-a*x)/(x*exp(-a*x)+(1-x)*exp(-a*(1-x))), store the orbit in an array and report three numbers: the fixed point 0.5, the time average of x, and the time average of the social cost x**2+(1-x)**2. For a = 6 the first two agree and the third does not.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ makes the stability test explicit. Hold the state in a double, step the map in a loop, and estimate the multiplier at the equilibrium by a central difference (f(x+h)-f(x-h))/(2*h); a magnitude above 1 marks a repelling fixed point. A std::vector<double> keeps the tail of the orbit so std::accumulate gives the time-averaged cost to set against the equilibrium cost the static bound uses.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the update rule is a first-class function, so one driver serves every game: (iterate f x n) returns the orbit as a list, (reduce #'+ (mapcar #'cost orbit)) divided by its length is the time-averaged cost, and (fixed-point-p f x) checks an equilibrium. Passing a different lambda for f swaps the learning rate or the game while the comparison of orbit average against equilibrium value stays one expression.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-soft-update-equilibrium-selection",
      description: "Soft-update equilibrium selection proves convergence in weakly acyclic stochastic games and studies which equilibrium the update rate selects; this concept questions whether equilibrium analysis describes learning at all, since the equilibrium that sets a bound can repel the learning dynamics.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-chain-recurrence-complete-lyapunov-functions",
      description: "Saying what learning dynamics do when they do not converge needs a vocabulary of recurrent sets and attractors, which chain recurrence supplies; the paper's chaotic limit sets and global attractors are objects of that kind.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-lorenz-predictability-limit",
      description: "Lorenz showed a simple deterministic flow can be nonperiodic, so a steady-state analysis misses its behaviour; here swap-regret minimization at the optimal O(1/T) rate can still have chaotic limit sets in minimal games, so a benign regret guarantee says little about the trajectory.",
    },
    {
      type: "cross-reference",
      targetId: "math-proximal-regret-correlated-equilibria",
      description: "Proximal regret ties a regret notion between external and swap regret to an equilibrium class reached by empirical play; this concept warns that such regret-to-equilibrium statements constrain averages of play, not the trajectory.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-exposure-weighted-selection-reversal",
      description: "Equilibrium guarantees versus learning dynamics finds worst-case pure Nash equilibria behind Price of Anarchy bounds acting as unstable strict saddles, and as global repellers in congestion games; exposure-weighted selection reversal finds strict pure Nash equilibria destabilized once exposure sufficiently favors rare strategies.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-learning-cycle-spectral-stability",
      description: "Equilibrium guarantees versus learning dynamics finds optimal swap-regret minimization need not exclude chaotic limit sets and calls for dynamically grounded metrics; learning cycle spectral stability gives a polynomial-time spectral test of whether a periodic cycle of strategy profiles is stable.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-oscillatory-evolutionarily-stable-state",
      description: "Equilibrium guarantees versus learning dynamics shows learning trajectories can cycle, diverge or turn chaotic while static equilibrium bounds hold; the oscillatory evolutionarily stable state gives cycling populations their own non-invasion notion, proved to be a stable limit cycle of replicator dynamics.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-uncoupled-learning-simultaneous-stabilization",
      description: "Equilibrium guarantees versus learning dynamics finds worst-case Nash equilibria behind robust Price of Anarchy bounds acting as strict saddles or global repellers; uncoupled learning simultaneous stabilization casts learning a mixed equilibrium as decentralized feedback stabilization, each player reading only its own payoffs.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-uniform-stability-collective-rationality",
      description: "Equilibrium guarantees versus learning dynamics shows optimal swap-regret minimization can still produce chaotic limit sets in minimal games; uniform stability collective rationality finds that, up to strategic equivalence, a mixed equilibrium uniformly stable under individually utility-seeking dynamics is weakly Pareto optimal.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
