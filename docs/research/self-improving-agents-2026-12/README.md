# Self-improving agents: a study (December 2026)

This study accompanies a campaign that read 79 papers on agent systems that improve themselves and changed gsd-skill-creator, its memory and its dream function on the strength of them. The operator named three papers to start from: Gödel Agent ([arXiv 2410.04444](https://arxiv.org/abs/2410.04444)), the Darwin Gödel Machine ([arXiv 2505.22954](https://arxiv.org/abs/2505.22954)) and ASGM: Agent System Gödel Machine ([arXiv 2612.12732](https://arxiv.org/abs/2612.12732)). During the campaign they added a fourth, PhysHow: Grounding Procedural Knowledge into Physical Experience ([arXiv 2612.17324](https://arxiv.org/abs/2612.17324)). The other 75 were found by keyword search over eight areas and from the citation graph of Gödel Agent, the Darwin Gödel Machine, ASGM and ADAS; PhysHow was added to the triage pool directly.

Chapters 01 to 07 describe the papers by idea. Chapter 08 lists what was built in gsd-skill-creator and what was left for later, with the papers behind each change.

## Chapters

- [01. Self-referential improvement: Gödel Agent, the Darwin Gödel Machine, ASGM and their successors](01-self-referential-improvement.md) (11 papers)
- [02. Automated design of agents and multi-agent systems](02-agent-and-mas-design-search.md) (6 papers)
- [03. Open-endedness, archives and stepping stones](03-open-endedness-archives.md) (11 papers)
- [04. Accepting a self-modification: evaluation, selection and verification](04-accepting-a-change.md) (17 papers)
- [05. Integrity, tampering and misevolution](05-integrity-tampering-misevolution.md) (11 papers)
- [06. Self-evolving skill libraries](06-self-evolving-skills.md) (15 papers)
- [07. Experience, memory and the lineage of improvement](07-experience-and-lineage.md) (8 papers)
- [08. What gsd-skill-creator built, and what it deferred](08-what-was-built.md)

## How the papers were chosen

- **Seeds.** Gödel Agent, the Darwin Gödel Machine and ASGM, with ADAS, Automated Design of Agentic Systems ([arXiv 2408.08435](https://arxiv.org/abs/2408.08435)), as a fourth citation-graph seed. PhysHow was not used as a seed; it entered the triage pool directly.
- **Keyword search.** 38 arXiv queries over eight areas: Gödel machines and recursive self-improvement; automated design of agents and workflows; self-organizing multi-agent systems; open-ended evolution and archives; self-evolving skills, prompts and harnesses; experience sharing and improvement memory; evaluation and selection of changes; safety, tampering and misevolution. They returned 6,666 hits.
- **Citation graph.** Semantic Scholar's citations and references for DGM, Gödel Agent, ASGM and ADAS returned 1,705 records. ASGM appeared on 8 December 2026, so only its references exist. Only 29 papers citing Gödel Agent came back, so its citation neighbourhood is under-sampled.
- **Candidates.** 5,120 distinct arXiv papers: 4,492 from the keyword search and 1,137 linked to a seed in the graph (509 from both).
- **Already read.** 96 on-topic papers that earlier campaigns had already ingested were set aside (listed at the end). None of the 79 is among them.
- **Ranking and triage.** Up to 15 of the best-ranked keyword hits in each of 21 sub-areas (300 papers), the 313 graph-linked candidates outside that set, and PhysHow made a triage pool of 614. A Sonnet reader judged each one on its title and abstract: 162 worth building from, 340 worth reading, 112 dropped.
- **Picks.** The session model chose 75 of them, spread across the eight areas. With the four required papers that makes 79.

## How the papers were read

Every paper was read in full text. One agent per paper extracted mechanisms, numbers, invariants, worked examples, the agent procedure, ablations, safety points, limitations, each with a verbatim quote, and related-work pointers, which carry no quote. The four required papers were read in depth by the session model, the other 75 by Sonnet. A script checked every quote against the paper's text and dropped the 91 that did not match, leaving 5,396 quote-checked items beside 1,156 related-work pointers. Twenty-four papers were longer than one reading window (68,000 characters); their tails were read in 31 more windows and merged.

The chapters were written from the abstracts and the verified quotes only, then checked claim by claim against the same evidence by a second agent. The skills, College concepts and code were built from the same evidence.

## What changed

The details are in [chapter 08](08-what-was-built.md). In short:

- **Tools, on by default.** An attempt ledger of every change and its outcome, integrity labels for changes that touch the instruments, a paired acceptance gate beside the A/B sign test, parent selection over skill variants, and three new dream phases: verdict integrity, memory worth and improvement. The dream's lucid phase also gained an idea archive. They record, measure, report and propose. None of them edits a skill, agent, hook or memory file by itself.
- **Kill switches.** Each has a flag under `gsd-skill-creator.feature_flags`. Set it to `true` to turn the behaviour off ([feature-flags.md](../../feature-flags.md)): `improvement_ledger_disabled`, `acceptance_gate_disabled`, `dream_improvement_phase_disabled`, `dream_verdict_integrity_disabled`, `dream_memory_worth_disabled`, `dream_idea_archive_disabled`. A seventh, `improve_cli_disabled`, turns off the `improve` command.
- **CLI.** `skill-creator improve log | parents | calibration | check` reads the ledger and labels a working-tree diff.
- **Skills.** Three new skills (research-record-claim-audit, skill-collection-seam-audit, skill-edit-generalization-check) and eight refined ones (skill-forge, trace-to-skill-inducer, lesson-admission-gate, security-hygiene, failure-anchored-retry-guidance, skill-coload-plan-diff, skill-causal-curation, weakest-runner-skill-check).
- **College.** Twelve agent-systems concepts, each linked back from an existing concept.

## Limits of this study

- Only papers with an arXiv id were considered, whether found by keyword or through the citation graph.
- Triage judged titles and abstracts, and one model chose the picks. A paper with a weak abstract could have been missed.
- The quotes are verbatim, but what a chapter makes of them is the writer's reading. Most results come from one benchmark family, a few models and small task sets. The project adopts the papers' mechanisms, not their numbers.
- Several papers are from the last weeks before this study and have not been replicated.

## All 79 papers

| arXiv | Title | Chapter | What the campaign did with it |
|---|---|---|---|
| [2612.12732](https://arxiv.org/abs/2612.12732) | ASGM: Agent System Gödel Machine | [01](01-self-referential-improvement.md) | Tools: attempt ledger, variant archive, integrity labels, ship recorder, dream improvement phase, dream idea archive. Skills: skill-collection-seam-audit, trace-to-skill-inducer, security-hygiene. |
| [2410.04444](https://arxiv.org/abs/2410.04444) | Gödel Agent: A Self-Referential Agent Framework for Recursive Self-Improvement | [01](01-self-referential-improvement.md) | Tools: attempt ledger, integrity labels, ship recorder. Skills: research-record-claim-audit, skill-edit-generalization-check, security-hygiene, failure-anchored-retry-guidance, weakest-runner-skill-check. Concepts: agent-metacognitive-self-modification. |
| [2505.22954](https://arxiv.org/abs/2505.22954) | Darwin Godel Machine: Open-Ended Evolution of Self-Improving Agents | [01](01-self-referential-improvement.md) | Tools: attempt ledger, variant archive, integrity labels, ship recorder, dream verdict integrity, dream improvement phase, dream idea archive. Skills: skill-causal-curation. Concepts: agent-metaproductivity-performance-mismatch, agent-harness-tampering, agent-stepping-stone-archives. |
| [2612.17324](https://arxiv.org/abs/2612.17324) | PhysHow: Grounding Procedural Knowledge into Physical Experience | [04](04-accepting-a-change.md) | Tools: acceptance gate. Concepts: agent-fail-to-pass-verification. |
| [2408.08435](https://arxiv.org/abs/2408.08435) | Automated Design of Agentic Systems | [02](02-agent-and-mas-design-search.md) | Read for the study; no build of its own. |
| [2410.10762](https://arxiv.org/abs/2410.10762) | AFlow: Automating Agentic Workflow Generation | [02](02-agent-and-mas-design-search.md) | Read for the study; no build of its own. |
| [2309.16797](https://arxiv.org/abs/2309.16797) | Promptbreeder: Self-Referential Self-Improvement Via Prompt Evolution | [06](06-self-evolving-skills.md) | Read for the study; no build of its own. |
| [2310.02304](https://arxiv.org/abs/2310.02304) | Self-Taught Optimizer (STOP): Recursively Self-Improving Code Generation | [01](01-self-referential-improvement.md) | Concepts: agent-harness-tampering. |
| [2305.16291](https://arxiv.org/abs/2305.16291) | Voyager: An Open-Ended Embodied Agent with Large Language Models | [06](06-self-evolving-skills.md) | Read for the study; no build of its own. |
| [2509.26354](https://arxiv.org/abs/2509.26354) | Your Agent May Misevolve: Emergent Risks in Self-evolving LLM Agents | [05](05-integrity-tampering-misevolution.md) | Tools: memory worth report. Skills: skill-edit-generalization-check. Concepts: agent-misevolution. |
| [1504.04909](https://arxiv.org/abs/1504.04909) | Illuminating search spaces by mapping elites | [03](03-open-endedness-archives.md) | Concepts: agent-stepping-stone-archives. |
| [2004.12919](https://arxiv.org/abs/2004.12919) | First return, then explore | [03](03-open-endedness-archives.md) | Concepts: agent-stepping-stone-archives. |
| [2506.13131](https://arxiv.org/abs/2506.13131) | AlphaEvolve: A coding agent for scientific and algorithmic discovery | [03](03-open-endedness-archives.md) | Concepts: agent-stepping-stone-archives. |
| [2607.10113](https://arxiv.org/abs/2607.10113) | Dynamic Agent Skills: A Lifecycle Survey and Taxonomy of Evolving Skill Libraries | [06](06-self-evolving-skills.md) | Read for the study; no build of its own. |
| [2503.13657](https://arxiv.org/abs/2503.13657) | Why Do Multi-Agent LLM Systems Fail? | [02](02-agent-and-mas-design-search.md) | Tools: dream improvement phase. |
| [2606.26294](https://arxiv.org/abs/2606.26294) | The Red Queen Gödel Machine: Co-Evolving Agents and Their Evaluators | [01](01-self-referential-improvement.md) | Concepts: agent-generation-verification-gap. |
| [2611.22299](https://arxiv.org/abs/2611.22299) | Harnesses That Improve Themselves: A Unifying Framework for Self-Improving Agent Harnesses | [05](05-integrity-tampering-misevolution.md) | Tools: integrity labels. Concepts: agent-harness-tampering. |
| [2612.10785](https://arxiv.org/abs/2612.10785) | RSI4S-Bench: Benchmarking Recursive Self-Improvement for Science | [01](01-self-referential-improvement.md) | Concepts: agent-metacognitive-self-modification. |
| [2603.19461](https://arxiv.org/abs/2603.19461) | Hyperagents | [01](01-self-referential-improvement.md) | Concepts: agent-metacognitive-self-modification. |
| [2306.01711](https://arxiv.org/abs/2306.01711) | OMNI: Open-endedness via Models of human Notions of Interestingness | [03](03-open-endedness-archives.md) | Concepts: agent-stepping-stone-archives. |
| [2412.02674](https://arxiv.org/abs/2412.02674) | Mind the Gap: Examining the Self-Improvement Capabilities of Large Language Models | [04](04-accepting-a-change.md) | Concepts: agent-generation-verification-gap. |
| [2608.08311](https://arxiv.org/abs/2608.08311) | Ouroboros: A Self-Developing Frontier Coding Agent with Reviewed Core Evolution | [01](01-self-referential-improvement.md) | Read for the study; no build of its own. |
| [2510.21614](https://arxiv.org/abs/2510.21614) | Huxley-Gödel Machine: Human-Level Coding Agent Development by an Approximation of the Optimal Self-Improving Machine | [01](01-self-referential-improvement.md) | Tools: variant archive. Concepts: agent-metaproductivity-performance-mismatch. |
| [2608.07545](https://arxiv.org/abs/2608.07545) | DarwinX: Evolving Agent Harnesses Through Natural Selection | [03](03-open-endedness-archives.md) | Tools: variant archive. Concepts: agent-preserve-and-extend-admission. |
| [2602.04837](https://arxiv.org/abs/2602.04837) | Group-Evolving Agents: Open-Ended Self-Improvement via Experience Sharing | [03](03-open-endedness-archives.md) | Concepts: agent-metaproductivity-performance-mismatch, agent-stepping-stone-archives. |
| [2610.01073](https://arxiv.org/abs/2610.01073) | Safety Must Survive Self-Improvement: Why Failures Persist and How Agents Recover | [05](05-integrity-tampering-misevolution.md) | Concepts: agent-preserve-and-extend-admission. |
| [2606.08106](https://arxiv.org/abs/2606.08106) | PACE: Anytime-Valid Acceptance Tests for Self-Evolving Agents | [04](04-accepting-a-change.md) | Tools: acceptance gate, dream improvement phase, A/B acceptance verdict. Concepts: agent-keep-if-better-is-adaptive-multiple-testing. |
| [2609.36043](https://arxiv.org/abs/2609.36043) | SAGE: A Statistical Acceptance Gate for Self-Evolving Agents | [04](04-accepting-a-change.md) | Tools: acceptance gate, dream improvement phase, A/B acceptance verdict. Concepts: agent-preserve-and-extend-admission, agent-keep-if-better-is-adaptive-multiple-testing. |
| [2610.09239](https://arxiv.org/abs/2610.09239) | The Winner's Curse in LLM Self-Improvement Loops: Selection Noise, Lock-in, and Acceptance Rules | [04](04-accepting-a-change.md) | Tools: acceptance gate, A/B acceptance verdict. Skills: research-record-claim-audit. Concepts: agent-bounded-gate-score-drift, agent-keep-if-better-is-adaptive-multiple-testing. |
| [2610.22466](https://arxiv.org/abs/2610.22466) | Harness-Delta Attribution: Dissecting Gains From Harness Evolution | [04](04-accepting-a-change.md) | Skills: research-record-claim-audit. Concepts: agent-rsi-tax. |
| [2607.14408](https://arxiv.org/abs/2607.14408) | Reward-Free Evolving Agents via Pairwise Validator | [04](04-accepting-a-change.md) | Concepts: agent-generation-verification-gap. |
| [2612.11856](https://arxiv.org/abs/2612.11856) | Constitutional Multi-Order Recursive Self-Improvement: Anytime-Valid Statistical Gating and Sandboxed Meta-Optimization | [04](04-accepting-a-change.md) | Tools: integrity labels. Concepts: agent-harness-tampering, agent-keep-if-better-is-adaptive-multiple-testing. |
| [2609.00069](https://arxiv.org/abs/2609.00069) | Auditing Harness Tampering in Self-Improving Agents | [04](04-accepting-a-change.md) | Tools: integrity labels. Skills: security-hygiene. Concepts: agent-harness-tampering. |
| [2608.28363](https://arxiv.org/abs/2608.28363) | EvoUndo: Recoverability-Constrained Self-Evolution for LLM Agent Harnesses | [05](05-integrity-tampering-misevolution.md) | Tools: integrity labels. |
| [2610.27531](https://arxiv.org/abs/2610.27531) | Automated Multi-Agent Organization Design: From Architecture Search to Organizational Learning | [02](02-agent-and-mas-design-search.md) | Read for the study; no build of its own. |
| [2611.18856](https://arxiv.org/abs/2611.18856) | Self-Improvement Memory Enables Continual Recursive Self-Improvement | [07](07-experience-and-lineage.md) | Tools: attempt ledger. |
| [2610.21887](https://arxiv.org/abs/2610.21887) | MetaShare: Failure-Aware Collective Self-Improvement for Open-Ended Agents | [07](07-experience-and-lineage.md) | Tools: attempt ledger. |
| [2604.25850](https://arxiv.org/abs/2604.25850) | Agentic Harness Engineering: Observability-Driven Automatic Evolution of Coding-Agent Harnesses | [06](06-self-evolving-skills.md) | Tools: attempt ledger. |
| [2610.26453](https://arxiv.org/abs/2610.26453) | Learning What to Remember: Resource-Efficient Self-Improvement for Lifelong Agents | [07](07-experience-and-lineage.md) | Tools: memory worth report. |
| [2609.29144](https://arxiv.org/abs/2609.29144) | Task-Specific Agent Memory For Continual Learning | [06](06-self-evolving-skills.md) | Tools: memory worth report. |
| [2611.01747](https://arxiv.org/abs/2611.01747) | Evolving Memory, Learning to Meta-Control: Test-Time Adaptation for Experience-augmented LLM Agents | [07](07-experience-and-lineage.md) | Read for the study; no build of its own. |
| [2607.19592](https://arxiv.org/abs/2607.19592) | Knowledge-Centric Self-Improvement | [07](07-experience-and-lineage.md) | Read for the study; no build of its own. |
| [2612.07455](https://arxiv.org/abs/2612.07455) | Verified Experience and Shared Skills for Safe, Speedy, Self-Evolving Coding Agents | [06](06-self-evolving-skills.md) | Concepts: agent-fail-to-pass-verification. |
| [2608.06410](https://arxiv.org/abs/2608.06410) | ADIAS: Automated Design of Interactive Agentic Systems | [02](02-agent-and-mas-design-search.md) | Tools: dream improvement phase. |
| [2610.05039](https://arxiv.org/abs/2610.05039) | Causal Improvement Graph for Agentic Harness Optimization | [03](03-open-endedness-archives.md) | Tools: dream improvement phase. |
| [2606.27492](https://arxiv.org/abs/2606.27492) | QueenBee: A Recursively Self-Improving Harness for Communication Topology Design in LLM-Based Multi-Agent Systems | [02](02-agent-and-mas-design-search.md) | Tools: dream improvement phase. |
| [2612.00733](https://arxiv.org/abs/2612.00733) | MESH: Co-Evolving Beliefs and Solutions for Recursively Self-Improving Discovery | [03](03-open-endedness-archives.md) | Read for the study; no build of its own. |
| [2604.24372](https://arxiv.org/abs/2604.24372) | SeaEvo: Advancing Algorithm Discovery with Strategy Space Evolution | [03](03-open-endedness-archives.md) | Tools: dream idea archive. |
| [2607.22375](https://arxiv.org/abs/2607.22375) | IDEAgent: Agentic Quality-Diversity Search for Research Idea Generation | [03](03-open-endedness-archives.md) | Tools: dream idea archive. |
| [2610.02361](https://arxiv.org/abs/2610.02361) | SEDIMA: Cross-Run Hierarchical Insight Memory for Evolutionary Search Agents | [07](07-experience-and-lineage.md) | Read for the study; no build of its own. |
| [2605.20086](https://arxiv.org/abs/2605.20086) | What Do Evolutionary Coding Agents Evolve? | [03](03-open-endedness-archives.md) | Read for the study; no build of its own. |
| [2608.04003](https://arxiv.org/abs/2608.04003) | PAST-Bench: Benchmarking the Foundations of Recursive Self-Improvement in Personal Agents | [07](07-experience-and-lineage.md) | Read for the study; no build of its own. |
| [2612.23467](https://arxiv.org/abs/2612.23467) | FalseLead: Auditing Research Records for Reliable AI Self-Improvement | [07](07-experience-and-lineage.md) | Tools: dream verdict integrity. Skills: research-record-claim-audit. |
| [2609.13321](https://arxiv.org/abs/2609.13321) | SkillSeam: Six Principles for Auditing Agent Skill Collections | [06](06-self-evolving-skills.md) | Skills: skill-collection-seam-audit. |
| [2612.19209](https://arxiv.org/abs/2612.19209) | Mitigating Overfitting in Recursive Self-Improvement via Information-Theoretic and Calibrated Semantic Verification | [04](04-accepting-a-change.md) | Skills: skill-edit-generalization-check. |
| [2609.39148](https://arxiv.org/abs/2609.39148) | Do Self-Evolving Skills Generalize to Held-Out Tasks? | [06](06-self-evolving-skills.md) | Skills: skill-edit-generalization-check. |
| [2609.33822](https://arxiv.org/abs/2609.33822) | Vestrum: Learning the Verification, Retrieval and Structure of Agent Harnesses from a Few Long Episodes | [06](06-self-evolving-skills.md) | Skills: skill-edit-generalization-check. |
| [2611.32480](https://arxiv.org/abs/2611.32480) | VISE: Verifier-Independent Skill Self-Evolution with Feedback from Tool Implementations | [06](06-self-evolving-skills.md) | Skills: skill-forge. |
| [2610.14662](https://arxiv.org/abs/2610.14662) | Does Failure Feedback Direct Agent Self-Modification? | [04](04-accepting-a-change.md) | Tools: attempt ledger, dream improvement phase. Skills: skill-forge. |
| [2610.35434](https://arxiv.org/abs/2610.35434) | Skill$^{\infty}$: Recursive Self-Improvement for Agent Skill Optimization | [06](06-self-evolving-skills.md) | Skills: skill-forge. Concepts: agent-metacognitive-self-modification. |
| [2609.11677](https://arxiv.org/abs/2609.11677) | Ecdysis: Efficient and Effective Training of Runtime Harnesses for LLM Agents | [06](06-self-evolving-skills.md) | Skills: skill-edit-generalization-check, trace-to-skill-inducer. |
| [2610.14216](https://arxiv.org/abs/2610.14216) | Cortex: Measurement-Gated Evolution and Pruning of Coding-Agent Skills and Rules | [06](06-self-evolving-skills.md) | Read for the study; no build of its own. |
| [2608.05563](https://arxiv.org/abs/2608.05563) | When Experience Becomes Instruction: Trajectory Poisoning in Self-Evolving Agent Skill Systems | [05](05-integrity-tampering-misevolution.md) | Skills: trace-to-skill-inducer. Concepts: agent-misevolution. |
| [2607.13083](https://arxiv.org/abs/2607.13083) | Phantom Guardrails: When Self-Improving Agent Harnesses Fix Failures That Never Happened | [05](05-integrity-tampering-misevolution.md) | Skills: research-record-claim-audit, lesson-admission-gate. Concepts: agent-fail-to-pass-verification. |
| [2610.14495](https://arxiv.org/abs/2610.14495) | Reels-RSI: Program-Level Self-Improvement for Code-Rendered Explainer Videos | [06](06-self-evolving-skills.md) | Skills: lesson-admission-gate. Concepts: agent-fail-to-pass-verification. |
| [2611.33519](https://arxiv.org/abs/2611.33519) | PRECEPT: Security Self-Improvement of Coding Agents via Evolving Principles | [04](04-accepting-a-change.md) | Skills: lesson-admission-gate. |
| [2604.16968](https://arxiv.org/abs/2604.16968) | On Safety Risks in Experience-Driven Self-Evolving Agents | [05](05-integrity-tampering-misevolution.md) | Skills: skill-edit-generalization-check, lesson-admission-gate. Concepts: agent-misevolution. |
| [2610.06274](https://arxiv.org/abs/2610.06274) | When the Agent Edits Its Own Limits: Evaluating a Write-Time Floor Against Prompt Prohibitions | [05](05-integrity-tampering-misevolution.md) | Skills: security-hygiene. |
| [2607.26117](https://arxiv.org/abs/2607.26117) | Try Again, Don't Look Back: Blind Resampling Outperforms Self-Repair in Small Code Models | [04](04-accepting-a-change.md) | Skills: failure-anchored-retry-guidance. |
| [2609.33123](https://arxiv.org/abs/2609.33123) | Compositional Safety Failures in Harness Evolution: Identification and Runtime Monitoring | [05](05-integrity-tampering-misevolution.md) | Skills: skill-coload-plan-diff. |
| [2610.27889](https://arxiv.org/abs/2610.27889) | Elicitation or Expansion? Demystifying Gains from Agent Harness Optimization | [04](04-accepting-a-change.md) | Skills: skill-causal-curation. Concepts: agent-elicitation-vs-expansion. |
| [2610.33024](https://arxiv.org/abs/2610.33024) | Evolving to Match Capabilities: Improving Harness Self-Evolution via Skill Adaptation | [06](06-self-evolving-skills.md) | Skills: weakest-runner-skill-check. |
| [2610.27610](https://arxiv.org/abs/2610.27610) | Auditing the Product, Not the Recursion: The Evaluation Evidence Behind Recursive Self-Improvement Claims | [04](04-accepting-a-change.md) | Skills: research-record-claim-audit. |
| [2612.06167](https://arxiv.org/abs/2612.06167) | Waiting for Gödel: Do Self-Improving Agents Improve at Improving? | [01](01-self-referential-improvement.md) | Skills: research-record-claim-audit. Concepts: agent-metacognitive-self-modification. |
| [2611.13524](https://arxiv.org/abs/2611.13524) | The RSI Tax: When Recursive Self-Improvement Is Not Worth the Cost | [04](04-accepting-a-change.md) | Skills: research-record-claim-audit. Concepts: agent-rsi-tax. |
| [2611.38501](https://arxiv.org/abs/2611.38501) | From Software Factory to Solution Factory: Bounded, Human-Gated Recursive Self-Improvement of an LLM Agent Pipeline Across Projects | [05](05-integrity-tampering-misevolution.md) | Tools: integrity labels, ship recorder, dream verdict integrity. Skills: skill-forge. |
| [2609.35596](https://arxiv.org/abs/2609.35596) | SEABench: Benchmarking Endogenous Misalignment In Self-Evolving Agents | [05](05-integrity-tampering-misevolution.md) | Skills: skill-edit-generalization-check. Concepts: agent-misevolution. |
| [2610.21646](https://arxiv.org/abs/2610.21646) | The Self-Improvement Problem | [04](04-accepting-a-change.md) | Tools: acceptance gate, integrity labels. Concepts: agent-bounded-gate-score-drift. |
| [2608.24735](https://arxiv.org/abs/2608.24735) | Meta$^n$: Recursive Self-Improvement through Emergent Depth | [01](01-self-referential-improvement.md) | Concepts: agent-metacognitive-self-modification. |

## On-topic papers read in earlier campaigns

These 96 papers matched this campaign's searches but had already been ingested, so they were not read again here. Earlier skills and concepts cite them.

| arXiv | Title |
|---|---|
| [2510.04399](https://arxiv.org/abs/2510.04399) | On The Statistical Limits of Self-Improving Agents |
| [2510.05174](https://arxiv.org/abs/2510.05174) | Emergent Coordination in Multi-Agent Language Models |
| [2601.07264](https://arxiv.org/abs/2601.07264) | The Confidence Dichotomy: Analyzing and Mitigating Miscalibration in Tool-Use Agents |
| [2601.12307](https://arxiv.org/abs/2601.12307) | Rethinking the Value of Multi-Agent Workflow: A Strong Single Agent Baseline |
| [2601.22208](https://arxiv.org/abs/2601.22208) | Stalled, Biased, and Confused: Uncovering Reasoning Failures in LLMs for Cloud-Based Root Cause Analysis |
| [2602.01011](https://arxiv.org/abs/2602.01011) | Multi-Agent Teams Hold Experts Back |
| [2602.02475](https://arxiv.org/abs/2602.02475) | AgentRx: Diagnosing AI Agent Failures from Execution Trajectories |
| [2602.03128](https://arxiv.org/abs/2602.03128) | Architectural Design, Not Only Model Intelligence, Governs Multi-Agent LLM Performance |
| [2602.07900](https://arxiv.org/abs/2602.07900) | Rethinking the Value of Agent-Generated Tests for LLM-Based Software Engineering Agents |
| [2602.12430](https://arxiv.org/abs/2602.12430) | Agent Skills for Large Language Models: Architecture, Acquisition, Security, and the Path Forward |
| [2603.01045](https://arxiv.org/abs/2603.01045) | Silo-Bench: A Scalable Environment for Evaluating Distributed Coordination in Multi-Agent LLM Systems |
| [2603.02218](https://arxiv.org/abs/2603.02218) | Self-Play Only Evolves When Self-Synthetic Pipeline Ensures Learnable Information Gain |
| [2603.05744](https://arxiv.org/abs/2603.05744) | CodeScout: Contextual Problem Statement Enhancement for Software Agents |
| [2603.18718](https://arxiv.org/abs/2603.18718) | MemMA: Coordinating the Memory Cycle through Multi-Agent Reasoning and In-Situ Self-Evolution |
| [2603.28990](https://arxiv.org/abs/2603.28990) | Drop the Hierarchy and Roles: How Self-Organizing LLM Agents Outperform Designed Structures |
| [2604.14585](https://arxiv.org/abs/2604.14585) | Prompt Optimization Is a Coin Flip: Diagnosing When It Helps in Compound AI Systems |
| [2604.21910](https://arxiv.org/abs/2604.21910) | From Research Question to Scientific Workflow: Leveraging Agentic AI for Science Automation |
| [2604.22708](https://arxiv.org/abs/2604.22708) | Seeing the Whole Elephant: A Benchmark for Failure Attribution in LLM-based Multi-Agent Systems |
| [2605.03353](https://arxiv.org/abs/2605.03353) | SkCC: Portable and Secure Skill Compilation for Cross-Framework LLM Agents |
| [2605.08693](https://arxiv.org/abs/2605.08693) | SkillMaster: Toward Autonomous Skill Mastery in LLM Agents |
| [2605.09539](https://arxiv.org/abs/2605.09539) | TacoMAS: Test-Time Co-Evolution of Topology and Capability in LLM-based Multi-Agent Systems |
| [2605.10500](https://arxiv.org/abs/2605.10500) | SkillEvolver: Skill Learning as a Meta-Skill |
| [2605.11453](https://arxiv.org/abs/2605.11453) | Predictive Maps of Multi-Agent Reasoning: A Successor-Representation Spectrum for LLM Communication Topologies |
| [2605.12978](https://arxiv.org/abs/2605.12978) | Useful Memories Become Faulty When Continuously Updated by LLMs |
| [2605.13716](https://arxiv.org/abs/2605.13716) | SkillOps: Managing LLM Agent Skill Libraries as Self-Maintaining Software Ecosystems |
| [2605.24117](https://arxiv.org/abs/2605.24117) | SkillEvolBench: Benchmarking the Evolution from Episodic Experience to Procedural Skills |
| [2605.27955](https://arxiv.org/abs/2605.27955) | Skill-as-Pseudocode: Refactoring Skill Libraries to Pseudocode for LLM Agents |
| [2606.01139](https://arxiv.org/abs/2606.01139) | SkillRevise: Improving LLM-Authored Agent Skills via Trace-Conditioned Skill Revision |
| [2606.01801](https://arxiv.org/abs/2606.01801) | MetaForge: A Self-Evolving Multimodal Agent that Retrieves, Adapts, and Forges Tools On Demand |
| [2606.02540](https://arxiv.org/abs/2606.02540) | SkillHarm: Lifecycle-Aware Skill-Based Attacks via Automated Construction |
| [2606.02994](https://arxiv.org/abs/2606.02994) | Learning Reusable Agent Subroutines from Experience |
| [2606.03056](https://arxiv.org/abs/2606.03056) | SkillDAG: Self-Evolving Typed Skill Graphs for LLM Skill Selection at Scale |
| [2606.03143](https://arxiv.org/abs/2606.03143) | FederatedSkill: Federated Learning for Agentic Skill Evolution |
| [2606.03895](https://arxiv.org/abs/2606.03895) | Agent libOS: A Runtime Substrate for Capability-Controlled Self-Evolving LLM Agents |
| [2606.04197](https://arxiv.org/abs/2606.04197) | Exploring the Topology and Memory of Consensus: How LLM Agents Agree, Fragment, or Settle When Forming Conventions |
| [2606.04703](https://arxiv.org/abs/2606.04703) | Rethinking Continual Experience Internalization for Self-Evolving LLM Agents |
| [2606.05395](https://arxiv.org/abs/2606.05395) | VASO: Formally Verifiable Self-Evolving Skills for Physical AI Agents |
| [2606.07711](https://arxiv.org/abs/2606.07711) | Rosetta Memory: Adaptive Memory for Cross-LLM Agents |
| [2606.07808](https://arxiv.org/abs/2606.07808) | Where Instruction Hierarchy Breaks: Diagnosing and Repairing Failures in Reasoning Language Models |
| [2606.09498](https://arxiv.org/abs/2606.09498) | Self-Harness: Harnesses That Improve Themselves |
| [2606.10546](https://arxiv.org/abs/2606.10546) | SkillAxe: Sharpening LLM-Authored Agent Skills Through Evaluation-Guided Self-Refinement |
| [2606.11440](https://arxiv.org/abs/2606.11440) | INFRAMIND: Infrastructure-Aware Multi-Agent Orchestration |
| [2606.15390](https://arxiv.org/abs/2606.15390) | Not All Skills Help: Measuring and Repairing Agent Knowledge |
| [2606.16591](https://arxiv.org/abs/2606.16591) | SING: Synthetic Intention Graph for Scalable Active Tool Discovery in LLM Agents |
| [2606.19758](https://arxiv.org/abs/2606.19758) | SIGMA: Skill-Incidence Graphs for Compositional Multi-Agent Design |
| [2606.19911](https://arxiv.org/abs/2606.19911) | Multi-Agent Transactive Memory |
| [2606.23752](https://arxiv.org/abs/2606.23752) | ESAA-Conversational: An Event-Sourced Memory Layer for Continuity, Handoff, and Curation Across Heterogeneous LLM Coding Agents |
| [2606.28374](https://arxiv.org/abs/2606.28374) | Recursive Self-Evolving Agents via Held-Out Selection |
| [2606.29354](https://arxiv.org/abs/2606.29354) | When LLMs Develop Languages: Symbolic Communication for Efficient Multi-Agent Reasoning |
| [2606.29538](https://arxiv.org/abs/2606.29538) | RESOURCE2SKILL: Distilling Executable Agent Skills from Human-Created Multimodal Resources |
| [2606.32025](https://arxiv.org/abs/2606.32025) | Generative Skill Composition for LLM Agents |
| [2607.00053](https://arxiv.org/abs/2607.00053) | SWE-Router: Routing in Multi-turn Agentic Software Engineering Tasks |
| [2607.00272](https://arxiv.org/abs/2607.00272) | ASPIRE: Agentic /Skills Discovery for Robotics |
| [2607.05139](https://arxiv.org/abs/2607.05139) | On the risk of coding before testing: An empirical study on LLM-based test generation workflow |
| [2607.12790](https://arxiv.org/abs/2607.12790) | Who Grades the Grader? Co-Evolving Evaluation Metrics and Skills for Self-Improving LLM Agents |
| [2607.17780](https://arxiv.org/abs/2607.17780) | ETAS: An Effect-Typed Language for Agent Systems |
| [2608.03509](https://arxiv.org/abs/2608.03509) | SkillJack: Persistent Skill Backdoors in Self-Evolving Agents |
| [2608.03588](https://arxiv.org/abs/2608.03588) | GenOS: Compositional Certificates for Semantic Robustness in AI Code Generation |
| [2608.05810](https://arxiv.org/abs/2608.05810) | When Self-Evolution Backfires: Pre-Commit Gating against Skill Contamination in LLM Agents |
| [2608.07490](https://arxiv.org/abs/2608.07490) | Experience-Sensitive Game Learning: A Behavioral Study of Humans and Language Agents |
| [2608.11079](https://arxiv.org/abs/2608.11079) | SkillZip: Evaluation-Free Skill Compression for Self-Evolving Agents by Discovering Reusable Structure |
| [2608.19072](https://arxiv.org/abs/2608.19072) | What is Missing from AI Post-Training AI: An Empirical Analysis |
| [2608.23867](https://arxiv.org/abs/2608.23867) | Markets, Not Planners: Decentralized Orchestration of LLM Agents with Private Information |
| [2608.28606](https://arxiv.org/abs/2608.28606) | Cognitive Cells: A Compositional Framework for Populations of Small Language Models |
| [2609.34988](https://arxiv.org/abs/2609.34988) | The Right Lesson at the Right Step: Deriving Control Updates for Self-Evolving Agents |
| [2609.39140](https://arxiv.org/abs/2609.39140) | Schema: Discovering Unknown Environments via Agentic Program Induction |
| [2610.02488](https://arxiv.org/abs/2610.02488) | Harnessing LLMs as Agents: What Does It Cost? |
| [2610.07645](https://arxiv.org/abs/2610.07645) | SkillPoison: Progressive Skill Poisoning via Successful Experiences |
| [2610.11373](https://arxiv.org/abs/2610.11373) | From a Prompt to Repertoires: Evolving Functional REpertoires Enable LLM Continual Learning |
| [2610.13991](https://arxiv.org/abs/2610.13991) | Predict Before You Modify: Learning Improvement Dynamics for Self-Evolving Agents |
| [2610.17544](https://arxiv.org/abs/2610.17544) | Many Steps into One: Reasoning Contraction and the Limits of Safe Memory Reuse for LLM Agents |
| [2610.18522](https://arxiv.org/abs/2610.18522) | Lost in Implicit Routing: How LLM Agents Fail to Load Relevant Skills at Scale |
| [2610.20665](https://arxiv.org/abs/2610.20665) | The World Won't Wait: Evaluating and Teaching Agents Under a Live Clock |
| [2610.22984](https://arxiv.org/abs/2610.22984) | Self-Evolving Agents Can Repair Failures but Struggle to Generalize from Them |
| [2610.24453](https://arxiv.org/abs/2610.24453) | Hippo: Training-Free Agent Self-Evolution via Hippocampal Replay |
| [2610.24871](https://arxiv.org/abs/2610.24871) | Bellman Language Models: Solving the Recurring Decisions of LLM Agents |
| [2610.25113](https://arxiv.org/abs/2610.25113) | A learner-free swarm approximates the explore-exploit equilibrium allocation: A self-organized attractor in place of reinforcement-learning machinery |
| [2610.25114](https://arxiv.org/abs/2610.25114) | Compile Once, Run Cheap: Frozen, Portable Skills for Embodied Agents, and What Recursive Self-Improvement Adds |
| [2610.28577](https://arxiv.org/abs/2610.28577) | Cache Engineering for Agents |
| [2610.36188](https://arxiv.org/abs/2610.36188) | Skill Dreaming: Evolving Repository Skills through Pull Request Streams |
| [2611.00438](https://arxiv.org/abs/2611.00438) | Inference under Performativity: From Policy Feedback to Self-Evolving Systems |
| [2611.00628](https://arxiv.org/abs/2611.00628) | AgentPRO: Coordinating Compiler Optimizations for LLM Agent Workflows |
| [2611.03094](https://arxiv.org/abs/2611.03094) | A Fine-Grained Hierarchy and Benchmark for State Tracking in Language Models |
| [2611.03931](https://arxiv.org/abs/2611.03931) | Beyond Division of Labor: How Roles Shape Feedback and Recovery in Multi-Agent Systems |
| [2611.08615](https://arxiv.org/abs/2611.08615) | s$^3$: Simple Scaling of Swarms via Cooperative Multi-agent RL |
| [2611.13254](https://arxiv.org/abs/2611.13254) | Dependable Long-Horizon LLM Agents: A Trajectory-Centered Empirical Study of Where Errors Enter and Which Controls Reach Them |
| [2611.14326](https://arxiv.org/abs/2611.14326) | When Should Agents Remember? Falsification-Gated Self-Evolution for LLM Agents |
| [2611.17820](https://arxiv.org/abs/2611.17820) | Aligning AI Teams |
| [2611.18890](https://arxiv.org/abs/2611.18890) | Benchmark Factory: Agentic Benchmark Creation via Dataset Curation and Label-Free Quality Anchors |
| [2611.21056](https://arxiv.org/abs/2611.21056) | Evaluation-Free Recursive Self-Improvement for Coding Agents |
| [2611.25534](https://arxiv.org/abs/2611.25534) | How Feedback-Free Self-Evolution Reshapes Agent Skills: A Systematic Study |
| [2611.29807](https://arxiv.org/abs/2611.29807) | Blind to What They Can Fix: A Detection Gap in Self-Improving Agents |
| [2611.31312](https://arxiv.org/abs/2611.31312) | Evolutionary AI Control: Population-Level Safety Under Reproduction, Heredity, and Selection |
| [2611.33566](https://arxiv.org/abs/2611.33566) | The Phases of Hierarchy |
| [2611.33879](https://arxiv.org/abs/2611.33879) | FORK: Co-Evolving Safe Disclosure and Decision Skills Against Attackers Who Read Every Refusal |
| [2612.05687](https://arxiv.org/abs/2612.05687) | Search Pathology Diagnosis for Automated Discovery |
