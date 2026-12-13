# Dreaming and offline consolidation: December 2026 addendum

Addendum to [Memory systems in machine learning, 2025-2026](../memory-systems-2025-2026/README.md), chiefly its chapters on [consolidation and replay](../memory-systems-2025-2026/04-consolidation-replay.md) and [dreaming](../memory-systems-2025-2026/05-dreaming.md). It reads 16 more arXiv papers on offline consolidation and records what gsd-skill-creator built and what it left alone.

## 1. Purpose and method

The question was how to improve this project's offline "dream" pass (src/dream), an advisory, deterministic pass over a markdown memory directory, and its runtime memory (src/memory).

**Search.** The local arXiv corpus built for the December 2026 memory campaign (4,232 papers, June 2025 to 8 December 2026) was screened with a keyword pattern for dream, sleep, offline consolidation, idle time, wake-sleep, replay and reconsolidation terms: 340 matches, 325 of them outside the 76 papers already studied. arXiv API queries for the same terms gave 38 hits from before June 2025 and no new dream paper for 8 to 10 December 2026.

**Reading.** 16 papers were chosen by hand for closeness to an offline consolidation pass over a text memory. None is among the earlier 76. Each was downloaded, converted to text and read in full by its own reader agent, with the text split into parts so that no read was cut. Readers extracted mechanisms, numbers and limitations, each with a verbatim quote, and a script checked every quote against the paper text (515 kept, 0 dropped).

**Limits.** Each paper had a single reader. This document is written from the extracts, not from the papers. In 41 extract items the claim states a number that is not in the item's own quote (arXiv 2609.32049, arXiv 2610.36188 and arXiv 2611.24165). A number appears here only if it stands in the quoted sentence; exceptions carry the words "(reader's figure, not matched to a quoted sentence)", and study sizes without a quote are given in words. The read of arXiv 2604.26311 is partial: its appendices were skimmed.

## 2. The 16 papers

| arXiv | Title | What it does | Evidence |
|---|---|---|---|
| [2504.13171](https://arxiv.org/abs/2504.13171) | Sleep-time Compute: Beyond Inference Scaling at Test-time | Rewrites a stored context offline so later answers need fewer tokens. | Stateful math benchmarks; a code case study of 33 examples. No memory store. |
| [2505.16067](https://arxiv.org/abs/2505.16067) | How Memory Management Impacts LLM Agents: An Empirical Study of Experience-Following Behavior | Controlled study of adding and deleting episodic records. | A synthetic agent and agents on medical, driving and network data. No merging tested. |
| [2601.07121](https://arxiv.org/abs/2601.07121) | ReMIND: Orchestrating Modular Large Language Models for Controllable Serendipity: A REM-Inspired System Design for Emergent Creative Ideation | Separates exploring (dream) from consolidating (judge, rewake) in idea generation. | Not agent memory. Novelty rated by one LLM, no humans. |
| [2604.12034](https://arxiv.org/abs/2604.12034) | Memory as Metabolism: A Design for Companion Knowledge Systems | Design for a markdown wiki: triage, batched consolidation, decay with a structural floor, audit. | Vision paper, no experiments. |
| [2604.20943](https://arxiv.org/abs/2604.20943) | SCM: Sleep-Consolidated Memory with Algorithmic Forgetting for Large Language Models | Concept graph with importance scores, sleep cycles and value-based forgetting. | Prototype on the authors' own tests (fifty noise concepts in one). Self-built baselines. Code not public. |
| [2604.23424](https://arxiv.org/abs/2604.23424) | Evolve: A Persistent Knowledge Lifecycle for Small Language Models | A sleep cycle merges a staging store into a canonical knowledge store. | QA benchmarks (250 questions in one), confidence intervals. Machine-compiled sections, not user memory. |
| [2604.26311](https://arxiv.org/abs/2604.26311) | DreamProver: Evolving Transferable Lemma Libraries via a Wake-Sleep Theorem-Proving Agent | Wake-sleep agent that abstracts, verifies and prunes a lemma library. | Lean proving with a formal verifier. Partial read. |
| [2605.08538](https://arxiv.org/abs/2605.08538) | Human-Inspired Memory Architecture for LLM Agents | Deterministic consolidation, deduplication, decay and graded forgetting. | A real issue-tracker stream (precision proxy, no QA) and LongMemEval. Single runs. |
| [2608.11775](https://arxiv.org/abs/2608.11775) | The Sleeping Agent: What Gist-Based Context Compression Loses and Why | Probes what gist compression drops. | LoCoMo, ten conversations. Bootstrap intervals. LLM judge checked against human labels. |
| [2608.20664](https://arxiv.org/abs/2608.20664) | DreamBench-SWE: A Multi-Session Memory-Hygiene Benchmark for Software Agents | Benchmark where later coding sessions need hidden earlier facts; tests an offline typed-memory pipeline. | Preregistered null. 180 cells per condition, fixture repositories, one model family. |
| [2609.16053](https://arxiv.org/abs/2609.16053) | Retrieval-Driven Memory Reconsolidation for Long-Term LLM Agents | Adjusts graph edges among retrieved memories after each answered question. | LoCoMo and LongMemEval with an LLM judge. Baselines mostly copied. Extra questions generated. |
| [2609.32049](https://arxiv.org/abs/2609.32049) | EngramRAG: Dynamic Usage-Weighted Topology and Synaptic Consolidation for Multi-Hop Agentic Memory | Graph memory with offline deduplication, centrality and pruning by structural load. | LoCoMo retrieval. Retention and contradiction results are synthetic simulations. |
| [2609.34545](https://arxiv.org/abs/2609.34545) | Remember Before You're Asked: MemDream for Self-Probing Memory Evolution | Offline cycles probe a memory graph, diagnose failures, repair and re-probe. | LoCoMo and MemoryAgentBench. Trained adapters. Small conversational graphs. |
| [2610.36188](https://arxiv.org/abs/2610.36188) | Skill Dreaming: Evolving Repository Skills through Pull Request Streams | Builds a skill library from pull requests; aligns new skills with old by typed operations. | SWE-bench Pro and Verified. No variance or seeds reported. |
| [2611.24165](https://arxiv.org/abs/2611.24165) | MemoSync: Co-Managing Developer-Agent Metamemory Across Contexts | The developer approves, scopes and audits each memory a coding agent proposes or uses. | Controlled user study, three conditions. Mechanisms not isolated. |
| [2611.39784](https://arxiv.org/abs/2611.39784) | Sleep-Time Training: From Deployment Experience to Persistent Agent Improvement | Turns each day's agent traces into overnight weight updates. | Synthetic persona, four-day horizon, mock services. |

## 3. What the papers agree and disagree on

### (a) Consolidation loses exact detail unless the detail is protected

arXiv 2608.11775 used gist compression as a probe. A generic gist prompt kept events and participants and dropped when they happened: 3.05% of temporal expressions survived verbatim, and temporal questions scored 0.156 against 0.459 for single-hop questions. One added sentence requiring dates, times and durations verbatim raised preservation to 62.39% and temporal accuracy by +0.314 [0.254, 0.375], n = 315.

arXiv 2608.20664 found the failure at single-character level. A hosted memory service retrieved the right memory, but its LLM fact extraction had not preserved exact tokens (the reader's example: an ASCII hyphen stored as a look-alike Unicode hyphen).

arXiv 2605.08538 found that aggressive clustering with merge cut accuracy to 48.4% [44.0, 52.8], because cluster summaries destroy specific details. Its advice: deduplicate, do not summarize.

In arXiv 2609.34545, replacing reversible soft decay with a hard prune lowered average F1 to 41.04 (−14.10), and over 20 consecutive cycles rare-fact retention and QA F1 fell by roughly 12–13%.

All four agree that exact values are what breaks. They differ on model-written merges: arXiv 2609.34545 reports that none of its 59 merges introduced an unsupported number or date, arXiv 2605.08538 advises against summaries, and arXiv 2609.16053 prefers adding to merging when uncertain.

### (b) Does consolidation beat keeping everything?

arXiv 2608.20664 is a preregistered null. Its offline pipeline (typed memories plus raw evidence) passed 95/180 cells against 89/180 for verbatim event memory; typed memories alone passed 80/180. The clustered test did not reject (permutation p=0.518, Holm p=1.0), and a successor audit gave 83/180 against 82/180. The paper warns that failure to reject is not equivalence. The pipeline retrieved a lower fraction of useful memories (0.264 versus 0.556) but repeated fewer errors (0.142 versus 0.225). Caveat: 18 of 22 first-version traps reward verbatim recall, so verbatim storage is strong by construction.

arXiv 2505.16067 shows that keeping everything is unsafe when records are the agent's own outputs. Adding every record scored below a fixed memory on every agent (55.48 against 67.53 on the synthetic agent). Strict selective addition scored highest (70.95), but its evaluator compares with ground truth and is not deployable. With a noisy judge, utility-based deletion helped one agent and hurt another.

In arXiv 2604.23424, consolidation shrank one store from 442 to 300 sections (−32.1%) with a 1pp accuracy lift; on another benchmark accuracy went from 59.2% to 57.6%, within the confidence interval.

arXiv 2605.08538 reports 97.2% retention precision with a 58% store reduction on its issue stream, +21.8 percentage points over the keep-everything baseline (75.4%), on a proxy metric with no question answering. On LongMemEval it reports parity (70.1% vs. 71.2%) and reads that as a non-destruction bound.

In these four papers no confirmed test shows merging or rewriting raising answer accuracy over a keep-everything store. The accuracy gain in arXiv 2505.16067 comes from strict admission under an oracle evaluator; elsewhere the gains are in size, cost and repeated errors.

### (c) Probes and checks before a write

In arXiv 2609.34545, probe answers are copied verbatim from stored text, never generated (110/110 were exact substrings of the source). A rule-based probe generator exposed retrieval failures more often than the trained LLM generator (0.36 vs. 0.15).

arXiv 2611.39784 checks the checker: before a grader is trusted, a reference policy must score 1.0 and a null trajectory that does nothing must score below 0.1.

arXiv 2608.20664 applies the null control to benchmark items: a trap is valid only if the no-memory run fails it.

arXiv 2604.26311 (partial read) proves every candidate lemma before storing it. Removing iterative library optimization, then clustering, took solved problems from 104 to 76 and then to 53, below the no-library baseline: a large unclustered library was worse than none.

arXiv 2601.07121 puts an independent judge between exploration and consolidation; an idea passes at a consistency score of 4 or greater. Pass rates fell below 50% in some conditions.

The shared habits: keep expected answers verbatim, test a check on a null case, and report a gate's pass rate.

### (d) Forgetting, decay and structural protection

**Usage.** arXiv 2505.16067 deletes a record only after a minimum number of retrievals and a low mean utility in later tasks. arXiv 2604.26311 removes the least-used lemmas at capacity, keeping the library under 100 lemmas.

**Structure.** arXiv 2604.12034 defines "memory gravity" from an entry's place in the dependency graph and evaluates its protection floor apart from recency, so that quiet foundations survive. Its audit suspends the highest-gravity entries, re-runs past queries, then restores, demotes or archives. It has no experiments; the audit's dependence on its query set is left open.

In arXiv 2609.32049, macro-hubs (the anchors of its graph retrieval) have centrality above the mean plus 1.2 standard deviations and degree of at least 3 (checked against the paper's hub equation; the PDF layout kept it out of the quoted sentence). Eviction requires, among other conditions, confidence ≤ 0.10, dormancy over 4 cycles and degree ≤ 1. In a synthetic simulation (100 episodes across 90 simulated days) this kept 100.0% of scaffolding facts, and with a short grace period only 42.0% of new facts survived. Retention (Eq. 5-7) protects every node of degree 2 or more. Neither threshold was varied, and retention was measured in one synthetic simulation of five facts.

**Recency.** In arXiv 2604.20943 a recency weight of 0.4 lifted every new item over the threshold and removed 0% of noise; 0.2 fixed it.

**Deletion.** Several papers avoid hard deletion. arXiv 2609.34545 demotes (best decay factor γ=0.2), arXiv 2605.08538 degrades in levels down to a tombstone, and arXiv 2608.20664 never destroys raw episodes. arXiv 2604.12034 writes an append-only audit record before any state change, and arXiv 2604.20943 recommends audit logging of all forgetting decisions.

The disagreement is usage against structure: one flags what is rarely read, the other protects what is heavily linked. Neither was tested on a file memory.

### (e) Typed operations and supersession

arXiv 2610.36188 gives consolidation a vocabulary: Add, Update, Specialize, Extend, Conflict, Supersede, Keep. Superseded skills are archived and only active ones are retrievable. Quoted ablation rows give task success of 0.67 without supersession, 0.72 without stale filtering and 0.89 for append-only, against 0.93 for the full method (reader's figure, not matched to a quoted sentence). Rewriting all related skills scored 0.82. An LLM chooses the operation and tests verify it.

arXiv 2609.32049 marks a replaced fact with a SUPERSEDES edge and drops such facts at retrieval. On synthetic fact-mutation episodes, dense retrieval without that filter returned outdated facts 70.0% of the time.

arXiv 2609.16053 has supersedes and contradicts edges but never edits node content, so stale content is suppressed, not corrected. arXiv 2608.20664 has a superseded status, yet its ablation without contradiction repair passed 88/180 against 80/180 for typed-only. The paper says operator-level causal claims remain hypotheses.

The papers agree that an outdated entry should be suppressed and kept. Whether contradiction handling pays is shown in one benchmark and one synthetic test, and not in the preregistered one.

### (f) Sleep-time compute and when precomputation pays

arXiv 2504.13171 rewrites a context offline. On its stateful math benchmark this cut the test-time compute needed for equal accuracy by ∼5×, and average cost per query fell by up to 2.5× with 10 queries per context. Limits: little gain when queries are hard to predict from the context, unfavourable total cost with few queries per context, and a baseline slightly ahead at high test-time budgets.

arXiv 2609.16053 restructures from use. Reconsolidation added 2.01 points overall on LoCoMo and 2.13 on LongMemEval. Evidence discovery rose only 3.70% and 5.41%, so the gain is in using retrieved evidence. It needs a usage stream: the authors generated one to six additional questions per LongMemEval sample.

arXiv 2611.39784 is the costly end: overnight weight updates. Its smallest backbone scored 40.8 against 21.8 for the strongest baseline. Training took 12.3 to 20.9 H800 GPU-hours per day, depending on the backbone.

Offline work paid where later use was repeated and predictable.

### (g) The human in the loop

arXiv 2611.24165 is the only paper here with human subjects. The agent proposes memory candidates with a scope and the developer approves each write. After each turn a separate audit gives every injected memory a verdict (violated, shaped, not applicable, no visible effect). Verdicts enter the item's history, and repeated violations trigger a proposal to revise it.

Task performance was 59.8% for the co-managed system, 47.7% for automatic memory and 51.1% for a static markdown file. Monitoring accuracy was 93.6% against 87.1% for automatic memory, and the alignment advantage ran through monitoring.

The study cannot separate its mechanisms. In the formative study no participant continuously maintained memory over time, and one markdown memory file had grown beyond 2,000 lines and could not be reviewed in full.

## 4. What was built from this

| Change | Where | Basis |
|---|---|---|
| Fact-presence check on every merge: a merge is refused when its text drops or changes a number (compared with a neighbouring word), date, path, version, sha, identifier or negated phrase of a source, or states a value no source holds; tokens compared as written, no Unicode folding | src/memory/fact-tokens.ts, src/memory/dream-pass.ts | 2608.11775 (protected temporal expressions), 2608.20664 (look-alike hyphen rewrite), 2605.08538 (deduplicate, do not summarize); local prototype: number-swap detection on the real store rose from 23.6% to 94.3% |
| A merged rule takes its oldest member's timestamp, so the commit gate gives the same verdict at any pass time | src/memory/dream-pass.ts | local measurement (the earlier default refused a lossless plan one minute after the newest memory) |
| Finding-verdict ledger: a reviewer's verdict (real, stale, false-positive, mixed) is stored under a hashed content key, shown as a badge on later dreams, re-opened when a member memory's body changes, and tallied per rule; written only by the explicit command "dream judge" | src/dream/verdicts.ts, src/cli/commands/dream.ts, wiki and eval pages | 2611.24165 (co-managed review with stored decisions), 2601.07121 (log the pass rate of a gate); local finding: 16 of 20 checked text-rule findings were false positives and sessions kept re-reviewing them |
| Append-only log of runtime dream passes (counts and refusal reasons only) and a dream phase that reads it | src/memory/dream-pass-log.ts, src/dream/runtime-passes.ts | 2604.12034 and 2604.20943 (audit records for maintenance and forgetting); arXiv 2609.33013 from the earlier survey |
| Null-store probe control: counts the description probes that become unanswerable when their own memory is removed | src/dream/session.ts (replay phase) | 2611.39784 (graders validated on a reference and a null trajectory), 2609.34545 (probe discrimination) |
| Stale memories split by structural load: those a later memory already supersedes leave the review findings for one info finding; the rest are named as linked from three or more memories or linked from none | src/dream/session.ts (perishability phase) | 2604.12034 (gravity apart from recency), 2609.32049 (degree 3 appears in its hub test, together with a centrality cut; the value is this phase's choice); local measurement: 171 decayed memories sat in three review findings; 151 of them were already declared superseded by a later memory, 3 were linked from three or more memories and 15 from none |
| Body digest per memory in dream records | src/dream/types.ts, src/dream/session.ts | needed by the verdict ledger; lets a later dream tell a content edit from a metadata edit |
| Sweep-aware memory dates keep the new date of a memory whose body changed inside a bulk re-stamp | src/dream/clock.ts | local finding: 9 of 152 memories carried back by the 10 December sweep had real content changes |

The degree threshold cited for arXiv 2609.32049 was checked against the hub equation in the paper text; the phase uses the degree half only, on in-links. arXiv 2609.33013 is covered in [chapter 04](../memory-systems-2025-2026/04-consolidation-replay.md) of the earlier survey.

### Measured on the project's own store after the change (10 December 2026)

One full dream over 381 visible memories, engine 2026-12-10.12:

- **Fact check.** 14 merges were checked and none was refused for facts, so the dream's own union candidates pass. In the prototype that damages each merge on purpose, the check refused 140 of 140 merges with a unique term stripped, 140 of 140 truncated ones, 135 of 135 with a negation dropped and 132 of 140 with one number swapped, and refused no undamaged concatenation. The 8 misses are swaps to a value that another source states beside the same word.
- **Cost of the check.** One real merge that used to pass now fails the length gate, because the kept fact snippets lengthen its candidate: 13 rule candidates where there were 14.
- **Probe control.** 128 of 375 description probes become unanswerable when their own memory is removed. All 375 are answerable on the full store, so for the other 247 another memory holds the answer terms, and a probe distortion of 0 was never evidence about them.
- **Perishability.** Of 171 decayed memories, 151 moved to the info finding and 20 stayed in review findings (3 load-bearing, 15 leaves).
- **Verdict keys.** Between two dreams with one memory body edited and one more session stream written, all 143 review and attention findings kept their key, and the only verdict that would have re-opened was on the finding naming the edited memory. The first version failed this check: counts, ages and percentages in titles and details changed keys and digests from one session to the next, and three findings with one title and no members shared a key. Numbers are now normalised and a member-less finding is keyed by its detail as well.
- **Not yet exercised.** The verdict ledger is empty (143 findings are listed as needing a reviewer), so no verdict has been carried on real data yet. Nothing constructs the runtime memory outside tests, so no runtime pass has been logged and that phase has not run on real data.

## 5. What was not built, and why

**Usage and access logging per memory** (arXiv 2609.32049, arXiv 2505.16067, arXiv 2604.26311, arXiv 2604.20943). These rank or forget by retrieval counts. Here that needs a hook on memory reads, and hooks are installed only by the operator. A usage rule also misreads this store: a rarely used gotcha is not stale.

**Model-written summaries and lemma generation** (arXiv 2604.26311, arXiv 2609.34545). Both generate text with a model and then verify it. The dream is deterministic and writes no memory, and summaries are where exact values are lost (theme a).

**Typed consolidation operations and automatic supersession detection** (arXiv 2610.36188). Choosing an operation needs a judge of which note is newer in meaning; the paper uses an LLM and executable tests. The dream reports memories already marked superseded; automatic detection was not added.

**Embedding-based clustering thresholds.** arXiv 2609.32049 merges near-duplicates at cosine similarity ≥ 0.88, and arXiv 2604.23424 compiles overlaps at 0.85. Each threshold is specific to an embedding model that the dream does not use.

**Weight updates from traces** (arXiv 2611.39784). This project trains no weights. Only the grader checks were taken.

**A grace period for new memories** (arXiv 2609.32049). The dream proposes no age-based retirement of new files, so there is nothing to protect yet.

**Precomputing answers at sleep time** (arXiv 2504.13171). It pays when queries per context are many and predictable, which is not established for this store.

## 6. Open questions

1. **False refusals.** arXiv 2608.11775 warns that a verbatim rate undercounts faithful paraphrase. Measure: refusal counts by reason in the runtime pass log. Judging whether a refusal was lossless needs the refused plan, which the log does not keep.
2. **Non-destruction.** arXiv 2608.20664 found no confirmed gain over verbatim storage, and arXiv 2605.08538 claims only non-destruction on LongMemEval. Measure: description-probe answerability before and after an accepted merge.
3. **Probe discrimination.** arXiv 2609.34545 reports 0.36 for rule-based probes, and arXiv 2611.39784 requires a null case to fail. Measure: the null-store control count as a share of all description probes.
4. **Structural load on a sparse store.** arXiv 2604.12034 has no experiments, and the thresholds of arXiv 2609.32049 are heuristics tested in simulation. Measure: reviewer verdicts on the stale findings, read against the structural split of their member memories.
5. **Verdict memory.** arXiv 2611.24165 reports that participants wanted fewer confirmations. Measure: per-rule verdict tallies across successive dreams, and how often a body change re-opens a verdict.
6. **Supersession without a model.** arXiv 2610.36188 relies on an LLM and tests, and the result in arXiv 2609.32049 is synthetic. Measure: the size of the already-superseded class among stale memories, and reviewer verdicts on the stale findings outside it.
