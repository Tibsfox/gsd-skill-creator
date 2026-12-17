# Skill as Artifact -- Deep Reference

Deep tier for `agent-skill-as-artifact`, the Agent Systems department's entry point. `CollegeLoader.loadDeep('agent-systems', 'agent-skill-as-artifact')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

A skill is a reusable procedural artifact that coordinates tools, memory and runtime context under task-specific constraints. That is the definition adopted by the 2026 survey by Zhou et al., "A Comprehensive Survey on Agent Skills" (arXiv 2605.07358v1). In that picture the agent handles high-level reasoning and planning, and skills form the operational layer that makes execution reliable, reusable and composable.

The survey organises the field around a four-stage skill lifecycle: representation, acquisition, retrieval and evolution. It flags open challenges in quality control, interoperability, safe updating and long-term capability management.

The important word is artifact. Prompt engineering treats a skill as a text patch, and tool use treats it as a flat tool description. Treating the skill as a first-class artifact is what makes it possible to compile it, audit it, retire it and trace its provenance. This is why the concept is the entry point for agent-system architecture: orchestration, memory and code generation all compose specialised skills as building blocks.

## Worked example: auditing a skill by its absence (`agent-counterfactual-audit`)

An artifact can be measured from the outside. The entry concept says a skill artifact ages through paired-trace audit, not just self-report. Counterfactual audit starts from the idea that a skill is defined by the difference between its presence and its absence. The CTA method (arXiv 2605.11946v1) makes that difference measurable:

1. Take one probe task.
2. Trace the probe with the skill.
3. Trace the same probe without the skill.
4. Compare the two traces and compute the behavioural delta. CTA looks for five patterns: surface anchoring, template copy, excess planning, task recovery and off-task artifact.
5. Count the Skill Influence Pattern (SIP) instances that the comparison surfaces.

The headline result came from 49 software-engineering tasks, evaluated on Claude:

| Measure | Result |
|---------|--------|
| SIP instances surfaced by paired traces | 522 |
| Movement in pass rate | +0.3 percentage points |

Pass rate is blind to most skill effects. Paired traces surfaced hundreds of skill influences that the pass rate did not show. That is why counterfactual audit is treated as the operative definition of skill quality.

## Where the same reasoning reappears

- **`agent-skill-privilege-boundary`**: the privilege boundary is a required, typed field of the skill artifact manifest. It declares which tools a skill may call, which paths it may read or write, and whether it may touch the network, exec subprocesses or read secrets. It is enforced at selection time and again at execution time.
- **`agent-skill-ir-compilation`**: compilation presupposes that the skill is a typed artifact, not free prose. SkCC treats the typed manifest as the source of truth and the prose body as a per-target rendering. That cuts adaptation complexity from O(m×n) to O(m+n) across m skills and n frameworks.
- **`agent-trace-to-skill-induction`**: induction is the automatic producer of the typed artifact. It segments demonstrations, trajectories, tool traces and execution logs into reusable units, and so fills the library without an author.
- **`agent-operational-anchor-preservation`**: the durable artifact is not freely compressible. Its sparse operational anchors (API and code anchoring, workflow guards, rule or formula anchoring) are load-bearing cues.
- **`agent-skill-internalization`**: the opposite commitment. Instead of keeping the skill as an external, inspectable file loaded at inference time, it absorbs the validated skill into policy weights. It trades inspectability and hot-swapping for zero runtime retrieval.
- **`code-abstraction`** (coding department): skill as artifact is the agent-domain analogue of code abstraction, a typed interface over implementation detail.

## Common mistakes

- **Treating a skill as a text patch or a flat tool description.** The entry concept sets itself against both views. Without the artifact framing there is nothing to compile, audit, retire or trace.
- **Judging a skill by pass rate alone.** In the CTA study, paired traces surfaced 522 SIP instances while pass rate moved 0.3 percentage points.
- **Shortening a skill as if it were ordinary prose.** Cutting operational anchors shortens the prompt but strips the guidance that keeps an agent from costly exploration, blind debugging and error recovery. A leaner skill can raise the runtime cost per task even as its token count falls.

## Cross-References

- agent-counterfactual-audit
- agent-skill-privilege-boundary
- agent-skill-ir-compilation
- agent-trace-to-skill-induction
- agent-operational-anchor-preservation
- agent-skill-internalization
- code-abstraction
