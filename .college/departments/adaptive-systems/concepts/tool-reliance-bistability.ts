/**
 * Tool Reliance Bistability -- adaptive-systems concept (July-2026 arXiv, Control-Theoretic (Panel B) wing).
 *
 * Source: arXiv:2607.18460 (2026).
 *
 * @module departments/adaptive-systems/concepts/tool-reliance-bistability
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 9 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const toolRelianceBistability: RosettaConcept = {
  id: "adaptive-systems-tool-reliance-bistability",
  name: "Tool Reliance Bistability",
  domain: 'adaptive-systems',
  description:
    "A user, a tool and a task form one feedback system. If what the user outsources (reliance) removes the practice that sustains what the user retains (competence), the loop reinforces itself and can be bistable: a competent state and a dependent state are both stable for the same tool. Moving between them shows hysteresis, so pushing a parameter past a critical value destroys one state and returning it to that value does not bring the state back. The paper models competence and reliance as co-evolving and finds the outcome bistable (arXiv 2607.18460, 2026): above a critical tool availability the competent state is destroyed and competence collapses toward a low dependent floor, and lowering availability does not reverse the collapse until a far lower threshold, so history of practice rather than the current tool fixes the state. The collapse threshold depends jointly on the competence a user brings to a task and on the tool's transparency, and the model is tested against several independent data sets. Distinct from context equilibrium, which describes the attractor states that multi-turn LLM conversations converge toward, this concept models a human user's competence and tool reliance as a bistable system with hysteresis.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python treats the user-tool loop as an ODE: scipy.integrate.solve_ivp integrates a toy rate law dx/dt = 3*x - x**3 - a while a NumPy array sweeps availability a up and then back down, each run starting from the previous final state. Plotting x against a with matplotlib shows two branches joined into a loop; numpy.roots on the cubic lists the equilibria, and the sign of 3 - 3*x**2 marks which ones are stable.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ makes the history dependence explicit: a struct holds the state x, and a step(double a, double dt) method applies a fixed-step Runge-Kutta update to a toy cubic rate law. Two loops sweep a std::vector<double> of availability values forward and then backward without resetting x, and the program prints the availability at which x jumps in each direction. The two values differ, which is hysteresis; resetting x each time would hide it.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the sweep is a fold whose accumulator is the state: (reduce #'settle availabilities :initial-value x0) threads competence through a list of availability values, where (settle x a) iterates an Euler step until x stops changing. Running it over the list and over its reverse, recording x after each element, gives two paths; at an availability between the thresholds they hold two different states, the signature of bistability.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-context-equilibrium",
      description: "Both describe long-run behavior as attractor states of a feedback system; context equilibrium concerns where multi-turn LLM conversations settle, while this concept has two coexisting attractors and a history-dependent switch between them.",
    },
    {
      type: "dependency",
      targetId: "elec-region-of-attraction-estimation",
      description: "Each of the two stable states has its own region of attraction, with the unstable equilibrium as the boundary; estimating those regions tells which starting competences end competent and which end dependent.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-lorenz-predictability-limit",
      description: "Both are nonlinear systems whose long-run outcome depends on where they start: Lorenz's chaotic flow loses forecast skill over time, whereas a bistable system stays predictable but remembers which basin it began in.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-lyapunov-gradient-stability",
      description: "Both read behavior off a local linearization: the sign of the rate law's slope at an equilibrium decides its stability here, as the size of Jacobian products decides whether gradients vanish or explode in recurrent networks.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-infinitesimal-period-homeostasis",
      description: "In tool reliance bistability, pushing tool availability past a critical value destroys the competent state and returning it to that value does not restore that state, whereas infinitesimal period homeostasis keeps an oscillator's period nearly flat near an isolated parameter value.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-attractor-bifurcation-memory-formation",
      description: "In tool reliance bistability, pushing a parameter past a critical value destroys a state that returning it does not restore; attractor bifurcation memory formation finds similar loss in a learning Hopfield network, where a memory attractor collides with a saddle and vanishes abruptly.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-conformity-induced-ergodicity-breaking",
      description: "In tool reliance bistability, history of practice rather than the current tool fixes a user's state; conformity-induced ergodicity breaking shows a population counterpart, where above a critical social sensitivity a group's consensus survives a signal reversal, its long-run behaviour set by where it started.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-higher-order-interaction-symmetry-breaking",
      description: "In tool reliance bistability a critical tool availability destroys the competent state of a self-reinforcing loop; in higher-order interaction symmetry breaking, weak enough independent discovery relative to group recruitment likewise destabilizes the evenly split state, and the population commits to one option.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-living-circuits-adaptive-dissipation",
      description: "In tool reliance bistability, crossing a critical tool availability destroys the competent state, whereas in living circuits adaptive dissipation, crossing a critical driving potential lifts the network out of equilibrium death, its failure mode, into a nonequilibrium dissipative state.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
