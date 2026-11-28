/**
 * Skill State Machine Compilation -- agent-systems concept (September-2026 arXiv, Skill Design wing).
 *
 * Source: arXiv:2609.30123, arXiv:2609.34988 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/skill-state-machine-compilation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 220 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const skillStateMachineCompilation: RosettaConcept = {
  id: "agent-skill-state-machine-compilation",
  name: "Skill State Machine Compilation",
  domain: 'agent-systems',
  description:
    "A skill executed as prose leaves the agent to infer its next action, mixing task reasoning with control decisions, so it may omit necessary steps; compiling the skill into an extended finite state machine separates knowledge from control flow. In HEXIS (arXiv 2609.30123, 2026), skill knowledge becomes local instructions within states, the machine records progress and intermediate results, and explicit transition conditions determine the next operation. The incremental compiler maps skill clauses and tool interfaces to states and transitions, aligns development traces to find missing operations, and accepts an update only after static checks and replay of the current and all previously accepted traces. Across four benchmarks and four executors, success improves over Skill + ReAct by 16.2 percentage points on average, and Qwen3.8-27B reduces execution tokens by 38.4-88.9% across benchmarks. EvoCUE (arXiv 2609.34988, 2026) represents a self-evolving agent as an explicit state-machine controller and learns localized edits to it. Distinct from declarative agent control, which sets self-directed skill files against an externally coded state machine: here the skill itself is compiled into one. Implication for building agent systems: move a skill's sequencing into checked transitions and keep its prose as per-state guidance.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-declarative-agent-control",
      description: "Declarative control treats skill files that let the agent direct its own control flow and an externally coded state machine as alternatives; compilation derives the state machine from the skill file itself.",
    },
    {
      type: "dependency",
      targetId: "agent-llm-as-code",
      description: "LLM-as-code holds that a deterministic program should own looping, branching and sequencing with the model as a subroutine; state-machine compilation supplies a way to derive that program from an existing skill.",
    },
    {
      type: "analogy",
      targetId: "agent-skill-ir-compilation",
      description: "Both treat a skill as source to compile: SkIR compiles one typed representation per target framework, while this compiles skill clauses and tool interfaces into states, data bindings and transitions.",
    },
    {
      type: "cross-reference",
      targetId: "agent-held-out-evolution-gate",
      description: "Both admit a self-generated change only after a strict test: the held-out gate tests rewritten conditioning artifacts, while the compiler replays the current and all previously accepted traces before accepting an update.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
