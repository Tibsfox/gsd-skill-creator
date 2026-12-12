/**
 * Short-Term Plasticity Trampoline Recall try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/short-term-plasticity-trampoline-recall
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const shortTermPlasticityTrampolineRecallSession: TrySessionDefinition = {
  id: "adaptive-systems-short-term-plasticity-trampoline-recall-first-steps",
  title: "Trampoline Recall: Trap the Transient Before It Leaves",
  description:
    "Build a four-neuron Hopfield network in which one stored pattern is not a fixed point, then add a fast Hebbian trace and work out by hand when it holds the state at that pattern. The numbers are a pencil-and-paper toy for the mechanism analysed in arXiv 2511.22848.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Store three patterns of four neurons with values +1 or -1: p1 = (1,1,1,1), p2 = (-1,1,1,1), p3 = (-1,-1,1,1). Use the Hebbian rule J_ij = (1/4) * sum over patterns of p_i p_j for i different from j, with zero diagonal. Write out the six distinct couplings, then compute the field h_i = sum_j J_ij s_j on each neuron at the state s = p1.",
      expectedOutcome:
        "J12 = 1/4, J13 = -1/4, J14 = -1/4, J23 = 1/4, J24 = 1/4, J34 = 3/4. At p1 the fields are h = (-0.25, 0.75, 0.75, 0.75). Neuron 1 has s_1 h_1 = -0.25, so it disagrees with its field: p1 was stored but is not a fixed point of the network.",
      hint: "Each pattern contributes +1 to J_ij when its entries i and j agree and -1 when they differ; divide the total by 4.",
      conceptsExplored: ["adaptive-systems-short-term-plasticity-trampoline-recall"],
    },
    {
      instruction:
        "Use the energy E(s) = - sum over pairs i<j of J_ij s_i s_j. Compute E at p1 and at the state reached by flipping neuron 1, which is p2. Check that the change equals 2 * s_1 * h_1 evaluated at p1.",
      expectedOutcome:
        "E(p1) = -1 and E(p2) = -1.5. The flip changes the energy by -0.5 = 2 * (-0.25), so descending the static landscape carries the state away from p1 to p2. A cue placed exactly on p1 is lost.",
      hint: "At p1 every product s_i s_j is +1, so E(p1) is minus the sum of the six couplings.",
      conceptsExplored: ["adaptive-systems-short-term-plasticity-trampoline-recall","adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Now add a fast coupling built from the state s the network is sitting at: A_ij = (c/4) s_i s_j for i different from j, with strength c at least 0. Compute the extra field it puts on neuron i at s, and the extra energy -(c/8) * ((s . s')^2 - 4) at three states s': s itself, a state one flip away, and a state two flips away.",
      expectedOutcome:
        "The extra field is 0.75 c s_i, pushing every neuron to stay where it is. The extra energy is -1.5 c at s (overlap 4), 0 one flip away (overlap 2), and +0.5 c two flips away (overlap 0). Among these states the landscape sinks only where the state is, like a trampoline under a ball; because the extra energy depends on (s . s')^2, it also sinks by -1.5 c at the mirror state -s, the sign symmetry that every Hebbian coupling has.",
      hint: "The dot product s . s' drops by 2 for every flipped neuron. The extra field on neuron i is (c/4) s_i times the three other neurons' s_j squared.",
      conceptsExplored: ["adaptive-systems-short-term-plasticity-trampoline-recall"],
    },
    {
      instruction:
        "Combine steps 1 and 3 at p1. Write the new value of s_1 h_1 as a function of c and find the threshold value of c above which p1 is a fixed point.",
      expectedOutcome:
        "s_1 h_1 = -0.25 + 0.75 c, which is positive when c > 1/3. Above that strength all four neurons agree with their fields and p1 is a fixed point of the combined couplings J + A, although it is not one of J alone.",
      hint: "The other three neurons already had s_i h_i = 0.75 and only gain from A.",
      conceptsExplored: ["adaptive-systems-short-term-plasticity-trampoline-recall"],
    },
    {
      instruction:
        "Let the trace build up while the state rests at p1: tau * dc/dt = 1 - c with c(0) = 0, so c(T) = 1 - exp(-T/tau). Suppose the state rests at p1 for T = 1 before neuron 1 is updated. Evaluate c, s_1 h_1 and E(p1) for tau = 1 and for tau = 5, and find the largest tau that still traps the state.",
      expectedOutcome:
        "For tau = 1: c = 0.632, s_1 h_1 = 0.224, E(p1) = -1.948, now below E(p2) = -1.5, so the state stays. For tau = 5: c = 0.181, s_1 h_1 = -0.114, and neuron 1 still flips. Trapping needs 1 - exp(-1/tau) > 1/3, that is tau < 1/ln(1.5) = 2.47.",
      hint: "E(p1) with the trace is -1 - 1.5 c, and the trace leaves E(p2) unchanged because p2 is one flip from p1.",
      conceptsExplored: ["adaptive-systems-short-term-plasticity-trampoline-recall"],
    },
    {
      instruction:
        "Faster is not always better. This step leaves the four-neuron network, where no such state exists: imagine a larger network whose trajectory toward a memory first rests for T0 = 0.2 at a waypoint whose weakest neuron has s_i h_i = -0.25, and suppose the trace adds 0.75 c there as in step 4. Ignoring any trace left over from earlier states, find the tau below which the trace pins the state at the waypoint, then combine it with step 5.",
      expectedOutcome:
        "The waypoint is pinned when 1 - exp(-0.2/tau) > 1/3, that is tau < 0.2/ln(1.5) = 0.49. Under these assumed dwell times, recall needs 0.49 < tau < 2.47: slow enough not to freeze the state on the way, fast enough to deepen the landscape at the memory before the state leaves. The useful time constant is set by how long the transient lingers; the window is a property of the assumptions, not of the four-neuron network.",
      hint: "It is the same inequality as in step 5 with T replaced by T0.",
      conceptsExplored: ["adaptive-systems-short-term-plasticity-trampoline-recall","adaptive-systems-premature-cue-imprinting"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2511.22848 and match each clause to a step of your toy. Then state which two questions the paper separates: how many memories are fixed points at all, and what the retrieval dynamics does above that limit.",
      expectedOutcome:
        "You state that the paper finds short-term synaptic plasticity yields marginal improvements in critical memory capacity but has a dramatic impact on memory retrieval above the critical capacity, by trapping transients that would otherwise escape, and that it finds an optimal time constant matched to the transient dynamics. Steps 2 to 5 are the trapping; step 6, with its assumed waypoint, is only an illustration of the matching. All the numbers are yours, not the paper's.",
      hint: "The paper treats continuous Hopfield networks with the cavity method and dynamical mean field theory; the toy only shows the mechanism in the smallest case.",
      conceptsExplored: ["adaptive-systems-short-term-plasticity-trampoline-recall","adaptive-systems-consolidation-granularity"],
    },
  ],
};
