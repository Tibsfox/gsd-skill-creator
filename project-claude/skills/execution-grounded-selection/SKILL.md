---
name: execution-grounded-selection
description: >
  Use when choosing among candidate outputs (code, configs, plans), when
  majority voting or a confidence score would pick, or when generated code
  has not been run. Run them on diverse inputs and cluster by behavioural
  fingerprint, not by textual aggregation, log-probability or
  self-confidence. Any execution-based selector dominates
  output-majority voting by 19-52pp; sketch-generated inputs beat random
  fuzz by 11.3pp. Before raising N, check that more candidates add coverage
  (sample by approach when they share one) and that the selector converts
  it. Before fanning out a search, ask whether one agent could finish alone
  and compare with independent agents at equal per-agent budget.
  Distinct from test-oracle-independence (test provenance) and
  redundancy-independence-check (counting checkers). Backed by
  arxiv 2605.08680v1 (Semantic Voting), 2609.36104, 2609.31563, 2611.08615,
  2607.01953, 2601.13735 and 2609.31571. Triggers on choosing among N
  samples, majority votes on code and checking generated output.
user-invocable: true
version: 1.3.0
format: 2025-10-02
triggers:
  - "pick the best candidate"
  - "majority vote on code"
  - "select from N samples"
  - "check the generated output"
  - "behavioural verification of code"
updated: 2026-12-12
status: ACTIVE
source: arxiv 2605.08680v1 (Semantic Voting), 2605.07248v1 (Plan-on-Trigger), 2607.01953 (underspecification semantic collapse), 2609.36104 (generate-transform decomposition), 2609.31563 (team scaling on disjunctive tasks), 2611.08615 (cooperative multi-agent RL swarms, aggregation versus exploration), 2601.13735 (probabilistic confidence in Best-of-N), 2609.31571 (strategically diverse sampling for self-training)
---

# Execution-Grounded Selection

## Why

Output-majority voting (pick the most common string output) is dominated by *any* selector that actually runs the candidates. Semantic Voting (arxiv 2605.08680v1) shows 19-52pp improvement over output voting on code benchmarks. The specific aggregation rule (majority, weighted, MBR-Exec) is statistically indistinguishable once execution evidence is present — *execution is the dominant signal, aggregation is the residual*.

## How

The Semantic Voting pipeline, steps 1-5 (5a, 6, the one-candidate branch and the crash, equality and exclusion rules are this skill's):

1. **Sample N candidates** — generate at temperature > 0 (typical N = 5-10).
2. **Generate diverse inputs** — sketch-generated inputs (derived from candidate population structure) beat random fuzz by ~11pp. If sketch generation is infeasible, fall back to LLM-generated test inputs > random fuzz.
3. **Execute each candidate on each input** — collect (candidate_i, input_j, output_ij) tuples. Crash counts as a distinct fingerprint, not a discard; two crashes match only on the same exception type.
4. **Cluster by fingerprint** — equivalence on `[output_ij for j in inputs]` defines the cluster; outputs compare exactly unless the specification defines an equivalence (a float tolerance, an unordered collection).
5. **Pick the largest cluster.** A cluster that crashes on every input, or misses an expected output the specification gives, is never picked; if none is left, select none and report it. Break ties by 5a, never by candidate self-confidence ("Limit: a confidence score is not a check").
   5a. **Separate a tie by behaviour.** On the inputs where the tied clusters' outputs differ, take the expected output from the specification, not from the candidates (`test-oracle-independence`); add inputs aimed at that difference if the existing ones do not settle it. If exactly one tied cluster matches the specification there, pick it; if none does, select none and report it. If the specification accepts more than one equally or does not say, run `goal-ambiguity-gate`: if the readings diverge materially, ask its one question and wait; if not, use Pareto on execution cost, and report the tie if cost does not separate them.
6. **Check the reading.** For any winner, unless 5a ran it, run `goal-ambiguity-gate` on the request ("Limit: one cluster is not correctness"): if readings diverge materially, ask its one question and wait before taking the cluster as the answer.

**One candidate** (e.g. unrun code under review): sample alternatives at temperature > 0 up to N if you can and run steps 2-6, reporting whether it falls in the winning cluster; otherwise run it on step 2's inputs and check each output against the specification's expected output (`test-oracle-independence`). An input the specification does not decide stays unchecked; a crash or miss is reported, not accepted.

## When to skip

- Generation is deterministic (temperature = 0) — there's nothing to select among; one output still takes the one-candidate check.
- Execution is expensive or has side effects (touches the network, modifies state) — fall back to a dry-run, clustering its per-input outputs (steps 3-6); static analysis gives none, so route it as in the next bullet.
- The output isn't executable (e.g., natural-language summary) — follow step 2 of "Limit: a confidence score is not a check" (a broken-copy-tested scorer, a specification check, or report them as unselected).

## Before raising N: coverage and conversion

Extra calls create candidate opportunity that only some architectures, on some tasks, convert: any accuracy change splits exactly into a proposal-coverage dividend and a downstream transformation change (arxiv 2609.36104). Across eight architectures, three to thirty calls raise accuracy by up to 17 points on GSM8K and GSMHard and at most four on ARC, GPQA and MMLU; no architecture wins across tasks. In teams of up to 30 agents on disjunctive tasks (arxiv 2609.31563), the chance that at least one agent is right grows 5-20 points, yet plurality voting over direct answers realises almost none of it.

Before adding candidates, samples or agents for accuracy, check two things on a small sample of the task at hand. The two-question reading is this skill's design.

1. **Coverage headroom.** Does the share of cases in which at least one candidate is right rise with N? If the candidates fail together, more of them buy nothing.
   1a. **One approach, flat coverage.** If coverage stays flat and the candidates all take the same approach, change how they are sampled before raising N. Have the generating model list substantively different approaches, generate N candidates spread across them (cycling through the list if it is shorter than N), and measure coverage on the same sample against the same-approach set at that N. If the spread set covers no more cases, do not raise N; report that sampling by approach bought no coverage. Otherwise keep sampling by approach and apply checks 1 and 2 to it before raising N. Select among these candidates by behaviour as before.
2. **Conversion.** When a right candidate exists, does the selector pick it? Running the candidates (steps 3-5) is the selector this skill expects to convert it, where plurality voting did not; check conversion on the sample instead of assuming it.

Raise N only where both hold, and report which of the two the extra calls bought.

## Before fanning out a search: can one agent finish alone?

Workers help in two ways; the task's shape decides which. The split and formulas are from arxiv 2611.08615 (an RL study of small-model swarms); the three steps are this skill's design.

- **Aggregation.** Each worker holds or produces a part that the result needs, and no single worker can finish (per-module findings that must be merged into one plan, the parts of a split review). The team succeeds only if every hand-off arrives intact and is used. If each of the N-1 hand-offs to the assembler succeeds with probability q, success is at most N * q^(N-1), which eventually falls off exponentially as N grows for any q below 1, and N workers that each broadcast once produce N(N-1) deliveries to read. More workers make this harder. In the paper, reliable hand-offs left mostly assembly failures.
- **Exploration.** Any single worker could finish if it searched long enough (finding a bug, locating the setting that causes X, triaging a pool of papers). N independent workers already succeed with probability 1-(1-p)^N, which rises with N without any coordination. Coordination pays only by removing duplicate work and by steering workers with each other's findings. In the paper, a communicating swarm beat independent agents at equal per-agent budget by about 7 to 9 points at 4 to 6 agents (only the 6-agent gain survived correction), nothing near the independent ceiling, and nothing when trained without a scripted protocol.

1. **Ask whether one worker could finish alone.** If not, the task is aggregation: set N by the number of real parts, give every hand-off a fixed format, have the assembler wait until each named part has arrived, and check the assembly step itself.
2. **If one worker could finish, compare against independent workers.** The baseline is N workers working alone at the same per-agent budget. Credit a coordinated team only for what it adds over that baseline on this task, and expect added workers to stop paying once independent coverage saturates.
3. **Give exploration workers a fixed claim-and-report protocol** through a shared append-only record rather than free-form messages. Each worker reads the existing claims before choosing, claims an item before starting it, and reports each item when it is found, exhausted or abandoned, with a concrete list of what it covered. Whether coverage was full or partial is computed from that list against the item's scope, which whoever splits the work fixes before the workers start, never taken from the report's own wording or from a scope the reporting worker supplies, and a reader treats a "nothing here" report with partial or unstated coverage as unchecked. In the paper, workers that claimed before reading duplicated 40% of their first claims; "exhausted" reports after seeing at most half a branch were wrong 13% of the time, about two thirds of them still asserting full coverage; reports backed by a full visit were never wrong. Runtimes whose workers cannot message each other can share the record as a file. In gsd-skill-creator it is `tools/fanout-ledger.mjs` (`scope`, `claim`, `report`, `status`).

Limits: 0.6B and 1.7B models, two toy tasks, one training run per condition; prompting a collaboration protocol without training produced no coordination there, a scripted claim-and-report protocol taught by demonstration did. Treat the numbers as direction, not thresholds, and pick no fixed N from them.

## Limit: one cluster is not correctness

Clustering picks the behaviour most candidates share. When the prompt is underspecified, candidates can collapse onto one coherent but wrong interpretation (arxiv 2607.01953: over 10% of MBPP tasks, 3% of HumanEval, 32% of LiveCodeBench), so a dominant cluster shows the candidates agree with each other, not with the user's intent. Step 6 therefore checks the request for open readings with `goal-ambiguity-gate` before the largest cluster is treated as the answer; if you add an oracle to check the winning cluster, take its expected outputs from the specification, not from the candidates (`test-oracle-independence`).

## Limit: a confidence score is not a check

Across model families and reasoning benchmarks, Best-of-N selection by probability-based confidence lost only marginal accuracy when the links between reasoning steps were broken while each step stayed fluent, and not substantially even under hard attention masks blocking prior steps (arxiv 2601.13735); the authors read this as evidence that such metrics largely miss logical structure and track surface fluency or in-distribution priors.

1. **Candidates that can be run safely**, or dry-run ("When to skip"), are separated on their outputs (steps 3-6), never by their confidence.
2. **Candidates that cannot be run**, statically checked ones included, are not picked by probability-based or stated confidence. Before letting another scorer pick (a judge's score, a reward model), test it on two or three candidates. Copy each with the links between its steps broken while every step still reads well (steps out of order, a premise swapped in from another candidate, a conclusion that no longer follows), shuffle copies and originals, have a scorer that did not make the copies score them blind, and check that it ranks every broken copy below its original. If it does not, it reads fluency: decide by a check against the specification instead (record which stated requirements each candidate meets and breaks), or report the candidates as unselected. Report a passing scorer's pick as scorer-selected after a broken-copy test on N cases. Your own comparative judgment cannot take the test (you know which copies you broke), so candidates you would judge yourself, and those with no chain of steps to break (a short summary, a config that cannot be loaded or tested), go straight to the specification check.

## Confidence / failure model

- The abstract of arxiv 2601.13735 reports no result for stated confidence, judge or reward-model scores, or code and config candidates; extending the caution to them, step 5a and the broken-copy test (a judgment check on a few cases, not the paper's experiment) are this skill's. The paper's contrastive causality metric, which selected more faithfully than probability-based approaches, is not computed here.
- In arxiv 2609.31571, models self-trained on strategically diverse samples beat IID-trained ones on hard tasks; its abstract reports nothing on selection, sampling by approach at inference or coverage. Step 1a is this skill's procedure, on the paper's premise that repeated sampling helps only when responses meaningfully differ; the re-measured coverage, not the paper, decides whether N rises.
- Fail-closed default: candidates with no run or dry-run outputs (static analysis alone included) are reported as unselected unless a scorer passed the broken-copy test or a check against the specification decided.

## Integration

- `wrap:verify` and `gsd-verify-work` — pre-merge gate when verification produces multiple candidate fixes.
- `gsd-code-fixer` — when the fixer proposes more than one fix per finding.
- `code-review` — apply this skill before judging the behaviour of generated code nobody has run.
- `relay-sufficiency-gate` — sizes each brief and report of a split search; the fan-out section here says whether to split and how workers share claims.

## Cross-references

- Rosetta concept #9 (Execution-Grounded Selection) — canonical definition
- College: `agent-systems / agentic-code-generation / agent-execution-grounded-selection`
- College: `agent-systems / multi-agent-orchestration / agent-team-scaling-coverage-conversion`
- Related skills: `test-generator` (generates the inputs; pair with this skill for the full loop)
