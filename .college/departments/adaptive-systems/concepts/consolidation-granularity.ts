/**
 * Consolidation Granularity -- adaptive-systems concept (memory-2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2508.11646 (2026).
 *
 * @module departments/adaptive-systems/concepts/consolidation-granularity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 31 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const consolidationGranularity: RosettaConcept = {
  id: "adaptive-systems-consolidation-granularity",
  name: "Consolidation Granularity",
  domain: 'adaptive-systems',
  description:
    "A memory system that must act in situations that never repeat exactly cannot store everything and cannot store too little: consolidation compresses experience into slowly changing variables that later steer fast responses, and the compression has a right resolution. Partition past situations too finely and the stored classes waste capacity and generalize poorly; partition too coarsely and situations that need different responses are merged. The failure to watch is a coarse description that is not autonomous, where the next coarse state still depends on fine details it discarded. Li frames this as scaffold-flow memory, in which consolidation writes a predictive coarse-graining of experience into the scaffold (arXiv 2508.11646, 2025). The paper quantifies failures of coarse autonomy with a leakage measure, relates leakage to excess future error, identifies persistent memory classes with slow dynamical modes, and shows that when experience does not self-average, storage is necessary rather than efficient. In a Willshaw associative memory, a metastable neural attractor and a stochastic affinity-maturation model, future risk is minimized at an intermediate granularity. Distinct from the experience compression spectrum, which places episodic, procedural and declarative memory at different compression levels, this concept asks how coarse one consolidated representation should be.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python with NumPy, store the transition matrix of a small Markov chain as an array, choose a partition of its states into blocks, and compute for each start state the probability of landing in each block. The spread of those rows within a block is a simple leakage score. Sweeping the number of blocks and adding a per-block estimation cost traces the U-shaped risk curve whose minimum sits at an intermediate granularity.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ hold the transition matrix in an Eigen::MatrixXd and the partition as a std::vector<int> mapping states to blocks. Multiply by a 0/1 block-indicator matrix to get state-to-block probabilities, then take the largest within-block row difference as a leakage score. Eigen::EigenSolver on the matrix separates slow modes, which persist as memory, from fast modes that decay within a few steps.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a partition is a list of lists of states, so coarse-graining is a fold: (block-prob row block) sums the entries of a row over one block, and mapcar over the members of each block compares their block-probability vectors. A partition whose members all give equal vectors has zero leakage. Generating partitions recursively by splitting and merging blocks lets a short program search granularities for the one with lowest score.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-compression-spectrum",
      description: "The compression spectrum places episodic, procedural and declarative memory on one compression axis; consolidation granularity asks where on such an axis a stored representation should sit to minimise future error.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-koopman-generator-edmd-approximation",
      description: "EDMD restricts dynamics to a finite dictionary of observables and pays a closure error when the dynamics leave that span; leakage plays the same role for a coarse memory whose next state depends on discarded detail.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-internal-model-principle-observers",
      description: "The internal model principle says a tracker must contain a copy of the signal's generating dynamics; consolidation granularity asks how coarse that stored copy may be before different required responses get merged.",
    },
    {
      type: "analogy",
      targetId: "math-perfect-colorings-equitable-partitions",
      description: "An equitable partition is a vertex grouping whose class-to-class neighbour counts ignore which member you start from, the graph analogue of a coarse-graining with zero leakage whose block dynamics close on themselves.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-bounded-synapse-memory-horizon",
      description: "Consolidation granularity finds future risk minimised at an intermediate granularity; bounded synapse memory horizon likewise finds an optimum in between, the memory horizon of a Hopfield network with bounded couplings peaking at an intermediate bound essentially insensitive to temperature.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dreaming-data-computation-tradeoff",
      description: "Consolidation granularity judges a consolidated representation by its future risk, minimised at an intermediate coarseness, including in a Willshaw associative memory; dreaming data-computation tradeoff judges offline consolidation of an associative memory by what it can replace, finding it substitutes for additional training data.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-drift-stability-plasticity-signature",
      description: "Consolidation granularity identifies persistent memory classes with slow dynamical modes, and drift stability plasticity signature reports which internal structure actually persisted under experience replay: coarse class organization and task-relevant temporal structure, while later visual-processing stages and recurrent units' temporal tuning drifted.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-optimal-temporal-aggregation-scale",
      description: "Consolidation granularity's too-fine partition wastes capacity and its too-coarse one merges situations needing different responses; the optimal temporal aggregation scale faces matching extremes, where short windows give fragmented snapshots and long windows a connected graph that no longer changes.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-premature-cue-imprinting",
      description: "Consolidation granularity finds future risk minimized at an intermediate granularity of what is stored, and premature cue imprinting finds an optimal strength for writing while reading: moderate plasticity enlarges the basin of attraction, excessive plasticity imprints the imperfect cue.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-reinforcement-forgetting-retention-boundary",
      description: "Consolidation granularity identifies persistent memory classes with slow dynamical modes, while the reinforcement-forgetting retention boundary finds that in a shared-parameter model forgetting filters covariance modes spectrally, and that under small-step and norm/coding approximations the dynamics yield Minimum Description Length-like compression.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-short-term-plasticity-trampoline-recall",
      description: "Consolidation granularity weighs storing too much against too little, whereas short-term plasticity trampoline recall concerns a memory loaded above critical capacity, where fast plasticity with a matched time constant recovers memories the static weights no longer hold as minima.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
