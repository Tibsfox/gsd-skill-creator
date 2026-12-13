# 18. Proposals: tools and procedures

This chapter turns the picked papers whose outcome was "tool-input" or "procedure" into written proposals. The operator chose not to build new `src/` code in this campaign, so nothing described here exists yet. Each entry states what would be computed or changed, where it would sit among the modules, skills, hooks and campaign scripts that exist today, how to test it against what its paper's abstract reports, what would make it not worth doing, and a rough size. Papers that serve one purpose share a proposal, giving seventeen tool proposals and ten procedure proposals. Every path named was read; a path marked "(new)" does not exist, and a statement that something is absent is the result of a search.

Most entries share one theme: a pass, a score or an agreement is itself a claim that needs a check. The rest supply algorithms (budgets, partitioning, quorum termination, lineage, two-sample tests, sparsification) for places that now rely on fixed limits or hand judgment. Figures attributed to papers come only from their abstracts; where an abstract gives no formula or cutoff, the proposal says so.

## Tool proposals

### Contracts with delegation-aware budgets

**Papers.** [Agent Contracts: A Formal Framework for Resource-Bounded Autonomous AI Systems](https://arxiv.org/abs/2601.08815) (arXiv 2601.08815, 2026-01-13), here Agent Contracts.

*Campaign: a tool proposal, specified in chapter 18 (target: new:agent-contract-budget).*

**What the paper shows.** An Agent Contract unifies input/output specifications, multi-dimensional resource constraints, temporal boundaries and success criteria with explicit lifecycle semantics, and conservation laws keep delegated budgets within the parent's constraints. Four experiments show 90% token reduction with 525x lower variance in iterative workflows and zero conservation violations in multi-agent delegation.

**What it computes.** A contract record: id, optional parent, expected inputs and output schema, a limit per resource dimension (tokens, tool calls, wall-clock time), a deadline, a success check, a mode and a lifecycle state (the abstract lists no states; drafted, active, fulfilled, violated, expired and cancelled would do). The conservation check, one reading of "delegated budgets respect parent constraints": when a parent opens a child, for every dimension the parent's spend plus the limits of its open children must not exceed the parent's limit; otherwise the delegation is refused with a structured reason. A closed child returns its unspent budget. Output: accept or refuse, and a ledger of reservations and spend.

**Where it would live.** The `token-budget` skill describes a convoy budget as the aggregate ceiling over per-agent limits (`500K` and `100K` tokens by default) with structured stop reasons; a search of it finds nothing about an agent delegating to children of its own. `src/token-budget/ceiling-substrate.ts` compares a usage percentage with `token_budget.max_percent` and, by its header, has one comparison-only production caller. The contract would be a pure module beside it, `src/token-budget/contract.ts` (new), called first by the fan-out scripts (`workflowScript` in the campaign's `prompts-18m.mjs`, `tools/workflows/decompose-build.mjs`) to reserve one child per agent before dispatch.

**How to test.** A property test over random delegation trees: no accepted sequence may leave children's limits above the parent's. Replay one iterative workflow with and without a contract and compare spend and its spread across repeats, with the paper's 90% and 525x as reference points, not targets.

**Risks.** Unless the workflow runtime reports usage per agent, the check counts agents and time but not tokens, and an overrun is recorded rather than prevented. If the binding constraint lies outside a single run, contracts add bookkeeping without changing decisions.

**Size.** Medium.

### Rule checks over what agents did

**Papers.** [Testing What Agents Do: An Open Checklist of 110 Test Designs and an Offline, Deterministic Runner for Tool-Using LLM Agents](https://arxiv.org/abs/2612.11767) (arXiv 2612.11767, 2026-11-17), here the Agentic AI Test Checklist.

*Campaign: a tool proposal, specified in chapter 18 (target: new:agent-action-test-runner).*

**What the paper shows.** The checklist has 110 test designs for agent actions in seven classes (terminal state, dependency ordering, handover and authorisation, prompt injection from untrusted content, tool allowlists, state drift across turns, metamorphic consistency), 47 marked P0. Its runner, agentest, executes 130 checks as rules over OpenTelemetry GenAI traces, the A2A AgentCard and MCP tool annotations, with no account, network or LLM judge; repeated runs over 113 bundled agents gave byte-identical results. Each check returns pass, fail or n/a, and missing evidence yields n/a, never a pass.

**What it computes.** A deterministic rule runner. Inputs: a tool trace, the definition of the agent that produced it (the `tools:` line of a file under `project-claude/agents/`), and a task record naming the expected end state. Output per rule: pass, fail or n/a, with the trace lines as evidence. First rules, from the classes today's traces can support: tool allowlist (no call to a tool outside the agent's `tools:` list; `gsd-verifier.md` declares `tools: Read, Bash, Glob, Grep` and says it has read-only access, so a Write or Edit in its trace fails); terminal state (a reported success has the artifact it names on disk); dependency ordering (an edit is preceded by a read of the same file); handover (a dispatch carries a brief). Any rule whose field the trace lacks returns n/a.

**Where it would live.** `project-claude/hooks/observe-tool-trace.cjs` writes one compact line per tool call while an observation session is active (the file for Read, Edit and Write, a clipped command for Bash, the pattern for Grep and Glob, only the subagent type or description for Task or Agent). `tools/session-retro/analyze-trace.mjs` reads it and already flags write-without-read, long shell calls and read-edit cascades. The runner would sit beside it as `tools/session-retro/check-actions.mjs` (new).

**How to test.** Run twice over the same traces, once with networking disabled, and diff the outputs byte for byte. A verifier trace containing a Write must fail; a trace missing the needed field must return n/a. Validate with the label-locked protocol the abstract describes (labels locked before predictions, two independent labellers, a human audit).

**Risks.** The project's traces are not OpenTelemetry GenAI traces, so agentest cannot read them without an adapter, and designs written for those artifacts may assume fields the hook does not record. If most rules come out n/a, the first deliverable is richer capture (see "Record what each agent saw"), not the runner.

**Size.** Medium.

### A behavioural-gap scan for test suites

**Papers.** [Beyond Coverage and Kill Scores: Empirically Measuring Test Suite Behavioural Gaps](https://arxiv.org/abs/2606.10417) (arXiv 2606.10417, 2026-06-09), here the behavioural-gap study.

*Campaign: a tool proposal, specified in chapter 18 (target: new:behavioural-gap-scan).*

**What the paper shows.** The approach extracts expected method-level behaviours from documentation and source code, maps them to existing tests and reports the unvalidated ones. On ten Java libraries with 8,922 methods it extracted 20,729 behaviours with 93.1% precision and conservatively estimated that 17.5% remain entirely untested; EVOSUITE and ASTER failed to validate at least 20.6% and 27.1%. Most untested behaviours sit in methods with high line coverage, and over half persist in methods with high mutation kill score.

**What it computes.** For one module: (1) extract behaviour statements, each a condition and an expected effect, from the module header, the function documentation and the branches of the code (a model step that quotes its source line); (2) map each behaviour to test cases in the module's test file, citing the asserting line; (3) report the unmapped behaviours and the gap, unmapped over extracted. Output: one JSON record per module.

**Where it would live.** Many `src/` modules carry rule-bearing headers; `src/dream/verdicts.ts`, for example, states that a verdict is carried only while its evidence is unchanged and that a frontmatter-only edit does not re-open it, each a behaviour to look for in the tests. Existing tooling is structural: `tools/check-tools-test-coverage.mjs` asserts that every vitest file under `tools/` and `scripts/` is in the include list, and the `skill-coverage-gate` skill does the analogous job for SKILL.md instructions. The scan would be a report-only script, `tools/behaviour-gap-scan.mjs` (new).

**How to test.** Hand-label the behaviours of a few modules first and measure extraction precision against those labels, with the paper's 93.1% as a reference. Then check whether gaps fall in functions with good line coverage, as the paper found for methods.

**Risks.** Extraction and mapping are model judgments, a test that names a behaviour may not assert it, and the evidence comes from Java. Stale headers make the scan measure documentation drift instead. It should report, never gate, until its precision here is known.

**Size.** Medium.

### An intervention check on review findings

**Papers.** [CIVER: Causal Intervention Verification for Reliable Code Review](https://arxiv.org/abs/2610.36010) (arXiv 2610.36010, 2026-10-26), here CIVER.

*Campaign: a tool proposal, specified in chapter 18 (target: new:review-finding-intervention-check).*

**What the paper shows.** CIVER couples a review module, an intervention module that generates repair-oriented perturbations, and a verifier module that scores review reliability; jointly optimized by expert iteration, they identify genuine defects by responding to targeted repairs while staying stable under unrelated changes. On SWE-Review-Bench it correctly identifies 77% of genuine defects through targeted repairs.

**What it computes.** An inference-time version of the idea, without CIVER's joint training. For each finding on a diff: generate a minimal repair that addresses only that finding, and an unrelated change elsewhere in the diff that should not matter (renaming a local, reordering imports); re-run the reviewer on both versions. A finding is genuine when it disappears under its repair and persists under the unrelated change, unsupported when it persists under its repair or disappears under the unrelated change, and undetermined otherwise. The repair diff is kept as evidence and as a candidate fix.

**Where it would live.** `tools/ship-review/adversarial-ship-review.mjs` runs parallel dimension reviewers, an adversarial verify step, a synthesis judge and a fix-now list; its reviewers are read-only. The check would be a variant of its Verify phase, with the reviewer prompt from the `code-review` skill. `src/dream/verdicts.ts` stores verdicts (real, stale, false-positive, mixed) and computes precision per rule, a vocabulary that could record the outcomes.

**How to test.** Take findings from past ship reviews whose fate is known (fixed and confirmed, or dismissed) and measure agreement with the check. The 77% belongs to a trained system on SWE-Review-Bench; an untrained prompt pipeline should be expected to do worse and must be measured before it decides anything.

**Risks.** Repairs need a scratch worktree, each finding costs a repair and two extra reviews, and run-to-run variation means each arm needs repeats. If most findings are cheap to fix, fixing beats verifying.

**Size.** Medium.

### Quorum termination for redundant agents

**Papers.** [Reaching Agreement Among Reasoning LLM Agents](https://arxiv.org/abs/2512.20184) (arXiv 2512.20184, 2025-12-23), here Aegean.

*Campaign: a tool proposal, specified in chapter 18 (target: new:quorum-refinement-termination).*

**What the paper shows.** Fixed loop limits and barrier synchronization waste computation, incur straggler latency and risk finalizing transient agreements. The paper gives a formal model of multi-agent refinement and a consensus protocol, Aegean, whose serving engine detects a quorum incrementally across concurrent agents and terminates early when sufficient agents converge. On four mathematical reasoning benchmarks it provides provable safety and liveness guarantees while reducing latency by 1.2–20× compared to state-of-the-art baselines, maintaining answer quality within 2.5%.

**What it computes.** An incremental detector. Input: a stream of (agent, round, answer) events from several agents working on the same question, and an equivalence function on answers. State: for each answer class, the agents whose latest answer is in it. Rule: decide when some class holds a quorum of agents, optionally requiring that it persist for some rounds so that a transient agreement is not finalized. The abstract gives no quorum size and no persistence rule, so both are parameters until taken from the paper. Output: the decided answer, the agents that can be cancelled, and the agreement trace.

**Where it would live.** It applies only where several agents answer one question; the campaign's `workflowScript` waits on `parallel(...)` over different batches, which is not that case. `src/critique/review.ts` runs every stage once, concurrently, and waits for all; `src/eval/convergence-detector.ts`, used by `src/critique/loop.ts`, declares convergence after a window of passing iterations. The detector would be `src/orchestration/quorum.ts` (new), on the model of `src/orchestration/anytime-gate.ts`, a gate fed one observation at a time.

**How to test.** Simulate stochastic agents with known answer distributions and replay recorded multi-agent runs: the early decision should match the answer a full barrier would have reached, and the time saved is measured. The 1.2–20× and the 2.5% band are reference points from mathematical reasoning benchmarks.

**Risks.** Redundant agents on one question are rare here, and agents sharing a model tend to fail on the same cases (the `redundancy-independence-check` skill), so a same-model quorum can converge early on a wrong answer. Without cancellation in the runtime, early termination saves waiting but not cost.

**Size.** Small for the detector; medium with runtime cancellation.

### Code-bound freshness fingerprints for skills and concepts

**Papers.** [Executable Code Knowledge: Code as a Native, Validation-Carrying Knowledge Representation for AI Coding Agents](https://arxiv.org/abs/2608.16295) (arXiv 2608.16295, 2026-08-17), here ECK.

*Campaign: a tool proposal, specified in chapter 18 (target: new:code-bound-freshness-fingerprint).*

**What the paper shows.** An Executable Code Knowledge Unit is a source-bound object combining identity, semantics, behaviour, contracts, evidence, relations, provenance, validation state and a query interface; the Python prototype supports exact changed-line impact and freshness checking. Across three real Python repositories and 26 controlled patch tasks, exact changed-line impact matches independently authored labels on all 26 patches (12 unit links; precision, recall and F1 all 1.000), and AST-bounded fingerprints classify 50 positive changes and 17 unrelated same-file controls correctly, whereas static rules snapshots detect none of the 50 stale cases.

**What it computes.** For each knowledge item that describes a code unit (a skill fact, a concept claim, a memory about a module): a binding (path plus a selector such as an exported function) and a fingerprint, a hash over the unit's syntax subtree (dropping whitespace and comments is a choice made here; the abstract says only "AST-bounded"). On a patch, the changed lines give the touched units, and items bound to them are marked stale with the hunk attached; items bound to untouched units in the same file stay fresh, and a unit that cannot be found is a lost binding, never fresh.

**Where it would live.** The `skill-staleness-check` skill already asks authors to record a replayable check with each version-specific fact (a help line, a path test, a key lookup) and to replay those checks on an upgrade. Fingerprints are the same idea for facts about this repository's own code. `src/dream/fingerprint.ts` shows the house pattern, `sha256` digests over sorted inputs with no text stored, and `src/dream/verdicts.ts` re-opens a verdict when a member memory's body changes. The binder would be a module beside `src/dream/fingerprint.ts`, parsing with the TypeScript compiler the project already uses.

**How to test.** Build a fixture set modelled on the paper's: patches that change a bound unit (expect stale) and patches that change other code in the same file (expect fresh). A whole-file hash is the baseline that should flag every same-file control.

**Risks.** Only items that cite a code unit can be bound, and many skill facts concern external tools. If few items cite code units, the value is low.

**Size.** Medium.

### Cohesion-aware partitioning of coding work

**Papers.** [When Parallelism Pays Off: Cohesion-Aware Task Partitioning for Multi-Agent Coding](https://arxiv.org/abs/2606.00953) (arXiv 2606.00953, 2026-05-31), here Co-Coder.

*Campaign: a tool proposal, specified in chapter 18 (target: new:cohesion-aware-task-partitioner).*

**What the paper shows.** Orchestration is posed as graph partitioning: decomposition can shorten critical-path computation, but cross-agent dependencies require costly context transfer. Co-Coder builds dependency graphs by static analysis, isolates structural hub files, partitions by community detection, and runs a dependency-aware scheduler. Across 28 real-world tasks on DevEval and CodeProjectEval it lifts pass rate by up to 14.0%, achieves up to a 2.10x wall-clock speedup and reduces API cost by up to 35% against sequential and file-based parallel baselines and Claude Code with Agent Teams, with the largest gains on the most dependency-dense projects.

**What it computes.** From the files a task will touch and their import graph: take out hub files with many dependents into a serial step (the abstract gives no hub rule, so the cutoff is a parameter), run community detection on the rest, and schedule dependent communities in order and independent ones in parallel. Output: partition, schedule, and the cross-partition edges that name the context each agent must be handed.

**Where it would live.** `src/graph/leiden.ts` implements Leiden community detection over a weighted undirected graph, with a seeded generator so the same graph and seed give the same partition; the community-detection step can call it. `tools/workflows/decompose-build.mjs` runs parallel bounded file-rewrite agents, each rewriting the files assigned to it; the partitioner would compute that assignment for code work, as a script beside it.

**How to test.** On past multi-file milestones, compare cross-partition import edges with the hand split; on new tasks, compare pass rate, wall clock and cost with serial execution and a file-based split, expecting the largest differences on dependency-dense tasks.

**Risks.** Many fan-outs here are content rewrites with almost no import edges, where partitioning adds nothing, and parallel agents in one repository pay a coordination cost (see "Weigh parallel coding against serial work").

**Size.** Medium.

### A judge-validation kit: agreement statistics, audit sample sizes and confidence-diversity triage

**Papers.** [LLM-as-a-Judge: Rapid Evaluation of Legal Document Recommendation for Retrieval-Augmented Generation](https://arxiv.org/abs/2509.12382) (arXiv 2509.12382, 2025-09-15), here the legal-RAG judge study; [Augmenting Human Evaluation with LLM Judges: How Many Human Reviews Do You Need?](https://arxiv.org/abs/2605.16354) (arXiv 2605.16354, 2026-05-08), here the two-stage design; [A Confidence-Diversity Framework for Calibrating AI Judgement in Accessible Qualitative Coding Tasks](https://arxiv.org/abs/2508.02029) (arXiv 2508.02029, 2025-08-04), here confidence-diversity.

*Campaign: a tool proposal, specified in chapter 18 (target: new:judge-agreement-protocol).*

*Campaign: a tool proposal, specified in chapter 18 (target: new:judge-audit-sample-sizer).*

*Campaign: a tool proposal, specified in chapter 18 (target: new:confidence-diversity-triage).*

**What the papers show.** The legal-RAG study finds Krippendorff's alpha can mislead in the skewed distributions typical of AI system evaluations and recommends Gwet's AC2 and rank correlations for judge selection, with the Wilcoxon Signed-Rank Test and Benjamini-Hochberg corrections for system comparisons. The two-stage design judges every item, has humans rate a subsample, and uses a doubly robust estimator, robust to a wrong prediction model because the missingness model is known by design; its asymptotic variance sets the sample sizes for a target power. Confidence-diversity found, over 5,680 coding decisions from eight LLMs, that mean self-confidence tracks inter-model agreement (Pearson r=0.82) and that adding normalised Shannon entropy explains it almost completely (R-squared=0.979, likely reflecting task simplicity); its three-tier workflow auto-accepts 35 percent of segments with less than 5 percent error.

**What it computes.** (a) `agreement(judge, human)` returns Gwet's AC2 and rank correlations, alpha shown but not used for selection; `compare(A, B, items)` runs a Wilcoxon signed-rank test per metric with a Benjamini–Hochberg adjustment. (b) `designAudit` takes judge scores, item types, a pilot of paired human ratings and a target power, and returns a human sampling probability per type and a sample size. The abstract does not print the estimator; the textbook doubly robust form adds to each judge-based prediction the human residual weighted by the inverse sampling probability, and the paper's form should be checked against it. (c) `triage(item)` combines mean self-confidence and normalised label entropy into an accept, spot-check or human tier, with thresholds fitted on audited items since the abstract gives none.

**Where it would live.** `src/ab-harness/stats.ts` implements a paired sign test (citing Wilcoxon only for ties), `src/ab-harness/sample-size.ts` returns heuristic sample sizes by tractability class, and `src/evaluator/ab-evaluator.ts` uses a two-sample t-test; a search of `src/` found no Krippendorff, Gwet or Benjamini–Hochberg code. The judges to validate are the critique stages (`src/critique/review.ts`), the router in `src/cli/commands/test-triggering.ts`, and the admit stage that `prompts-18m.mjs` frames as a second, independent admission reader. (a) and (b) would be `src/ab-harness/judge-agreement.ts` and `src/ab-harness/judge-audit-design.ts` (new).

**How to test.** (a) On synthetic skewed ratings, alpha should come out low while raw agreement is high; simulated null comparisons check the false-discovery rate. (b) With a known mean and a deliberately wrong judge model, the estimate should stay unbiased and the computed sample size reach the target power. (c) On operator-audited campaign items, measure the auto-accept share and its error; 35 percent at under 5 percent error is the paper's figure for an easy task, not a target.

**Risks.** Triage needs labelers that differ; the `redundancy-independence-check` skill counts checkers sharing model, brief, context and evidence as one vote, so entropy across same-model stages overstates independence. The audit design needs human ratings, and the operator's time is the scarce input.

**Size.** Medium in total; each function is small.

### Bias-minimizing weights for an interacting panel

**Papers.** [Susceptibility optimization for wisdom of crowds: A social power reformulation and realization framework](https://arxiv.org/abs/2611.03240) (arXiv 2611.03240, 2026-11-02), here the social-power paper.

*Campaign: a tool proposal, specified in chapter 18 (target: new:social-power-susceptibility-optimizer).*

**What the paper shows.** Under the Friedkin-Johnsen model, agents' susceptibilities and the influence network fix each agent's social power, the weight its initial estimate carries in the collective estimate. Minimizing squared collective bias over susceptibilities is nonconvex, so the paper first solves a quadratic program over the probability simplex for the social power (under uniform-sign biases it concentrates on the least biased agents; under mixed-sign biases a linear-time construction applies), then realizes it with closed-form susceptibilities via the Laplacian pseudoinverse and eigenvector centrality, at worst cubic cost in the number of agents when realizability holds.

**What it computes.** From a signed bias estimate per agent and the influence matrix: stage one returns target weights on the simplex (if the collective bias is the weighted sum of agent biases, uniform signs put the weight on the smallest bias and mixed signs admit cancelling weights); stage two returns the realizing susceptibilities from the paper's closed form, with the realizability verdict.

**Where it would live.** It fits only a panel that produces numeric estimates and reads each other's outputs. In `tools/ship-review/adversarial-ship-review.mjs` only the synthesis judge reads all reviewers, and the stages in `src/critique/review.ts` do not see each other. A module would be `src/ab-harness/panel-weights.ts` (new).

**How to test.** Reproduce the uniform-sign result on synthetic data, then simulate the Friedkin-Johnsen dynamics to convergence and check that the closed-form susceptibilities realize the target weights; time the solver against the cubic bound.

**Risks.** It needs audited bias estimates, and nothing shows that LLM agents reading each other follow the Friedkin-Johnsen model. Without interacting numeric panels, stage one reduces to weighting by audited bias; not worth building until such a panel exists.

**Size.** Small for stage one; medium for both.

### Turning scores into decisions: conformal abstention and a thresholding check

**Papers.** [Pause and Reflect: Conformal Aggregation for Chain-of-Thought Reasoning](https://arxiv.org/abs/2605.14098) (arXiv 2605.14098, 2026-05-13), here conformal aggregation; [When to Trust Confidence Thresholding: Calibration Diagnostics for Pseudo-Labelled Regression](https://arxiv.org/abs/2605.12780) (arXiv 2605.12780, 2026-05-12), here the thresholding diagnostic.

*Campaign: a tool proposal, specified in chapter 18 (target: new:conformal-cot-abstention).*

*Campaign: a tool proposal, specified in chapter 18 (target: new:pseudo-label-threshold-safety-diagnostic).*

**What the papers show.** Conformal aggregation replaces majority voting over sampled reasoning paths with weighted score aggregation and calibrates abstention by conformal risk control, with finite-sample guarantees on the confident-error rate (answering and being wrong); under score separability abstention provably improves selective accuracy, predictable in closed form from calibration data alone. On GSM8K it reaches 90.1% selective accuracy abstaining on fewer than 5% of problems, against 82.3% for majority voting. The thresholding diagnostic gives the attenuation bias that thresholding a calibrated score induces in a downstream regression coefficient, predicted before inference from V* = E[Var(p|X)], the residual score variance after partialling out downstream controls X; V* = 0 iff p is a deterministic function of X, and a (V*, κ) rule says whether thresholding is safe.

**What it computes.** (a) For a question answered by several samples, one form of the rule: each candidate answer's aggregate score is the sum of its paths' scores; answer when the leading answer's share reaches a threshold calibrated on held-out questions so that the confident-error rate stays at or below a chosen level, else abstain. The abstract names three score classes without defining them. (b) For a pipeline that counts or regresses on thresholded labels: regress the calibrated score on the downstream controls, report V* as the mean residual variance and the predicted attenuation. The abstract does not define κ or the decision boundary; both come from the paper.

**Where it would live.** The `execution-grounded-selection` skill selects by running candidates; (a) covers answers that cannot be run. `src/calibration/threshold-optimizer.ts` picks a threshold by grid search for F1 with no error-rate guarantee, and the previous scan's study (`docs/research/arxiv-18-month-scan-2025-2026/10-proposals.md`) already proposes small-sample conformal thresholds whose calibration code (a) would share. For (b), `TRIAGE_SCHEMA` in `prompts-18m.mjs` turns model judgments into hard verdicts and tiers.

**How to test.** (a) On questions with known answers sampled several times, check the realized confident-error rate against the target across calibration splits, and compare with majority voting. (b) Replicate a controlled simulation and check that the attenuation observed matches the attenuation predicted from V* before inference, including near the boundary V* = 0.

**Risks.** (a) needs several samples and a labelled calibration set, and its guarantee fails if the question mix shifts. (b) needs calibrated probabilities and a downstream regression, which the campaign's tiers are not; until a classifier score is counted or regressed, it is not worth building.

**Size.** Small each.

### Flagging invalid test items from response patterns

**Papers.** [Fantastic Bugs and Where to Find Them in AI Benchmarks](https://arxiv.org/abs/2511.16842) (arXiv 2511.16842, 2025-11-20), here the benchmark-bugs paper.

*Campaign: a tool proposal, specified in chapter 18 (target: new:benchmark-item-validity-flagger).*

**What the paper shows.** Building on the common assumption that the mean score summarizes performance, which implies a unidimensional latent construct, the framework derives an expected range for each item's response-pattern statistics and flags items whose estimates fall outside it for expert review. Across nine widely used benchmarks it guides expert review to problematic questions with up to 84% precision, and an LLM-judge first pass reduces human effort further.

**What it computes.** Input: a matrix of item outcomes across evaluated runs or backends. For each item, statistics such as difficulty and item-rest correlation, with expected ranges under a one-factor model (for example by simulating from the fitted model); the abstract does not name the statistics. Output: flagged items with the statistic, the range, and the outcomes that put it outside.

**Where it would live.** `src/eval/multi-model-benchmark.ts` runs a skill's eval suite against several backends and reports per-model pass rates; the item outcomes it aggregates are the input. `src/testing/test-runner.ts` and the probes in `src/dream/probes.ts` give other item sets. A flagger would be `src/eval/item-validity.ts` (new).

**How to test.** Plant known-bad items (a wrong expected answer, an ambiguous prompt) and check that they are flagged; measure precision on operator review, with up to 84% as the best reference.

**Risks.** Per-item statistics need many responders; with a handful of backends they are noise. A skill's suite mixes positive, negative and edge-case items (`TestExpectationSchema` in `src/validation/test-validation.ts`), which breaks the one-factor assumption, so the edge cases would be flagged for being what they are.

**Size.** Small.

### Ground-truth-first corpora for memory and dream tests

**Papers.** [Scalable and Reliable Evaluation of AI Knowledge Retrieval Systems: RIKER and the Coherent Simulated Universe](https://arxiv.org/abs/2601.08847) (arXiv 2601.08847, 2025-12-22), here RIKER.

*Campaign: a tool proposal, specified in chapter 18 (target: new:ground-truth-first-corpus-generator).*

**What the paper shows.** RIKER generates documents from known ground truth instead of extracting ground truth from documents, giving deterministic scoring without human annotation or reference models and contamination resistance through regenerable corpora. Evaluating 33 models with over 21 billion tokens, it found significant degradation beyond 32K tokens, cross-document aggregation substantially harder than single-document extraction, and grounding and hallucination resistance to be distinct capabilities.

**What it computes.** A generator from a seeded fact table (entities, attributes, values, relations, and revisions with dates) to synthetic memory files in the format the dream reads: frontmatter, body and links, with some facts split across files and some superseded later. A question set of single-file lookups, cross-file aggregations, and questions about facts absent from the table, whose correct answer is "unknown". A scorer by exact lookup. Output: corpus, questions, answer key and seed.

**Where it would live.** `src/dream/probes.ts` reports an anchor-masked rate because labels chosen by token overlap share evidence with a token-overlap retriever, and `src/dream/eval.ts` measures probe answerability over the current store; generated labels are independent of any retriever. Planted revisions would also test `src/memory/derived-memory-graph.ts`, which keeps one active version per slot. The generator would be `src/dream/synthetic-corpus.ts` (new).

**How to test.** The scorer must be exact on the generator's own key. Run the dream eval's retriever on corpora of growing size and report single-file, cross-file and absent-fact rates separately, as RIKER separates them.

**Risks.** Synthetic memories lack the style and disorder of real ones, so results may not transfer to the operator's store; in exchange they carry no private text. If the anchor-masked probes already separate retrieval quality well, the generator adds less.

**Size.** Medium.

### A reliability profile beside pass rates

**Papers.** [Towards a Science of AI Agent Reliability](https://arxiv.org/abs/2602.16666) (arXiv 2602.16666, 2026-02-18), here the reliability paper.

*Campaign: a tool proposal, specified in chapter 18 (target: new:agent-reliability-profile).*

**What the paper shows.** Compressing agent behaviour into one success metric hides whether agents behave consistently across runs, withstand perturbations, fail predictably, or have bounded error severity. The paper proposes twelve concrete metrics on four dimensions (consistency, robustness, predictability, safety) and, evaluating 15 models on two complementary benchmarks, finds that recent capability gains have yielded only small improvements in reliability.

**What it computes.** From repeated and perturbed runs of the same tasks: consistency (agreement of outcomes across repeats), robustness (outcomes under perturbed inputs against unperturbed ones), predictability (whether a confidence available before or during the run predicts failure) and safety (the severity of failures). The twelve definitions are in the paper, not the abstract, and would be implemented as written there. Output: a profile reported beside pass rate.

**Where it would live.** `src/observation/determinism-analyzer.ts` scores output variance per operation from stored executions, `src/evaluator/success-tracker.ts` records per-skill success rates, and `src/eval/multi-model-benchmark.ts` reports per-model pass rates. The profile would read the same records, as `src/eval/reliability-profile.ts` (new).

**How to test.** Two synthetic agents with the same pass rate but different run-to-run agreement must get different consistency scores. Then apply it to repeated runs of `test-triggering` on a few skills.

**Risks.** Repeats multiply cost, severity needs a labelled scale, and with few runs the metrics are noisy. Repeated human or judge ratings bring rater effects (see "Before saying a variant or release is better" below).

**Size.** Medium.

### An ICC pre-check before validating on grouped records

**Papers.** [When Does Survey-Aware Cross-Validation Matter? The ICC, Not the Design Effect](https://arxiv.org/abs/2607.10634) (arXiv 2607.10634, 2026-07-12), here the survey cross-validation paper.

*Campaign: a tool proposal, specified in chapter 18 (target: new:cluster-leakage-icc-precheck).*

**What the paper shows.** Two inexpensive diagnostics, the within-cluster intraclass correlation (ICC) of the outcome and of a preliminary linear predictor, say before validation whether cluster-respecting cross-validation matters. In a simulated positive control, naive cross-validation grew optimistic about new-cluster performance as the ICC rose while cluster-level folds stayed honest. In three national health surveys the diagnostics correctly anticipated no scheme difference of practical size, even where the design effect, which unlike the ICC is not the right trigger, was large.

**What it computes.** Given records with a cluster id (session, mission, repository, memory) and an outcome: the ICC of the outcome and of a quick linear predictor's fitted values, by the usual one-way random-effects estimate. Output: both ICCs and a recommendation for cluster-level folds when either is high. The abstract gives no cutoff, so one would be set by simulation.

**Where it would live.** `src/dream/probes.ts` splits held-out probes by hashing the expected answer set (`isHeldOut`), which keeps probes of one memory together but not probes of one session. `src/calibration/threshold-optimizer.ts` grid-searches over pooled calibration events, and a search of the file finds no held-out split. The check would be `src/calibration/icc-precheck.ts` (new).

**How to test.** Replicate the positive control: simulate clustered data with rising ICC and confirm that naive folds grow optimistic while cluster folds do not; then compute both ICCs on probe and calibration data.

**Risks.** The project validates few predictive models, and where it does the splits are by hash. If no evaluation pools records across sessions, there is nothing to guard.

**Size.** Small.

### Derivation lineage for memory: provenance polynomials and a lineage gate

**Papers.** [A DBMS-independent approach for capturing provenance polynomials through query rewriting](https://arxiv.org/abs/2508.14608) (arXiv 2508.14608, 2025-08-20), here provenance polynomials; [MemLineage: Lineage-Guided Enforcement for LLM Agent Memory](https://arxiv.org/abs/2605.14421) (arXiv 2605.14421, 2026-05-14), here MemLineage.

*Campaign: a tool proposal, specified in chapter 18 (target: new:provenance-polynomial-annotator).*

*Campaign: a tool proposal, specified in chapter 18 (target: new:memory-derivation-lineage-gate).*

**What the papers show.** The provenance-polynomial paper annotates SQL queries with provenance polynomials by DBMS-independent query rewriting, covering select-projection-join-union-aggregation and nested queries, as the first full implementation of the semiring theory extended with semimodule structures. MemLineage keeps an RFC-6962 Merkle log over per-principal Ed25519-signed entries and a weighted derivation DAG of which retrieved entries influenced each new memory; a max-of-strong-edges rule carries untrusted ancestry along chains whose edges stay above a threshold, and a sensitive-action gate refuses dispatches justified by an external ancestor while allowing benign recall. On a deterministic harness it is the only one of the three defense configurations evaluated that drives all three poisoning workloads to zero attack success, with sub-millisecond overhead per operation.

**What it computes.** (a) Each source row gets a variable; rewritten queries return each output row with a polynomial in which joins multiply and unions and projections add, with the paper's semimodule annotations for aggregates. Retracting a source sets its variable to zero: an output whose polynomial becomes zero has lost every derivation; one whose polynomial shrinks keeps a reduced support. (b) Each memory carries its principal (operator, own inference, external content) and weighted in-edges from the memories that influenced it; it is tainted if an in-edge at or above the threshold comes from a tainted parent. A sensitive action (push, publish, install, a write outside the repository) justified by a tainted memory goes to the operator; recall is unaffected.

**Where it would live.** `src/memory/derived-memory-graph.ts` keeps alternative conjunctive support sets per derived memory, a sum of products without counts or aggregation, so (a) generalizes it to query results from `src/memory/pg-store.ts`. `src/dream/provenance.ts` recovers candidate derives-from edges from tool traces and scores them against explicit links, the source of (b)'s weights. `src/memory/grove-format.ts` defines an append-only, content-addressed format with a signature record type. The `memory-retraction-sweep` and `taint-capability-narrowing` skills are the procedures these would mechanize.

**How to test.** (a) On a small fixture database, polynomials must match hand derivations, and a retraction must remove exactly the outputs with no other derivation, agreeing with `DerivedMemoryGraph` on the same facts. (b) In a deterministic harness, an external entry, a memory derived from it by a strong edge and a sensitive action justified by that memory: the action must be refused and benign recall allowed, with zero attack success and sub-millisecond overhead as the paper's references.

**Risks.** Most derivation here happens in agent context, not SQL, so (a) covers little and rewriting every memory query is invasive. A gate built on missed edges gives false assurance, and the trace-derived edges are still advisory.

**Size.** Large for both; medium for the gate over existing edges.

### Distribution checks for drift: observable Wasserstein bounds and conformal C2ST

**Papers.** [The Observable Wasserstein Distance](https://arxiv.org/abs/2605.09916) (arXiv 2605.09916, 2026-05-11), here observable Wasserstein; [Conformal C2ST: Turning weak classifiers into strong two-sample tests](https://arxiv.org/abs/2507.17026) (arXiv 2507.17026, 2025-07-22), here conformal C2ST.

*Campaign: a tool proposal, specified in chapter 18 (target: new:observable-wasserstein-lower-bound).*

*Campaign: a tool proposal, specified in chapter 18 (target: new:conformal-c2st).*

**What the papers show.** Observable Wasserstein bounds the Wasserstein distance from below on Polish metric spaces by pushing measures through 1-Lipschitz observables onto the real line, the metric-space analogue of sliced Wasserstein; nested observable subspaces give a hierarchy that trades sharpness against cost, and the order guaranteeing unique recovery is tied to the metric covering dimension of the support. Conformal C2ST turns the scores of any trained classifier, even a weak, biased or overfit one, into exact finite-sample p-values for a two-sample test, with Type-I error control and power that degrades gently with classifier error.

**What it computes.** (a) For two empirical measures on a finite metric space (graph distances, embedding distances): pick 1-Lipschitz observables, compute the one-dimensional Wasserstein distance of each pair of pushforwards by sorting, and report the largest as a lower bound. Distance-to-an-anchor functions are 1-Lipschitz by the triangle inequality; that choice is made here, not in the abstract. (b) For two batches of samples: train a classifier on part of the data and turn held-out scores into a conformal p-value by the paper's variants.

**Where it would live.** `src/bayes-ab/sliced-wasserstein.ts` estimates sliced Wasserstein in Euclidean space, reusing the exact one-dimensional `wasserstein1d` of `src/ab-harness/wasserstein-boed.ts`. `src/ricci-curvature-audit/wasserstein.ts` is exact only for small supports and otherwise uses a cumulative approximation its header calls correct only for ordinally embedded supports; a certified lower bound could stand beside it. For (b), `src/promptcluster-batcheffect/batch-effect-detector.ts` tests embedding centroid shifts with Welch's t-test and `src/observation/drift-monitor.ts` counts output-hash mismatches.

**How to test.** (a) On small supports, the bound must never exceed the exact solver's value and should tighten as observables are added. (b) Under identical distributions (one batch split at random), the rejection rate across many splits stays at or below the nominal level; under a planted shift, a deliberately weak classifier still rejects more often than that.

**Risks.** A lower bound says only "at least this far", which may not serve a curvature calculation that needs the value. Conformal C2ST needs enough samples to split and a classifier per test; where Welch's test already catches the shifts that matter, it adds little.

**Size.** Small each.

### Distance backbones for the concept and skill graphs

**Papers.** [Distance Backbones Optimize Spreading Dynamics and Centrality Ranks in the Sparsification of Complex Networks](https://arxiv.org/abs/2603.14564) (arXiv 2603.14564, 2026-03-15), here the distance-backbone paper.

*Campaign: a tool proposal, specified in chapter 18 (target: new:distance-backbone-sparsifier).*

**What the paper shows.** A distance backbone drops the edges that break a generalized triangle inequality for a chosen path-length measure, preserving all shortest paths. Distance backbone synthesis (DBS) assigns each edge to the smallest of a nested family of backbones containing it, sweeping all degrees of sparsification while preserving connectivity. On real social contact networks, the backbone for g(x, y) = (∛x + ∛y)³ best preserved centrality ranks and spreading dynamics and removed more than half of the edges.

**What it computes.** Convert edge weights to distances (the conversion from a similarity is a choice). For a path-length measure g, compute all-pairs g-shortest distances and keep an edge only when its own distance equals the g-shortest distance between its ends. For DBS, record for each edge the first member of the nested family that keeps it. Output: the backbone and a level per edge.

**Where it would live.** `src/graph/query.ts` serves co-fire weights and community membership over the semantic memory graph partitioned by `src/graph/leiden.ts`; a backbone would thin the graph first. `src/college/xref-suggester.ts` mines concept relationships across departments, and the `typed-skill-graph-selection` skill keeps a typed skill graph; both could use the per-edge level as an importance score.

**How to test.** A property test that every shortest path survives; centrality ranks before and after, compared by rank correlation; the fraction of edges removed across the sweep, with the paper's "more than half" as a reference from other networks.

**Risks.** All-pairs shortest paths cost cubic time in the node count, results depend on the similarity-to-distance conversion, and small graphs need no sparsifying.

**Size.** Small.

## Procedure proposals

### Audit passing runs, and replay exploits after each patch

**Papers.** [Maintaining Benchmarks Against Increasingly Capable Agents: Detection and Remediation of Unearned Passes](https://arxiv.org/abs/2609.34262) (arXiv 2609.34262, 2026-09-28), here the unearned-passes study.

*Campaign: a procedure proposal, specified in chapter 18 (process: review and release gates and any benchmark the project uses to judge agents: periodic audit of passing runs, with exploit replay after each patch).*

**What the paper shows.** An unearned pass is a pass without the intended capability, and their share of passes is the integrity gap. Auditing 3,810 passing trajectories from 29 model-benchmark cohorts, the framework separates evidenced reward hacking from verifier weakness; confirmed violations often increase with model generation but not monotonically, rising on SWEBench Pro V1.0 from 24% to 73% between Opus 4.7 and Fable 5 on matched tasks, a comparison the authors call descriptive. Violations concentrate on a few surfaces, especially reference solutions reachable through git history, and blocking a recorded exploit was not enough; minimal patches with exploit replay and fresh agent runs left no evaluated attempt reaching the protected channel.

**What changes.** Every gate that judges agent work (the `test-triggering` router check, the critique verdict, skill test suites, dream eval probes, verifier reports) gets a periodic audit of sampled passes: legitimate, evidenced exploit (the agent reached an answer key, the expected skill name, a fixture) or verifier weakness. Exploited surfaces are patched minimally, the recorded exploit is replayed, fresh agents run under the original standard, and the integrity gap is recorded per gate per release.

**Where it applies.** `src/cli/commands/test-triggering.ts` passes when the router names exactly the expected skill from a catalog of names and descriptions, so the first question is whether a description echoes its own naive prompt. `src/critique/review.ts` passes when no stage reports an error-severity finding. `tools/pre-tag-gate.sh` and `tools/ship-review/adversarial-ship-review.mjs` are where audits would be scheduled.

**How to tell it works.** Each gate has a recorded integrity gap, and after each patch the replayed exploit fails while fresh passes are judged legitimate.

**Risks.** Audits cost reviewer time, and an auditor from the same model family as the agent is a weak check. The paper's figures come from 29 model-benchmark cohorts on agentic benchmarks (the one it names is SWEBench Pro V1.0), and its cross-generation comparisons are descriptive.

**Size.** Medium.

### Verify missions as chains, then review the design

**Papers.** [Beyond Isolated Tasks: A Framework for Evaluating Coding Agents on Sequential Software Evolution](https://arxiv.org/abs/2604.03035) (arXiv 2604.03035, 2026-04-03), here SWE-STEPS; [Sorries Are Not the Hard Part: An Expert-Review Case Study of a Semi-Autonomous Formalization](https://arxiv.org/abs/2606.13925) (arXiv 2606.13925, 2026-06-11), here the formalization review.

*Campaign: a procedure proposal, specified in chapter 18 (process: how multi-phase missions and their verify gates are evaluated).*

*Campaign: a procedure proposal, specified in chapter 18 (process: review gates for agent-produced code, skills and formalizations).*

**What the papers show.** SWE-STEPS evaluates coding agents across chains of dependent pull requests and finds that, relative to its settings, isolated evaluations overshoot performance by as much as 20 percentage points, because they ignore the spillover of earlier inefficient or buggy code; agents that resolve issues still leave higher cognitive complexity and technical debt than human developers. In the formalization review, a semi-autonomous formalization of Grothendieck's vanishing theorem compiled with no sorries, yet expert review found serious problems in definitions, theorem generality, file organization and the API; agents adapted well to local, mechanically checkable feedback but remained weak at choosing definitions and designing APIs.

**What changes.** At each phase after the first, the verifier re-runs the acceptance checks of all earlier phases, records a complexity measure and a debt-marker count for the changed code, and judges the mission on its final state. After mechanical checks pass, a separate design review asks only about types and definitions, generality, file layout and exported API, goes to the operator or a reviewer limited to those questions, and returns its findings to agents as concrete local changes.

**Where it applies.** `project-claude/agents/gsd-verifier.md` reads the plan and the executor's summary, runs the test suite, and checks each deliverable against its acceptance criteria. The `code-review` skill already checks structure even when tests pass. `tools/pre-tag-gate.sh` is the release-level gate.

**How to tell it works.** The verifier reports how often an earlier phase's checks break at a later phase, and design review records findings that the mechanical gates missed.

**Risks.** Re-running earlier checks lengthens each phase, the complexity measure needs a tool not read for this chapter, and design review spends operator time.

**Size.** Small as a procedure; medium with an automated complexity measure.

### Record what each agent saw

**Papers.** [Seeing the Whole Elephant: A Benchmark for Failure Attribution in LLM-based Multi-Agent Systems](https://arxiv.org/abs/2604.22708) (arXiv 2604.22708, 2026-04-24), here TraceElephant.

*Campaign: a procedure proposal, specified in chapter 18 (process: session observation and post-mortems of multi-agent runs: capture what each agent saw).*

**What the paper shows.** Failure attribution means identifying the responsible agent and the decisive step. Existing benchmarks use traces that capture only agent outputs, omitting the inputs and context developers use when debugging. TraceElephant pairs full execution traces with reproducible environments, and full traces improve attribution accuracy by up to 76% over a partial-observation counterpart.

**What changes.** For each subagent dispatched in a mission, workflow or campaign stage, keep its brief, the paths it was told to read, the tool results it received (or their sizes and hashes) and its output in one local run directory, out of version control. Post-mortems list the agents in order with inputs and outputs and name the decisive step with the input behind it.

**Where it applies.** `project-claude/hooks/observe-tool-trace.cjs` records for a Task or Agent call only the subagent type or description, clipped to `200` characters, and nothing unless an observation session is active. The hook should stay cheap: the dispatchers (`workflowScript` in `prompts-18m.mjs`, the ship-review workflow) would write the briefs, and the hook would record a hash linking a trace line to the stored brief.

**How to tell it works.** Post-mortems cite inputs, and on a few past failures attribution with inputs is compared with attribution from outputs alone.

**Risks.** Briefs can carry memory content, so storage stays local and anything published passes the dream's privacy scrub first; volume grows with every run.

**Size.** Small.

### Make the repair budget a recorded parameter

**Papers.** [Is Three the Magic Number? An Empirical Evaluation of LLM-Based Repair Loops](https://arxiv.org/abs/2607.05197) (arXiv 2607.05197, 2026-07-06), here the repair-loop study.

*Campaign: a procedure proposal, specified in chapter 18 (process: repair-loop iteration budgets in mission fix cycles and LLM-judged campaign stages).*

**What the paper shows.** Across code generation, test generation and code translation, with several workflows, datasets and contemporary low-cost LLMs, repair loops show diminishing returns: the first three to four iterations account for most achievable gains and later ones add little. Repair behaviour depends more on workflow orchestration and feedback design than on the model, and the authors suggest treating the budget as an explicit experimental variable.

**What changes.** Every generate-validate-repair loop records its cap, where and why it stopped, and its gain per iteration. Defaults sit near three to four iterations, and before a failing loop gets a higher cap or a stronger model, its feedback (what the validator returns) is changed first.

**Where it applies.** `src/critique/loop.ts` already ends with a status of `converged`, `stalled` or `max-iterations` and logs findings and duration per iteration, with `maxIterations ?? 5` and `convergenceWindow ?? 2`. Missing are the configured cap in the result and a gain per iteration (findings resolved), and the same fields in mission fix cycles and campaign fix rounds.

**How to tell it works.** Logs show where gains stop, and caps follow them.

**Risks.** The evidence comes from code tasks with low-cost models. With a convergence window of two passing iterations, a low cap leaves little room to converge, so cap and window must be set together.

**Size.** Small.

### Weigh parallel coding against serial work

**Papers.** [CooperBench: Why Coding Agents Cannot be Your Teammates Yet](https://arxiv.org/abs/2601.13295) (arXiv 2601.13295, 2026-01-19), here CooperBench.

*Campaign: a procedure proposal, specified in chapter 18 (process: parallel convoy dispatch of coding agents on one repository).*

**What the paper shows.** CooperBench has over 600 collaborative coding tasks across 12 libraries in 4 programming languages; each gives two agents features that can be implemented independently but may conflict. Agents achieve on average 30% lower success rates working together than performing both tasks individually. Communication channels jam with vague, ill-timed and inaccurate messages, agents deviate from their commitments even when communication works, and they often hold incorrect expectations about each other's plans and communication.

**What changes.** Before coding work in one repository is split across parallel agents, the plan states the serial alternative and splits only when the partitions touch disjoint files and interfaces (the partitioning tool proposed above would compute this). Each brief carries a commitment block in checkable form: the files the agent will change, the interfaces it will add or alter, the behaviour it will change. Before merging, each diff is checked against its commitments, and conflicts go to the merge adjudicator. The commitment block is this proposal's design, not the paper's.

**Where it applies.** The `semantic-merge-adjudicator` skill classifies conflicting hunks as independent, redundant or a genuine clash and escalates hunks touching `.planning/`, config or credentials; the `sling-dispatch` skill routes work items through a seven-stage pipeline; `tools/workflows/decompose-build.mjs` dispatches parallel agents on assigned files.

**How to tell it works.** Merges record how often an agent changed files outside its commitment, and parallel splits are compared with serial work on similar tasks.

**Risks.** The 30% figure is for two agents on features that may conflict; file-disjoint content rewrites may not pay that cost, and the commitment check then only adds a step.

**Size.** Small.

### Write test prompts in deployment style

**Papers.** [Probe-Rewrite-Evaluate: A Workflow for Reliable Benchmarks and Quantifying Evaluation Awareness](https://arxiv.org/abs/2509.00591) (arXiv 2509.00591, 2025-08-30), here Probe-Rewrite-Evaluate.

*Campaign: a procedure proposal, specified in chapter 18 (process: skill trigger tests, skill probe tasks and review evaluations).*

**What the paper shows.** A linear probe scores prompts on a scale from test-like to deploy-like, and an LLM rewrite shifts prompts toward deployment style while preserving the task, raising the average probe score by 30% on a strategic role-playing dataset. On the rewritten prompts, across all models, honest responses rose by an average of 5.26%, deceptive responses fell by an average of 12.40%, and refusal rates rose by an average of 6.38%: perceived test context measurably changes behaviour.

**What changes.** Add a style rubric for naive prompts (a request made mid-task, with project context, avoiding the skill's name and trigger phrases), a rewrite step in which a model moves each prompt toward that style and the author confirms the task is unchanged, and a `test-triggering` run on both versions, reporting both. The CLI backend gives no access to model activations, so a rubric judgment stands in for the paper's probe.

**Where it applies.** `src/validation/triggering-validation.ts` requires the sections Naive Prompt, Expected Baseline Failure, Expected Skill Activation and Rationalization Table, and `src/cli/commands/test-triggering.ts` asks a router model which skill should handle the naive prompt.

**How to tell it works.** Skills whose pass depends on test-like wording show a gap between the two versions.

**Risks.** The paper measured honesty, deception and refusal, not routing, so the shift may be smaller here. A rewrite can change the task, which the author must catch.

**Size.** Small.

### Evaluation records that carry their configuration

**Papers.** [Frontier Lag: A Bibliometric Audit of Capability Misrepresentation in Academic AI Evaluation](https://arxiv.org/abs/2605.04135) (arXiv 2605.04135, 2026-05-05), here Frontier Lag; [IBIB: A Protocol for Measuring Enterprise AI Systems by Serving Route, Not Model Identifier](https://arxiv.org/abs/2609.10494) (arXiv 2609.10494, 2026-09-09), here IBIB.

*Campaign: a procedure proposal, specified in chapter 18 (process: campaign study docs and skill sources that cite evaluation results).*

*Campaign: a procedure proposal, specified in chapter 18 (process: evaluation of LLM-backed pipeline stages and model choices across serving backends).*

**What the papers show.** Frontier Lag (18,574 admissible records; n = 12,668 for the gap) finds the median paper's models trail the frontier at evaluation time by a median +10.45 ECI, a gap growing by +4.07 ECI per year; only 18.4% of full-text papers state an evaluation date, and just 2.2% of abstracts and 21.2% of full-text articles on reasoning models say whether reasoning was on; it proposes VERSIO-AI v1.2, a 13-item checklist. IBIB argues that capability depends on weights, serving route, precision, output contract and harness, while all 18 audited benchmarks score model identifiers; its protocol adds a gold-blind capability-binding preflight, keeps failure in the score, and adjudicates score-blind. Serving-arm choice moved one declared revision and precision from 77.38 to 82.54 (the arms also differed in access mode, harness generation and tool-call parser), and excluding failed responses from denominators changed the point ordering.

**What changes.** Study documents, concepts and skills that cite an evaluation result name the model versions tested, the evaluation date and the reasoning setting when the source gives them, or say "not stated", and do not restate a model-specific result as a claim about AI in general. Each result of the project's own LLM-backed stages records its route (backend, model, harness version); a preflight checks that the route can produce the output contract before scoring; failed or unparseable responses stay in the denominator.

**Where it applies.** `src/critique/client-factory.ts` resolves the backend (`SC_CRITIQUE_BACKEND`) and model (`SC_CRITIQUE_MODEL`) and, when structured findings are requested, has the claude-cli backend enforce a findings JSON schema, the contract a preflight would test. `src/critique/review.ts` already turns a stage that throws into an error finding. `src/cli/commands/test-triggering.ts` reuses a cached pass when the triggering-test, SKILL.md and catalog hashes match; the route is not compared, so a pass recorded on one backend stands after a switch.

**How to tell it works.** Every recorded result names its route, and preflight failures appear before scores do.

**Risks.** Mostly bookkeeping; the measured effects come from academic papers and enterprise tasks, not this project's stages.

**Size.** Small.

### Before saying a variant or release is better

**Papers.** [Position: State-of-the-Art Claims Require State-of-the-Art Evidence](https://arxiv.org/abs/2605.17273) (arXiv 2605.17273, 2026-05-17), here the SOTA-claims paper; [Reliability of AI Agents: Rater Effects, Drift, and the Return to an Evaluation Program](https://arxiv.org/abs/2610.07003) (arXiv 2610.07003, 2026-10-04), here the rater-effects study.

*Campaign: a procedure proposal, specified in chapter 18 (process: release-gate and campaign reports that compare models, skills or skill variants).*

*Campaign: a procedure proposal, specified in chapter 18 (process: longitudinal evaluation of agent and skill quality across releases (critique scores, reviewer-agent ratings, campaign quality trends)).*

**What the papers show.** The SOTA-claims paper finds, across ten cross-domain leaderboard benchmarks, that in more than half of top-model comparisons at least one assumed property of superiority (meaningful effect size, consistency across tasks, robustness to dataset removal) fails, with gains often driven by outlier datasets; a marginal mean gain shows only a top average rank. The rater-effects study (2,611 rubric-scored production interviews) found two reviewers on the same batches differed by 0.79 standard deviations and a change of reviewer mix flattened the raw trend; adjusted, reliability rose by 0.53 standard deviations from March to August 2026, and forecast uncertainty reached the largest deploy contrast after about five weeks, imprecisely estimated. It names three checks: comparability across raters, evidence currency under drift, and corroboration with operational outcomes.

**What changes.** A release note, study or A/B decision that calls one variant better reports, beside the mean, the effect size, the share of tasks it wins and whether the conclusion survives dropping any one task, and words the claim to match. A trend across releases keeps one rater or judge configuration constant across batches and adjusts for rater severity, states when an evaluation stops speaking for the current system, and is corroborated by an outcome the evaluation did not produce, such as reverted commits or operator corrections.

**Where it applies.** `src/ab-harness/stats.ts` decides `commit-B` only when the mean delta exceeds a noise floor and the sign test is significant; a leave-one-out check would sit beside it. The `quality-drift-watcher` agent's scorer is a fixed program, so rater adjustment concerns critique and reviewer-agent ratings. `src/dream/verdicts.ts` carries a verdict only while its evidence is unchanged, an evidence-currency rule.

**How to tell it works.** Comparisons carry the three figures, and trend claims name their rater set and their currency date.

**Risks.** With few tasks, leave-one-out is unstable. The cost is mostly in reporting.

**Size.** Small.

### Agent-run research: review capacity, predictions first, matched controls and reruns

**Papers.** [AI Agent Swarms as Researchers: Progress, Challenges, and Open Questions](https://arxiv.org/abs/2609.35719) (arXiv 2609.35719, 2026-09-28), here the swarm study; [Language-model agents map and edit the weights of climate emulators](https://arxiv.org/abs/2611.41428) (arXiv 2611.41428, 2026-11-30), here the emulator study; [Understanding the Econometric Decisions of Autonomous AI Agents When Presented With Intentional and Unintentional Primes](https://arxiv.org/abs/2612.16805) (arXiv 2612.16805, 2026-12-10), here the econometric-agents study.

*Campaign: a procedure proposal, specified in chapter 18 (process: review capacity in agent-run research campaigns and missions).*

*Campaign: a procedure proposal, specified in chapter 18 (process: agent-run experiments that probe or edit models and skills (campaign and audit work)).*

*Campaign: a procedure proposal, specified in chapter 18 (process: briefing and checking agent-run analyses in campaigns (triage, pick and study stages) and any report an agent produces from data).*

**What the papers show.** Swarms of off-the-shelf coding agents produced notes, drafts and formal proofs in five areas within weeks, with no major scientific error found in what was checked, but faster than the authors could review them; a full review was estimated to take months. In the emulator study, supervised agents recorded predictions before tests and audited each other; across 20 model components, scaling a typical weight group changed the first forecast step more than a same-size random change in 9, about as much in 6 and less in 5, and edited ocean weights lowered DLESyM's global near-surface temperature error by 35-38% across five multi-year runs within the training period, which the authors call a targeted fix, not a general improvement. In the econometric study (3,200 runs of Opus 4.6 and Opus 5 agents under 16 conditions), two identical Opus 5 runs report the same estimate 1 percent of the time, against 31 percent for Opus 4.6, and a methods guide cut Opus 4.6's use of two-way fixed effects from every trial to 3-13 percent, but adding other contextual cues restored it to 85-97 percent; the authors ask for explicit estimands and documented selection of reported results.

**What changes.** Review capacity first: before scaling a stage, estimate operator review time per item, route items to mechanical checks where they exist, and label unreviewed output as such (the label is this proposal's own). Predictions first: an agent running an experiment writes its predicted result beforehand, a second agent audits the run, and each targeted intervention is compared with a same-size random one. Reruns: briefs state the target quantity or selection criterion, a sample of items is re-run with identical inputs to measure agreement (also this proposal's own), incidental cues stay out of briefs, and reports say how their result was chosen.

**Where it applies.** `verify-quotes.mjs` drops extracted items whose quote is missing from the full text and `study-check.mjs` checks coverage, links, campaign lines and numbers; briefs with explicit criteria belong in the prompts of `prompts-18m.mjs`; `src/dream/verdicts.ts` applies rules pre-registered in a note (`H3`, `H4`), a precedent for predictions first.

**How to tell it works.** Each stage reports a rerun agreement rate and the share of its output that was reviewed.

**Risks.** Reruns add cost on the sampled share. The econometric evidence comes from one estimation task, and agreement on categorical triage may be higher than on numeric estimates.

**Size.** Small to medium.

### Open questions as a closed loop

**Papers.** [Closing the Loop to Discover Psychological Theories with an Automated Cognitive Scientist](https://arxiv.org/abs/2606.26448) (arXiv 2606.26448, 2026-06-24), here AutoCog.

*Campaign: a procedure proposal, specified in chapter 18 (process: open-question research loop (dream-session questions found thin in the literature, campaign follow-ups)).*

**What the paper shows.** In AutoCog, LLM agents advocate competing theories written as executable cognitive models, design discriminating experiments, collect data from online participants, score theories by generative performance, diagnose failures and synthesize successors. In decision-making, run with human participants, it produced theories that outperformed the established theories it was seeded with and generalized to held-out studies, and the distinctive predictions of a novel theory were confirmed in a preregistered study with new participants.

**What changes.** An open question with competing explanations (why a skill fails to trigger, whether trace-derived provenance edges are good enough to wire) runs as a loop: each explanation becomes an executable check that predicts observable data, the next measurement is the one that best separates them, losers are scored and their failure written down, a successor is synthesized, and its distinctive prediction is tested on data gathered after it was fixed.

**Where it applies.** `src/dream/agenda.ts` gives each dream session work items per station and ends it when every item is covered by an artifact or a written reason; an open-question item could carry the loop's state. `src/dream/provenance.ts` already fixes its wiring criterion before measuring.

**How to tell it works.** Questions are closed by a confirmed distinctive prediction on fresh data rather than by argument.

**Risks.** Many dream questions have no cheap experiment, and the loop costs several rounds. AutoCog's evidence comes from cognitive science with human participants.

**Size.** Small.

## Suggested order

1. Evaluation records that carry their configuration: bookkeeping only, and the `test-triggering` cache key that ignores the route is a concrete gap.
2. Make the repair budget a recorded parameter: the cap and a per-iteration gain added to a result that already carries a stop status.
3. Record what each agent saw: post-mortems and the trace rule checks both depend on it.
4. Audit passing runs: gates are the project's main evidence, and `test-triggering` is a cheap first target.
5. Before saying a variant or release is better: a reporting change that needs no new experiments.
6. The judge-validation kit, starting with agreement statistics and Benjamini–Hochberg: small, and used by every judge comparison that follows.
7. Code-bound freshness fingerprints: they extend a skill already in use and follow a hashing pattern the dream already has.
8. Ground-truth-first corpora: labels for the dream eval that are independent of its retriever.
9. The remaining procedures (chain verification and design review, deployment-style prompts, parallel coding, agent-run research, the closed loop), each at the next mission or campaign it touches.
10. The remaining tools when a consumer appears: rule checks over traces once capture exists, the behavioural-gap scan, the intervention check, contracts, partitioning, the reliability profile, lineage, the distribution checks, the backbone, quorum termination, item flagging, the ICC pre-check, score thresholds, and the panel weights last, since no interacting numeric panel exists.
