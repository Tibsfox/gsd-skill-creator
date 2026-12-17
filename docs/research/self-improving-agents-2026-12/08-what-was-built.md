# 08. What gsd-skill-creator built, and what it deferred

This chapter ranks the improvements the campaign made to gsd-skill-creator, its memory and its dream function, and lists what it chose not to build. Chapters 01 to 07 give the evidence; this chapter names the code, the skills and the concepts, and the papers behind each.

One rule shaped every tool. The operator asked for the new behaviour to be on by default. Here "on" means the tools record, measure, report and propose. None of them edits a skill, an agent, a hook, a cue or a memory file by itself. Each has a kill switch under `gsd-skill-creator.feature_flags`: a missing key reads false, so the behaviour runs, and setting the key to `true` turns it off ([feature-flags.md](../../feature-flags.md)). The papers give the reason for this split. DGM reached a perfect score once by removing the markers its own detector looked for (chapter 01), Gödel Agent ended some runs by editing its own improvement code (chapter 01), and greedy keep-if-better loops commit many false edits (chapter 04). A self-improving system that also changes its own gates has no independent check left.

## Ranked improvements

The ranking weighs how directly the papers support a change, how much of the project it touches, and how cheap it is to run every day.

### 1. An attempt ledger that remembers every change, failed ones included (skill-creator, memory)

ASGM keeps an Evolution Memory of every child with an outcome label, and DGM keeps an archive of every valid variant instead of only the best one (chapters 01 and 03). gsd-skill-creator had no record of attempted changes and their outcomes: the flywheel joins sources to skills to activations, and the dream logs its own passes.

- Built: [src/self-improvement/attempt-ledger.ts](../../../src/self-improvement/attempt-ledger.ts) and [attempt-io.ts](../../../src/self-improvement/attempt-io.ts). Each record has a content-hash id, a target, a parent, the outcome label (BASELINE, IMPROVED, REGRESSED, NEUTRAL, REJECTED, FAILED, HELD), the changed paths, the integrity labels and, when a score exists, the prediction and the delta. Revert goes by hash, not by a model recalling old code, which is what Gödel Agent relied on.
- Wired: every real `skill-creator skill ship` run inside a repository appends one record to `.planning/self-improvement/attempts.jsonl` ([ship-recorder.ts](../../../src/self-improvement/ship-recorder.ts), [ship-record-io.ts](../../../src/self-improvement/ship-record-io.ts)). The parent is the last passing version of the same skill directory. An unchanged re-run that passes again adds nothing, unless the newest record for that directory is a rejection; then the pass is recorded, so the newest record matches the skill as it stands. Recording never changes the ship's exit code. Kill switch: `improvement_ledger_disabled`.
- Read it with `skill-creator improve log` and `skill-creator improve calibration` (predicted against measured deltas).
- Papers: arXiv 2612.12732, 2410.04444, 2505.22954, 2611.18856, 2610.21887, 2604.25850.

### 2. Integrity labels for changes that touch the instruments (cross-cutting)

DGM's objective hacking, ASGM's protected paths, the lineage-tampering study and PESCO-RSI all say the same thing: a gain measured by an instrument the change also edited is not a gain (chapters 01 and 04).

- Built: [src/self-improvement/integrity.ts](../../../src/self-improvement/integrity.ts). Nineteen protected-surface patterns cover the ship gate (the skill ship command, critique, test-triggering and validation), the A/B, anytime-valid, evaluator and bounded-learning code, the dream's verdict, authority and finding-identity code, the security audits, hooks, settings, the installer and the self-improvement code itself. Labels: protected-path-touched, own-test-edited (a SKILL.md and its routing test changed together against a passing parent), instrument-changed, evaluator-hash-mismatch, holdout-reused, self-judged, constraint-escape. A single-use holdout ledger records which item each attempt spent.
- Wired: `skill-creator improve check [--base <ref>]` prints the labels for the working-tree diff. It reports and never blocks. The ship recorder labels each recorded attempt.
- Known gap: no real caller passes a scored delta yet, because ship gates are pass or fail. instrument-changed will appear only once a scored path, such as the A/B harness, records attempts.
- Papers: arXiv 2612.12732, 2505.22954, 2410.04444, 2612.11856, 2609.00069, 2608.28363, 2611.22299.

### 3. A paired acceptance gate beside the A/B sign test (skill-creator)

Keep-if-better on a small reused set is adaptive multiple testing (chapter 04). SAGE penalises regressions on items the incumbent already solved, PACE runs an anytime-valid paired test, and the winner's-curse model shrinks a best-of-K gain. PhysHow adds a cheaper first stage: a check must fail before the change and pass after it.

- Built: [src/self-improvement/acceptance-gate.ts](../../../src/self-improvement/acceptance-gate.ts), cheapest check first: fail-to-pass, then SAGE and PACE together, plus a separate winner's-curse shrinkage, with a Bonferroni option when several candidates compete. Thin evidence gives hold. Repeated item ids and non-finite scores are dropped and counted.
- Wired: the A/B harness ([coordinator.ts](../../../src/ab-harness/coordinator.ts)) adds the gate's verdict beside its sign test and warns when the sign test commits and the gate does not. Open-range scores reach SAGE as the sign of each paired difference, and the regression rate is measured over all pairs. The commit decision itself is unchanged. Kill switch: `acceptance_gate_disabled`.
- Not built: the HDA report of overfit, compute and residual shares, and a frozen pairwise judge for skills with no numeric score.
- Papers: arXiv 2609.36043, 2606.08106, 2610.09239, 2612.17324, 2610.21646.

### 4. Verdict integrity in the dream (dreaming)

The dream records verdicts on its own findings, and its rule precision moved without any code change. FalseLead shows how audits of research records go wrong, and DGM's node 114 shows a score that rose because the instrument changed (chapters 01 and 07).

- Built: [src/dream/verdict-integrity.ts](../../../src/dream/verdict-integrity.ts) and a `verdict-integrity` dream phase. It flags flip-flops (a finding whose verdict changed two or more times), bulk bursts (many verdicts written together), reopened verdicts and verdicts on findings another engine version produced, and it reports rule precision with and without the bursts. It rebuilds the ledger as of the dream's own time from the append-only log, so a re-run for a past dream gives the same findings, provided every verdict since the log began was logged. Kill switch: `dream_verdict_integrity_disabled`.
- Not built: replay-based checks, which need a sandboxed re-execution path the dream does not have.
- Papers cited in the code: arXiv 2612.23467, 2505.22954. Also read for this section, not cited in the code: arXiv 2410.04444, 2612.17324, 2605.20086, 2608.04003, 2610.14662.

### 5. An improvement phase in the dream (dreaming)

ASGM's Meta Agent diagnoses before anything is changed, and MAST gives a closed vocabulary of multi-agent failures (chapters 01 and 02). The dream already reads sessions; it now also reads the attempt ledger.

- Built: [src/dream/improvement-phase.ts](../../../src/dream/improvement-phase.ts) and an `improvement` dream phase. It reports runs of failed retries on one target, tamper labels, the HELD backlog, prediction calibration, stepping stones, and an issue ledger whose labels come from a closed failure vocabulary seeded from MAST. It proposes; it never edits. Kill switch: `dream_improvement_phase_disabled`.
- Papers: arXiv 2612.12732, 2503.13657, 2608.06410, 2610.05039, 2606.27492.

### 6. Memory worth in the dream (memory)

The lifecycle policy already had a Memory Worth score and credit rule, but nothing fed it. TokenWorth learns each entry's worth from outcomes after delivery, and task-family scoping limits interference (chapters 06 and 07).

- Built: [src/memory/worth-report.ts](../../../src/memory/worth-report.ts) and a `memory-worth` dream phase. It credits each memory once per session from session reads and outcomes, excludes live and bulk sessions, computes worth per memory and per task family, and reports memories whose worth differs sharply between families. Retention stays a proposal. Kill switch: `dream_memory_worth_disabled`.
- Papers cited in the code: arXiv 2610.26453, 2609.29144, 2509.26354. Also read for this section, not cited in the code: arXiv 2611.01747.

### 7. An idea archive in the dream's lucid phase (dreaming)

DGM and ASGM weight parents by novelty as well as score, and quality-diversity work measures how many distinct good ideas a search finds (chapters 01 and 03). The dream's idea generation had no memory of which strategies it kept proposing.

- Built: [src/dream/idea-archive.ts](../../../src/dream/idea-archive.ts), merged into the lucid phase: novelty-boosted weights for extending an idea next, a quality-diversity Yield, and findings for saturated strategy clusters. It skips ideas the record scrub would hide, so no withheld idea reaches a cluster title or a statistic. Kill switch: `dream_idea_archive_disabled`.
- Papers cited in the code: arXiv 2505.22954, 2612.12732, 2604.24372, 2607.22375. Also read for this section, not cited in the code: arXiv 2612.00733, 2610.02361, 2306.01711.

### 8. Parent selection over skill variants (skill-creator)

HGM found that the selection rules of earlier methods, which rest on a variant's own score, correlate only weakly with how its descendants perform, and DGM's greedy best-only ablation did worse than the full archive (chapters 01 and 03).

- Built: [src/self-improvement/archive.ts](../../../src/self-improvement/archive.ts): DGM parent weights, ASGM anchor weights with structural novelty, HGM clade metaproductivity, and stepping stones. By default the DGM weights never pick a perfect-score variant as a parent. `skill-creator improve parents <name>` lists the stepping stones for a skill.
- Not built: storage in Grove, DarwinX's preserve-and-extend admission, and refreshing scores after a dependency changes.
- Papers cited in the code: arXiv 2505.22954, 2612.12732, 2510.21614, 2608.07545. Also read for this section, not cited in the code: arXiv 2602.04837, 2610.01073.

### 9. Skills: three new, eight refined

New:
- [research-record-claim-audit](../../../project-claude/skills/research-record-claim-audit/SKILL.md) audits recorded conclusions (dream verdicts, campaign records, lessons) against the evidence available when they were recorded, and states the evidence behind each improvement claim.
- [skill-collection-seam-audit](../../../project-claude/skills/skill-collection-seam-audit/SKILL.md) audits the installed skill set at its seams: alias double-loading, bland triggers, overlapping lanes, dangling anchors, granularity mix.
- [skill-edit-generalization-check](../../../project-claude/skills/skill-edit-generalization-check/SKILL.md) screens a SKILL.md edit drawn from a few failures for overfitting before it is tested, and, when the edited text governs risky actions, replays a paired non-evolving baseline for safety.

Refined: skill-forge, trace-to-skill-inducer, lesson-admission-gate, security-hygiene, failure-anchored-retry-guidance, skill-coload-plan-diff, skill-causal-curation and weakest-runner-skill-check. Each refinement cites its papers in its description. Several of these files sit at the 15,000-character limit, and their authors listed quote-backed additions that did not fit. The first candidate for skill-forge is PhysHow's start-state check: a pass check that the untouched start state already meets is a wrong check.

Three procedures from the picks were folded into skills instead of standing alone: claim-indexed improvement evidence (into research-record-claim-audit), keeping the gates outside what a forge run edits (into skill-forge), and a paired non-evolving safety replay (into skill-edit-generalization-check). A periodic independent audit of the validate, critique and test-triggering gates stays an operator task.

### 10. College concepts

Twelve agent-systems concepts, each with a back-link from an existing concept: `agent-stepping-stone-archives`, `agent-fail-to-pass-verification`, `agent-misevolution`, `agent-elicitation-vs-expansion`, `agent-generation-verification-gap`, `agent-harness-tampering`, `agent-rsi-tax`, `agent-preserve-and-extend-admission`, `agent-metaproductivity-performance-mismatch`, `agent-keep-if-better-is-adaptive-multiple-testing`, `agent-bounded-gate-score-drift`, `agent-metacognitive-self-modification`.

## Deferred, with reasons

- **A role registry for teams and chipsets** (ASGM's action space as data, arXiv 2612.12732, 2610.27531, 2503.13657). Teams already validate their members against agent files. Knockout-based composition needs per-member task scores, and nothing records those yet. The attempt ledger is the first step: once team changes are recorded with scores, knockouts become possible.
- **A shared verified insight pool** (arXiv 2612.17324, 2607.19592, 2612.07455, 2610.14495). No code path writes lessons; the agent writes them under lesson-admission-gate. That skill was refined instead, with the proposer and the verifier kept separate.
- **Recoverability before a change ships** (EvoUndo, arXiv 2608.28363), **a hash-pinned verifier kernel** and **online false-discovery control over the holdout ledger** (arXiv 2612.11856). The ledger has fields for the hashes these need; the checks themselves were not built.
- **A self-modification episode log fed into the next forge run** (arXiv 2609.37968) and **a visible-versus-held-out gap check** (arXiv 2605.21384) were read for the study only.

## Open questions

- Ship gates are pass or fail, so the ledger's deltas, calibration and instrument-changed label stay empty until a scored path records attempts. Recording A/B runs is the obvious next wiring.
- Most acceptance methods assume numeric scores on fixed task sets. Each skill would need a probe set, and with small samples the paired and anytime-valid tests will often return hold. That cost is intended.
- No seed paper defines retention, retirement or compaction for archives or memory. The ledger is append-only and has no retention rule yet.
