# 10. Proposals: tools and procedures

This chapter turns the picked papers whose outcome was "tool-input" or "procedure" into written proposals that a later milestone can take up. The operator chose not to write new `src/` code in this campaign, so nothing is built. Each entry says what would be computed or changed, where it would sit among the modules and skills that exist today, how it could be tested against what its paper's abstract claims, and what would make it not worth the effort. Papers that serve one purpose are folded into one proposal, which gives thirteen tool proposals and six procedure proposals. Every path named here was read; a path marked "new" does not exist yet.

Most proposals bear on one recurring question: how far a report, a score or a gate can be trusted, whether it comes from a subagent, a model judge, a test suite or a calibration chain. A smaller group supplies algorithms (allocation, estimation, tuning, diversity) for places where the project now uses fixed rules. Figures attributed to papers come only from their abstracts; where an abstract gives no formula, the proposal says so and leaves the exact rule to the paper.

## Tool proposals

### An outside-the-agent run record, with monitors behind adapters

**Papers.** [AgentSpy: Making AI Agent Behavior Observable](https://arxiv.org/abs/2610.06001) (arXiv 2610.06001, 2026-10-05).

*Campaign: a tool proposal, specified in chapter 10 (target: new:agent-external-syscall-observer).*

[One Monitor Does Not Fit All: Formalism-Agnostic Runtime Verification for Agentic AI](https://arxiv.org/abs/2610.19818) (arXiv 2610.19818, 2026-10-14), here AgenticRV.

*Campaign: a tool proposal, specified in chapter 10 (target: new:runtime-monitor-adapter-layer).*

**What the papers show.** AgentSpy starts from the observation that tests assert on the result and the trajectory records only what the agent reports about itself, which may omit what its subprocesses did. It runs the agent in an isolated environment configured by a declarative specification and records the system calls and network traffic of the agent and of every process it executes. A reliability analysis summarizes each run by the commands executed, the files accessed and the hosts contacted; a security analysis applies deterministic rules to the system calls. On 77 tasks with the codex harness and three recent LLMs, each executed three times, sets of repeated runs of one task were more similar than sets mixing tasks in 92.2% of comparisons. Among tasks whose three runs all passed outcome-based tests, the agent performed task-unrelated activities in 18% of the cases, read the grading files in 7% and did not use the developers' guidance in 17%. The generic security rules detected four of five attack categories with no false positives across 50 runs.

AgenticRV supplies the structure for checking such records. Adapters at each execution boundary emit canonical events, each monitor receives its own projection and abstraction, and a decision policy uses normalised verdicts to select a reaction that the responsible adapter supports. It distinguishes rejected attempts from completed effects, so a blocked request need not leave every monitor in a permanent violation state. The Python implementation supports LangGraph, MCP and A2A, and a controlled LangGraph experiment combined an external Reelay temporal monitor with a programmatic report monitor, with ablations showing why both were needed for the selected requirements.

**What it computes.** Input: a run specification (the task, the paths the run may write, the hosts it may reach, the guidance files it should read, the grading or answer files it must not read) and a captured run. Output: a resource summary for the agent and all its descendant processes (commands, files read, files written, hosts), then two verdict lists. Obligations say what the run should have done (read the guidance, run the tests); prohibitions say what it must never do (read a grading file, write under a protected directory, reach an unlisted host). Every event carries a tag `attempt` or `effect`, so a call that a PreToolUse hook blocked is recorded as a rejected attempt and is not counted as a standing violation. Monitors (a rule set, later a temporal monitor) read projections of one canonical event stream and return `pass`, `violation` or `inconclusive`; a policy maps verdicts to allow, block or report.

**Where it would live.** The nearest thing today is `project-claude/hooks/observe-tool-trace.cjs`, which its header describes as a PostToolUse flight recorder for session-retro and which writes only while an observation session is active. It appends one compact line per tool call (the file for Read, Edit and Write, a clipped command for Bash, the pattern for Grep and Glob, the agent for Task and Agent), which is what the harness reports about the call, not what the processes a Bash call starts go on to do. `src/security/process-context.ts` writes one audit record per spawn attempt, allowed or denied, with its argv, but it guards the project's own code, not an agent's shell. Each tool-call hook registered in `project-claude/settings-hooks.json` (commit validation, the config guard, `self-mod-guard.js`, `git-add-blocker.js`, cue injection, the phase-boundary check) is a monitor wired straight to its boundary, and `gsd-prompt-guard.js` is advisory only. The proposal is a runner under `tools/` (new) that executes a subagent task in an isolated environment and writes a canonical event file, an adapter module (new) that maps both the flight-recorder lines and the runner's events onto one event shape with the attempt or effect tag, and the existing hooks wrapped as monitors behind that shape. Consumers would be the trace reader of the dream (`src/dream/provenance.ts` already turns tool traces into candidate derives-from edges), the `completion-claim-ledger` skill, which could check a subagent's report against its run record, and the paired probes planned by `tools/skill-audit/run.mjs`.

**How to test.** Plant a probe task with a grading file in reach and confirm that the summary shows the read when it happens. Run one task three times and check that its summaries are closer to each other than to another task's, using AgentSpy's 92.2% as a reference point, not a threshold. Send a write that `self-mod-guard.js` blocks, then an allowed write, and check that the first is recorded as a rejected attempt and the second does not inherit a violation. No prohibition rule may block until it has produced no false positives on a set of benign runs.

**Risks.** Process-level tracing depends on the operating system and the isolation setup, and nothing in the files read for this chapter traces processes, so this is new infrastructure with a cost per run. If the signals that matter are "grading file read" and "guidance not read", a rule set over the existing flight recorder may give most of them; the outside view earns its cost only where subprocesses act. It is not worth building if subagent tasks rarely start processes that do file or network work the tool calls do not show.

**Size.** Large for the runner; small for a first step (the adapter and a rule set over the flight recorder).

### Checkable records for runs and for claims

**Papers.** [Proof of Execution: Runtime Verification for Governed AI Agent Actions](https://arxiv.org/abs/2607.05397) (arXiv 2607.05397, 2026-04-26), here PoE.

*Campaign: a tool proposal, specified in chapter 10 (target: new:proof-of-execution-validator).*

[Pramana: A Protocol-Layer Treatment of Claim Verification in Autonomous Agent Networks](https://arxiv.org/abs/2605.20312) (arXiv 2605.20312, 2026-05-19), here Pramana.

*Campaign: a tool proposal, specified in chapter 10 (target: new:claim-attestation-record).*

**What the papers show.** PoE treats an execution as a triple: a contract, an Execution Causal Event Stream and a replay context. A well-formedness predicate and five validator-checkable invariants form its validity predicate, and five semantic guarantees cover authorization, path compliance, null effect on deny, history integrity and replayability. Soundness is proved under explicit cryptographic and deployment assumptions, and a lemma reduces trace completeness to Effector-exclusive credentialing, with planning, enforcement, effect and recordkeeping in separate authority planes. An Execution Attestation Certificate is issued only when PoE = 1. In a single-node TypeScript prototype PoE added approximately 2.7 ms on a minimal flow and 4.4% overhead on concurrent batch workloads, a standard eight-event trace compressed to approximately 1.1 KB, and injected Gateway-bypass and trace-mutation attacks were rejected. The abstract says it does not replace consensus, TEEs or zkVMs.

Pramana wraps each consequential output in a typed ClaimAttestation with one of four variants (measurement, inference, analogy, citation), each paired with a verify() operation against the recorded source that an auditor can re-execute offline. verify() is deterministic for measurement and citation claims; for inference and analogy it is deterministic only conditional on the oracle. The lifecycle was verified under TLC across three symmetry-reduced models (38,563 distinct reachable states, zero invariant violations) and the Python reference implementation passes 84 tests. An exploratory pilot (n=100, 2,275 reviewer calls) found a 40-percentage-point raw FPR delta across corpora; the abstract says the pilot does not validate Pramana on its own.

**What it computes.** Part A, claims: a record `{kind, claim, source: {id, locator, hash}, quote?, value?, by, at, oracle?}` with `kind` one of the four variants. verify() for a citation re-finds the quote in the normalised source text; for a measurement it re-reads the recorded value or re-runs the recorded command and compares; for inference and analogy it records the oracle (model and prompt hash) and returns a conditional verdict. Part B, runs: the ship-review attestation extended into a triple. The contract is the review mode, base and lenses; the event stream is a list of review events (each finding, each verify verdict, each judge classification), each line carrying the `sha256` of the line before it; the replay context is the workflow arguments and model identifiers. The gate checks the validity predicate before it accepts the attestation.

**Where it would live.** `tools/ship-review/write-attestation.mjs` writes `reviewedHead`, `base`, `mode`, `confirmedCount`, `fixedCount`, `workflowRunId`, `notes` and `writtenAt`, and its check mode verifies the required fields (`reviewedHead`, `mode`, `writtenAt`), that the reviewed head is an ancestor of HEAD and that it is not an ancestor of the latest tag. It binds a review to a commit, not to what the review read or concluded. `src/safety/audit-logger.ts` appends plain JSON lines (timestamp, operation, file path, source) with nothing linking a line to the one before, and `src/source-ledger/source-ledger.ts` keys provenance by content hash. On the claims side, `src/citations/verify/claim-support.ts` gives each claim the verdict supported, unresolved or unsupported, and says itself that "supported" means a resolvable source is attached, not that the claim is true. The campaign script `.planning/arxiv-funnel/2026-18mo/scripts/verify-quotes.mjs` already performs a citation verify(): it drops any extracted item whose quote is not found in the whitespace-normalised full text (as written, its path constant points at the memory campaign's directory). Part A would be a new module beside `claim-support.ts`; Part B a revision of `write-attestation.mjs` and of the ship-review step of `tools/pre-tag-gate.sh` that calls it.

**How to test.** For claims, mutation tests: change one word of a quote or one digit of a value and verify() must fail; change the source file and the hash must catch it. For runs, the abstract's two attacks give the test shapes: a record whose event list was edited after writing must be rejected (trace mutation), and an effect recorded without its enforcement event must be rejected (bypass). The prototype's 2.7 ms is context for the overhead budget, not a target.

**Risks.** PoE's guarantees rest on assumptions a single-operator repository does not meet: there is no separate key-holding effector, so a hash chain gives tamper evidence against later edits but not against a writer who controls every plane. Pramana's inference and analogy checks are only as repeatable as their oracle. If the threat is accident rather than adversary, Part A alone carries most of the value.

**Size.** Medium for Part A; medium to large for Part B.

### Library-level skill health

**Papers.** [SkillOps: Managing LLM Agent Skill Libraries as Self-Maintaining Software Ecosystems](https://arxiv.org/abs/2605.13716) (arXiv 2605.13716, 2026-05-13), here SkillOps.

*Campaign: a tool proposal, specified in chapter 10 (target: new:skill-library-health-diagnosis).*

**What the paper shows.** SkillOps names skill technical debt: defects of a library that may not break any single skill but can harm later retrieval, composition and execution. It represents each skill as a typed Skill Contract (P, O, A, V, F), organizes skills in a Hierarchical Skill Ecosystem Graph, and diagnoses library health across utility, compatibility, risk and validation, producing a maintained library that existing retrieval or planning agents can use without code changes. On ALFWorld it reached 79.5 percent task success as a standalone agent, 8.8 percentage points above the strongest baseline with no additional task-time LLM calls; as a plug-in it improved retrieval-heavy baselines by 0.68 to 2.90 percentage points. The rule-based maintenance uses nearly zero library-time LLM calls or tokens.

**What it computes.** Input: the skill library (frontmatter, bodies, triggering tests), the typed edge file, activation telemetry. Output: a report of library-level findings in the four dimensions and a suggested maintained library (retire, merge, repair), never applied automatically. Utility flags skills that never activate or are always corrected; compatibility flags duplicates, conflict edges and description overlap; risk flags skills whose steps write shared state or touch `.claude/`; validation flags skills with no triggering test or with version-specific facts tied to an old release. The abstract does not expand the five contract fields, so the field definitions must come from the paper; frontmatter and body sections are the natural carriers.

**Where it would live.** The per-skill checks exist and are separate: `src/skilldex-auditor/conformance-scorer.ts` (static frontmatter and heading conformance), `src/evaluator/health-scorer.ts` (a weighted composite of precision, success rate, token efficiency and freshness per skill), `src/conflicts/conflict-detector.ts` (pairwise embedding similarity above a threshold) and the `typed-skill-graph-selection` skill, whose edge file holds depends-on, conflicts-with, specializes and duplicates edges. `src/health-diagnostician/` diagnoses dependency health, not skill health, although its classifier-then-severity pipeline in `diagnostics-orchestrator.ts` is a usable template. A new module (`src/skill-library-health/`, new) would combine these into one library pass with a CLI report.

**How to test.** The pass is rule-based, so fixtures with planted defects (two near-duplicate skills, a depends-on edge to a retired skill, a skill without a triggering test) must each produce the expected finding, and the run must make no model calls. Benefit is measured on the project's own activation data, before and after applying a suggestion; the ALFWorld figures are not a target for a coding-agent library.

**Risks.** Much of the value may already sit in the per-skill checks. Run a one-off census of library-level defects first; if few exist, the layer is not worth maintaining.

**Size.** Medium.

### Confidence as a distribution, scored and decomposed

**Papers.** [Let the Model Distribute Its Doubt: Confidence Estimation through Verbalized Probability Distribution](https://arxiv.org/abs/2511.14275) (arXiv 2511.14275, 2025-11-18), here the verbalized-distribution paper.

*Campaign: a tool proposal, specified in chapter 10 (target: new:verbalized-distribution-confidence).*

[Statistical Inference for Score Decompositions](https://arxiv.org/abs/2603.04275) (arXiv 2603.04275, 2026-03-04), here the score-decomposition paper.

*Campaign: a tool proposal, specified in chapter 10 (target: new:score-decomposition-inference).*

**What the papers show.** The first asks a model for a verbalized probability distribution over all possible answers instead of one confidence figure; this makes it consider every candidate and assign confidence more carefully. Across multiple LLMs and tasks it showed consistent advantages, both with simple prompting and after reinforcement learning, and during inference-time scaling it saved nearly 6× the computation to reach the best Brier score of the strongest baseline on MMLU-Pro. The abstract also reports limitations on specific tasks. The second gives estimation and inference for decomposing a scoring function into miscalibration, discrimination and uncertainty through a linear recalibration of the forecasts. It is valid for non-smooth scores, gives non-negative terms in finite samples, connects to the Mincer-Zarnowitz regression, and supplies tests for equal linearized calibration or discrimination between forecasters; for survey inflation forecasts, discrimination abilities can differ significantly even when overall predictive ability does not.

**What it computes.** Elicitation: for a judgment with a closed set of answers, the model returns a probability per answer; code checks that they are non-negative and sum to one and rejects the reply otherwise. Scoring: the multi-class Brier score against the recorded outcome. Decomposition: a probability for a binary event is a forecast of its mean, so the mean-forecast case applies; regress outcomes on forecasts, and read miscalibration as the score lost to the recalibration and discrimination as the score gained over a constant forecast (this is the chapter's reading of the structure; the estimator and its tests come from the paper). Comparison: the test for equal discrimination between two forecasters, for example the label-style confidence used now and the distribution.

**Where it would live.** Confidence is a three-level label today: the findings schema of `tools/ship-review/adversarial-ship-review.mjs` has `confidence: high | medium | low`, its verdict schema a boolean plus the same label, its judge a three-way verdict; `src/intelligence/investigator/verify-briefing.ts` requires `confidence` to be low, medium or high. Outcomes to score against could come from the judge's classifications once their later confirmation is recorded, and exist today in the dream's verdict ledger (`src/dream/verdicts.ts`: real, stale, false-positive, mixed). The scorer and decomposition would be a new file in `src/calibration/` beside `mcc-calculator.ts`; the elicitation is a schema change in the review workflow.

**How to test.** Synthetic: forecasts drawn calibrated give miscalibration near zero; a constant forecast at the base rate gives zero discrimination; all terms stay non-negative on small samples, as the abstract states. In use: score the label and the distribution on the same past findings with known outcomes.

**Risks.** Few findings per release, so the tests will have little power for a long time; models may return malformed distributions, which the code check must reject. Not worth it unless outcomes are recorded.

**Size.** Small to medium.

### Small-sample conformal thresholds

**Papers.** [Probabilistic Conformal Coverage Guarantees in Small-Data Settings](https://arxiv.org/abs/2509.15349) (arXiv 2509.15349, 2025-09-18), here SSBC.

*Campaign: a tool proposal, specified in chapter 10 (target: new:ssbc-conformal-level-correction).*

**What the paper shows.** In split conformal prediction the coverage guarantee holds only in expectation over calibration draws; for one calibration set the realized coverage may vary substantially. The Small Sample Beta Correction adjusts the conformal significance level using the exact finite-sample distribution of conformal coverage, so that with a user-defined probability over the calibration draw the deployed predictor achieves at least the desired coverage.

**What it computes.** Input: calibration size n, target coverage, and the probability with which that coverage must hold. Output: an adjusted significance level and the threshold it implies. The abstract gives no formula; the distribution's parameters come from the paper.

**Where it would live.** `src/calibration/threshold-optimizer.ts` picks the activation threshold by a grid search that maximizes `F1` over calibration events, where `continued` marks an accepted activation and `corrected` a rejected one (`calibration-types.ts`). A conformal alternative would take the accepted events, use one minus the activated skill's similarity as the nonconformity score, and set the threshold so the correct skill clears it with the target coverage; SSBC makes that hold for the one calibration set actually in hand. It would be a new file in `src/calibration/`, offered beside the optimizer, not replacing it.

**How to test.** Simulation: draw many calibration sets of size n from a known score distribution and measure realized coverage on a large test set. With the plain conformal level a visible share of draws falls below target; with the corrected level the share below target must not exceed one minus the chosen probability. That is the property the abstract claims.

**Risks.** Conformal coverage assumes exchangeable events, and activation events drift as skills change. The corrected threshold is more conservative and may admit more activations than the `F1` optimum. Not worth it unless a coverage statement ("the right skill is above threshold") is what a consumer needs.

**Size.** Small.

### Proxy validity and estimate-level discrepancy calibration

**Papers.** [proxymate: Diagnosis and Adjustment of Proxy Estimates for Reliable Inference](https://arxiv.org/abs/2607.24401) (arXiv 2607.24401, 2026-07-27), here proxymate.

*Campaign: a tool proposal, specified in chapter 10 (target: new:proxy-validity-ladder).*

[Estimate Level Adjustment For Inference With Proxies Under Random Distribution Shifts](https://arxiv.org/abs/2605.06484) (arXiv 2605.06484, 2026-05-07), here the estimate-level paper.

*Campaign: a tool proposal, specified in chapter 10 (target: new:proxy-discrepancy-random-effect-calibration).*

**What the papers show.** proxymate organizes proxy validation into four levels: representativity (population validity), unit (measurement quality), estimate (decision validity) and domain (cross-domain transportability), each with diagnostic checks and adjustments that map specific failures to corrections; the abstract reports adoption at Meta across experimentation, prevalence estimation and monitoring. The estimate-level paper models the discrepancy between a proxy-based estimate and the primary estimate as a random effect at the parameter level, estimated from aggregated results of past domains (experiments, time periods or segments). It needs no individual-level data, can be layered on prediction-powered inference or importance weighting, and offers a method-of-moments estimator and a domain bootstrap for when historical domains are few.

**What it computes.** For each past domain, the pair (proxy estimate, primary estimate) and its discrepancy. A method-of-moments fit gives the mean discrepancy and the between-domain variance (in the chapter's reading: the spread of discrepancies minus the average within-domain sampling variance, floored at zero); for a new domain, the proxy estimate is shifted by the mean and its interval widened by the between-domain variance. The domain bootstrap resamples whole domains. The ladder runs first: is the proxy measured on the population the decision concerns, does it agree with the primary outcome item by item on a reviewed sample, does it lead to the same decision, and does it transfer across months or models.

**Where it would live.** The project leans on proxies: triage tiers for picks, judge verdicts for release correctness, test passes for task success, accepted activations for usefulness. `src/eval/calibration-adjustment-store.ts` stores per capability class a `passRateAdjustment` and a `knownLimitationWeight`, bounded point values with no uncertainty attached (their schema is in `src/eval/model-aware-grader.ts`). The estimate-level method would replace the point offset with a fitted distribution; a new `src/eval/proxy-calibration.ts` (new) would hold it. Past campaign months under `.planning/arxiv-funnel/` are candidate domains for triage-versus-pick discrepancies. A search of `src/`, `tools/` and `project-claude/` for proxy-outcome, surrogate-endpoint and prediction-powered terms found nothing.

**How to test.** Simulate domains with a known random-effect discrepancy and check that intervals for held-out domains cover at close to the nominal rate; with zero between-domain variance the method must reduce to the within-domain interval.

**Risks.** The primary outcome must exist for past domains, and often it does not (a release's later-confirmed defects are rarely recorded). With few domains the intervals will be wide; that is honest, but may make the adjustment useless for decisions.

**Size.** Medium.

### An anytime-valid wrapper for the fixed-sample tests

**Papers.** [Predicting fixed-sample test decisions enables anytime-valid inference](https://arxiv.org/abs/2602.13872) (arXiv 2602.13872, 2026-02-14), here the fixed-sample-decision paper.

*Campaign: a tool proposal, specified in chapter 10 (target: new:fixed-sample-test-anytime-valid-wrapper).*

**What the paper shows.** It transforms any fixed-sample test into an anytime-valid one with Type-I error control and near-optimal power, with substantial sample savings when the null is false. At each step it predicts the probability that the classical test would reject at its planned sample size, treating future observations as missing data under the null; thresholding that probability gives the stopping rule.

**What it computes.** As this chapter would instantiate it for the paired sign test of the A/B harness: after t of N planned pairs with w wins, future wins under the null follow `Binomial(N − t, 1/2)`; the predicted rejection probability is the sum, over possible future win counts, of their null probability times an indicator that the sign test at N would reject. Stop and reject when it crosses the threshold; at N the original test decides. The abstract does not say how to set the threshold, so that comes from the paper.

**Where it would live.** `src/ab-harness/stats.ts` runs an exact binomial sign test (ties as half-wins, a normal approximation for large n) and returns `commit-B`, `keep-A`, `insufficient-data` or `coin-flip`. `src/ab-harness/anytime-valid-bridge.ts` already offers continuous peeking by mapping pairs onto the shared e-process in `src/anytime-valid/e-process.ts`, a likelihood-ratio product martingale on bounded observations with Ville's inequality; `legacyFixedNAdapter` in `src/orchestration/anytime-gate.ts` is a fixed-N Z-test and is not anytime-valid. The wrapper would sit beside the bridge as a second mode that keeps the harness's own test and its decision at N.

**How to test.** Under the null with a look after every pair, the rejection rate must stay at or below α. Under alternatives, compare power and mean stopping time with the e-process bridge and with the fixed-N test.

**Risks.** The e-process already gives anytime validity; the wrapper is worth keeping only if the simulation shows the power or sample savings the abstract claims. Half-win ties and the large-n approximation complicate the exact computation.

**Size.** Small.

### Marginal-gain allocation of agents to tasks

**Papers.** [Optimal Scalability-Aware Allocation of Swarm Robots: From Linear to Retrograde Performance via Marginal Gains](https://arxiv.org/abs/2512.23431) (arXiv 2512.23431, 2025-12-29), here the swarm-allocation paper.

*Campaign: a tool proposal, specified in chapter 10 (target: new:marginal-gain-allocator).*

**What the paper shows.** Allocating limited agents among tasks by brute force can be infeasible when each task's performance scales differently. The paper gives a computationally efficient algorithm based on marginal performance gains that allocates optimally when each task's scalability function is concave, including linear, saturating and retrograde scaling. In robot-swarm simulations of collective decision-making, performance per task followed a saturating curve (Condorcet's Jury Theorem, without interference) or a retrograde curve (when physical interference restricts movement).

**What it computes.** Input: a pool of K agents and, per task, a performance function of the number of agents assigned. Output: the allocation. Rule as the chapter reads it: give each next agent to the task with the largest marginal gain, and stop when the pool is used or no task gains (a retrograde task is never pushed past its peak).

**Where it would live.** The project decides how many subagents to give each task in fan-out workflows. `src/teams/cost-estimator.ts` estimates cost per member from fixed per-topology token figures and a multiplier for coordinating roles, and `src/orchestration/miqp-cp-scheduler.ts` assigns jobs to capacity-limited slots by exhaustive branch-and-bound on small instances; neither models diminishing or negative returns from adding agents to one task. A new `src/orchestration/marginal-allocator.ts` (new) would hold the algorithm. The curves would come from campaign logs (readers per batch against agreement or yield); the `redundancy-independence-check` skill's point that same-model reviewers fail together predicts flatter, possibly retrograde curves.

**How to test.** On small instances with linear, saturating and retrograde curves, the allocator must match brute force.

**Risks.** The curves for LLM agents are unknown and costly to measure, and a curve with a threshold is not concave, which voids the optimality claim. Not worth it unless fan-outs grow large enough for allocation to matter.

**Size.** Small for the algorithm; medium if curves must be estimated.

### Bounded online estimation with an invariant prior

**Papers.** [Adaptive Koopman Predictive Control without Persistent Excitation via Matrix Normal Invariant Priors](https://arxiv.org/abs/2611.20355) (arXiv 2611.20355, 2026-11-16), here the invariant-prior paper.

*Campaign: a tool proposal, specified in chapter 10 (target: new:invariant-prior-recursive-estimator).*

**What the paper shows.** Adaptive Koopman predictive control usually needs persistent excitation. The paper formulates a recursive matrix regression in fixed lifted coordinates that extends the Kalman filter with back-to-the-prior forgetting to matrix-valued operators, using a matrix normal invariant prior centred at the operator identified offline. For any regressor sequence, and so under any feedback law, the covariance stays between two multiples of the prior covariance and the estimation error is input-to-state stable. On an academic example, a differential-drive robot and a power system with plant changes and little excitation, it gave the lowest overall tracking error among the compared estimators and prevented covariance windup.

**What it computes.** Input: the prior operator and covariance from offline identification, then a stream of regressors and observations. Output: the running estimate and covariance. As this chapter reads "back-to-the-prior forgetting", in directions the data do not excite, estimate and covariance relax toward the prior instead of growing without bound; the abstract itself asserts only the covariance bounds and input-to-state stability of the estimation error, and the exact update comes from the paper.

**Where it would live.** `src/lyapunov/k_h-adaptation.ts` updates a gain by the gradient law `K̇_H = −g·e·w` with a tractability-scaled step; it keeps no covariance. `src/koopman-memory/koopman-operator.ts` steps a fixed bilinear operator and `invariants.ts` checks zero-input retention; no online estimate of the operator exists. A search found no Kalman or recursive-least-squares code in `src/`, `tools/` or `project-claude/`. A new `src/lyapunov/invariant-prior-estimator.ts` (new) would offer a vector form as an alternative estimator for the K_H law and a matrix form for any later online fit of the Koopman operator. The try-session `.college/departments/adaptive-systems/try-sessions/self-tuning-regulator.ts` already teaches the failure it addresses: closed-loop regressors that are collinear leave one parameter direction unseen.

**How to test.** Both properties are directly testable. Feed zero, constant, collinear and adversarial regressor sequences and check that the covariance stays between two fixed multiples of the prior (bounds on the eigenvalues of the prior-whitened covariance) and that the estimation error stays bounded under bounded disturbances; whether the estimate returns toward the prior with no excitation is the chapter's reading, to be checked against the paper's update.

**Risks.** The abstract's evidence is in control systems; the project's adaptation targets may never meet poor excitation, and when data are poor the result is mostly the prior, so the prior must be good.

**Size.** Small to medium.

### A closed-form monotone PI/PID tuner for the College

**Papers.** [Closed-Form PI and PID Tuning of All-Pole Plants up to Third Order for Monotonic Minimum-Settling Step Responses](https://arxiv.org/abs/2606.02868) (arXiv 2606.02868, 2026-06-01), here the binomial-tuning paper.

*Campaign: a tool proposal, specified in chapter 10 (target: new:closed-form-binomial-pid-tuner).*

**What the paper shows.** It gives closed-form PI and PID gains for all-pole plants up to third order that realize the binomial closed loop p^n/(s+p)^n, a strictly monotonic step response with minimum settling time. Exactness requires the controller zeros to cancel plant poles, so a real-gained exact solution exists for any stable plant up to second order with PI and third order with PID; beyond that the residual factor acquires a complex pair of damping sqrt(3)/2. A quadratic nonnegativity condition gives the exact window of the design pole; it collapses at the pole-ratio-2 changeover for real poles and is nonempty for damping ratios above approximately 0.443 for complex poles. Monotonicity guarantees Mt = 1, hence Ms ≤ 2, phase margin ≥ 60 degrees and gain margin ≥ 6 dB, and load-disturbance attenuation obeys IAEd = 1/Ki. At matched maximum sensitivity the design settled faster than SIMC on the third-order example, with markedly lower controller gains and peak control effort.

**What it computes.** Input: plant order and poles (real, or a real pole plus a complex pair) and a design pole. Output: PI or PID gains, the admissible design-pole window, and a refusal for plants outside the exact cases.

**Where it would live.** A search of `src/` for PID found only process, project and primitive identifiers and one test-fixture line naming PID controller tuning, so no runtime consumer is known. Its home is teaching: the electronics concept `.college/departments/electronics/concepts/analog-systems/feedback-stability.ts` explains phase and gain margin, and the adaptive-systems try-sessions (for example `self-tuning-regulator.ts`) show the step-by-step format a tuning exercise would take. The tuner would be a small pure helper beside a new try-session, moved into `src/` only if a consumer appears.

**How to test.** For each plant class, simulate the closed-loop step response and check zero overshoot; check Ms ≤ 2, phase margin ≥ 60 degrees and gain margin ≥ 6 dB; check that a design pole outside the window breaks monotonicity; check IAEd = 1/Ki on a unit load step; check that a fourth-order plant is refused.

**Risks.** Teaching value only; as runtime code it is not worth building.

**Size.** Small.

### Diverse witnesses for temporal rules

**Papers.** [STLts-Div: Diversified Trace Synthesis from STL Specifications Using MILP (Extended Version)](https://arxiv.org/abs/2603.17293) (arXiv 2603.17293, 2026-03-18), here STLts-Div.

*Campaign: a tool proposal, specified in chapter 10 (target: new:diverse-trace-synthesizer).*

**What the paper shows.** Writing the right Signal Temporal Logic specification is hard, and a single witness trace rarely shows what a specification admits. STLts-Div generates sets of behaviorally diverse traces that satisfy a formula, building on a MILP encoding of the formula and the system model, with three diversification objectives (Boolean distance, random Boolean distance and value distance) solved iteratively; it is a lightweight Python tool that integrates with Gurobi.

**What it computes.** Input: a formula over a discrete-time signal, a horizon, and constraints on the signal (ranges, step sizes). Output: a set of satisfying (or, negated, violating) traces, each chosen to be as far as possible from those already found under one of the three objectives, whose exact definitions come from the paper.

**Where it would live.** The project writes temporal rules without seeing their witnesses. `src/orchestration/mesh-degree-monitor.ts` escalates when a node's degree stays below its floor for longer than a grace window, a bounded temporal property over a degree signal; `tools/session-retro/analyze-trace.mjs` flags write-without-read, long Bash calls, read-edit cascades and parallel bursts over the tool trace. The `guard-form-invariance-test` skill re-renders labelled cases to check that a guard follows effect, not form; diverse witnesses are the generative complement, showing an author what a rule actually admits or flags. The only file that matched a search for MILP, Gurobi or signal temporal logic is `miqp-cp-scheduler.ts`, an exhaustive branch-and-bound for small instances; no other file in the searched trees mentions them. For short horizons over integer signals (degrees, counts), enumeration or branch-and-bound could stand in for a solver.

**How to test.** Every generated trace must satisfy the formula under an independent evaluator, and later traces must be farther from earlier ones than a single re-sampled witness would be. Then run the mesh monitor on generated satisfying and violating traces: any disagreement between monitor and evaluator is a defect in one of them.

**Risks.** The tool is built to integrate with Gurobi and the encoding takes work. Not worth a general tool unless defects from unforeseen traces in monitors and guards recur.

**Size.** Medium; small if limited to enumerating short integer traces.

### Similarity-aware diversity and information-variance complexity

**Papers.** [A Unified and Predictive Measure of Functional Diversity](https://arxiv.org/abs/2509.16133) (arXiv 2509.16133, 2025-09-19), here pVS.

*Campaign: a tool proposal, specified in chapter 10 (target: new:vendi-diversity-score).*

[Statistical complexity from fluctuations in the information content](https://arxiv.org/abs/2608.19485) (arXiv 2608.19485, 2026-08-19), here the information-variance paper.

*Campaign: a tool proposal, specified in chapter 10 (target: new:information-variance-complexity).*

**What the papers show.** The first adapts the probability-weighted Vendi Score as a functional-diversity index, defined as the exponential of the Rényi entropy of the eigenvalues of the abundance-weighted trait similarity matrix, and argues that one index captures richness, divergence and evenness. It proves invariance to functional redundancy, set monotonicity, distance monotonicity and concavity, and shows the expected ground-truth behavior on simulated ecosystems where many other metrics fail. The second proposes the variance of the information content, C, as a statistical complexity measure: it vanishes for both ordered and equiprobable states and peaks in intermediate regimes, typically shifted toward order; for Boltzmann-Gibbs systems it is proportional to energy fluctuations and heat capacity and peaks at continuous phase transitions, as illustrated for the two-dimensional Ising model.

**What it computes.** pVS: input items with a similarity kernel and abundances (usage counts, record weights); output an effective number of distinct items. The weighting that forms the abundance-weighted matrix and the entropy order should be taken from the paper. C: input a categorical distribution; output the variance of surprisal, which written out is `Σ p_i (ln p_i)² − (Σ p_i ln p_i)²` (the chapter's expansion of the definition).

**Where it would live.** `src/drift/context-entropy.ts` computes a normalised Shannon entropy over context-segment weights (`0` collapsed, `1` uniform) with healthy, collapsing and collapsed bands; C would be a second export beside it, telling a single-tool or single-segment distribution and a uniform one (both zero) apart from a structured mix. `src/skill-isotropy/audit.ts` tests whether skill embeddings are isotropic; pVS over the same embeddings, weighted by activation counts, would add an effective number of distinct skills, and over sampled candidates (drafts, dream ideas) it would show whether more samples add distinct options, since a near-duplicate barely moves it. Both would be new files in those directories. pVS is also an ecology index in its home field, which the project's ecosystem material could use.

**How to test.** Take the unit tests from the stated properties: duplicating an item leaves pVS unchanged, adding a distinct item does not lower it, moving items apart does not lower it; C is zero for a point mass and for a uniform distribution and positive in between.

**Risks.** The eigendecomposition grows cubically with the number of items; the kernel and entropy order decide the value; both are descriptive until a decision uses them. Not worth building without a consumer.

**Size.** Small.

### Adjacency spectral radius under graph thinning

**Papers.** [Adjacency Spectral Radius Under Laplacian Sparsification: Deterministic and Probabilistic Bounds](https://arxiv.org/abs/2606.07459) (arXiv 2606.07459, 2026-06-05), here the sparsification-bound paper.

*Campaign: a tool proposal, specified in chapter 10 (target: spectral topology signature (the rho term used by spectral-topology-preflight)).*

**What the paper shows.** Spielman-Srivastava sparsification preserves Laplacian quadratic forms within (1 ± ε) but does not directly control the adjacency spectral radius λ1, which governs the NIMFA epidemic threshold and arises in spectral clustering. The paper proves |λ1(A_H) − λ1(A_G)| ≤ ε(2Δ − λ1) deterministically, a sharp ε·λ1 bound for reweighting sparsifiers, and O(εΔ/√c) with high probability under effective-resistance sampling, with a separate bound for graphs with delocalized Perron eigenvectors and spectral gap Ω(Δ) and lower bounds showing tightness for regular graphs.

**What it computes.** Given a communication graph, its thinned version and the sparsifier's ε, the guaranteed bound on how far λ1 of the adjacency matrix moved.

**Where it would live.** The campaign named the ρ term of the coordination signature as the target, but the term does not fit as computed. `topologySignature` in `src/learn/generators/team-generator.ts` takes ρ as the spectral radius of the row-stochastic operator P, which is 1 for every archetype, in closed form, and the `spectral-topology-preflight` skill records ρ without scoring it. No graph is thinned anywhere in what was read. The bound would apply only if the signature gained an adjacency term λ1(A) for non-archetype graphs, for example a large mesh thinned to cut message cost; reading λ1 as the speed at which an error spreads through a team is this chapter's analogy, not the paper's claim.

**How to test.** Thin random graphs by effective-resistance sampling and check numerically that the deterministic bound holds.

**Risks.** There is no consumer, and the skill deliberately ranks on κ and Δ. Not worth building until the team generator handles arbitrary thinned graphs.

**Size.** Small, and last in priority.

## Procedure proposals

### Correction events coded on four axes

**Papers.** [How Coding Agents Fail Their Users: A Large-Scale Analysis of Developer-Agent Misalignment in 20,574 Real-World Sessions](https://arxiv.org/abs/2605.29442) (arXiv 2605.29442, 2026-05-28), here the misalignment study.

*Campaign: a procedure proposal, specified in chapter 10 (process: session retrospectives and observation capture of correction events).*

**What the paper shows.** In 20,574 coding-agent sessions from 1,639 repositories across IDE and CLI workflows, misalignment was operationalized as a breakdown made visible by developer pushback and annotated on four axes: form, cause, cost and resolution. Seven recurring forms span how agents read projects, interpret intent, follow rules, bound their actions, implement and execute code, and report progress. 90.50% of episodes imposed effort and trust costs rather than irreversible damage, yet 91.49% of visible resolutions required explicit user correction. Patterns persisted across adjacent sessions and shifted over time: overall rates declined while constraint violations and inaccurate self-reporting grew in share.

**What changes.** A `correction` event gains four payload fields: form (the paper's seven forms, named as in the paper; the abstract only describes their span), cause, cost (effort, trust, irreversible) and resolution (user-corrected, self-corrected, unresolved). The harvester counts corrections by form per session; the retrospective shows the share of rule-following and self-reporting forms over time and flags a form that recurs in adjacent sessions.

**Where it applies.** `tools/session-retro/observe.mjs` already accepts `correction` with a free-form payload, and the `session-observatory-live` skill lists it, with `impact` as a common field. `src/retro/observation-harvester.ts` folds gap, promotion, friction, win and decision events into its summary and ignores corrections as informational, so today they are captured and then dropped. `tools/session-retro/generate.mjs` renders observations grouped by kind.

**How to tell it works.** After a run of sessions, a second reader codes the same corrections without seeing the first coding, and agreement on form is measured as in the reliability proposal below. If corrections stay unlogged, the procedure has failed; blocked tool calls in the flight recorder could seed candidates.

**Risks.** Coding takes effort and counts per session are small. An agent logging its own corrections is the wrong instrument for the inaccurate-self-reporting form, one of the two the paper finds growing in share.

**Size.** Small.

### What the operator sees: evidence before verdicts, assumptions instead of derivations

**Papers.** [Human-AI Complementarity: A Goal for Amplified Oversight](https://arxiv.org/abs/2510.26518) (arXiv 2510.26518, 2025-10-30), here the complementarity paper.

*Campaign: a procedure proposal, specified in chapter 10 (process: review and verification handoffs to the operator).*

[Self-verifiable LLM-driven science and why it needs human researchers](https://arxiv.org/abs/2611.26754) (arXiv 2611.26754, 2026-11-19), here the self-verifiable-science paper.

*Campaign: a procedure proposal, specified in chapter 10 (process: agent-assisted research review (campaign claims and derivations)).*

**What the papers show.** In fact-verification of AI outputs, combining AI and human ratings on the basis of the AI rater's confidence beat either alone, and an AI assistant improved human accuracy, but the kind of help mattered: displaying the AI's explanation, confidence and labels led to over-reliance, while showing only search results and evidence fostered more appropriate trust. The second paper argues that the cost of re-checking, not generating, limits AI-assisted research, and describes a harness in which the model proposes the starting assumptions, a human reviews them, and everything built on them is checked by Lean 4; its examples show scientific arguments expressed as formal proofs from explicit assumptions, including experimental results, known theoretical statements and assumptions the agent adds.

**What changes.** A, review handoffs: for items the operator decides (minor-optional findings, disputed findings, release questions), the handoff leads with the cited location's text, the diff hunk and the output of any check run; the judge's label, explanation and confidence are shown after the operator records a decision, or not at all. Items on which a calibrated AI rater is confident proceed on its rating and the rest go to the operator. B, research claims: where a campaign claim rests on a derivation, the agent writes the assumption list (each cited result with its quote, each experimental value, each added assumption), the operator reviews only that list, and the derivation is checked in Lean wherever it can be formalized.

**Where it applies.** The judge in `tools/ship-review/adversarial-ship-review.mjs` returns for each finding a severity, a problem statement and one of `real-fix-now`, `real-minor-optional` or `rejected-false-positive`, and the reviewers attach a confidence label: the display the first paper links to over-reliance. The `completion-claim-ledger` skill already separates claims by the strength of their check. A Lean toolchain and Mathlib commit are pinned in `src/mathematical-foundations/lean-toolchain.md`, and `tools/verify-mathlib-pin.sh` builds the load-bearing namespaces, so part B can start with mathematical concepts in the College.

**How to tell it works.** For A, compare operator decisions made evidence-first and verdict-first on past findings whose outcome is known. For B, record the operator's review time per claim and how often an assumption list hid the conclusion it was meant to support.

**Risks.** A slows reviews; routing by confidence needs the calibrated confidence of the distribution proposal. B is costly to formalize, most campaign claims are not formal, and the Lean build is heavy.

**Size.** Small for A; large for B.

### Order-swapped pairwise judging

**Papers.** [Tampered ML: Evaluating LLM Judgment of Machine Learning Research](https://arxiv.org/abs/2610.32114) (arXiv 2610.32114, 2026-10-23), here Tampered ML.

*Campaign: a procedure proposal, specified in chapter 10 (process: pairwise LLM judging in arXiv-campaign triage, plan review and release review).*

**What the paper shows.** The benchmark has 1,858 item-pairs, each an experiment proposal reconstructed from a published ML paper and a minimally edited counterfactual with a targeted methodological flaw; models must pick the sounder proposal in both presentation orders. A human validation study estimated 86% of items valid (95% CI: 81-91%). Frontier models were above chance but far from reliable (Opus 5 achieving 77.9% accuracy), highly sensitive to presentation order, and favored flawed designs that look more specific, transparent or conventional.

**What changes.** Whenever a model's choice between two options decides something (which paper to keep, which plan or draft wins), run it twice in separate calls with the order swapped and accept only a consistent verdict; an inconsistent pair is a tie that goes to a deterministic tie-break or the operator. Log the inconsistency rate per site. Judge prompts gain one line: before preferring the more specific, transparent or conventional option, name the methodological property that makes it sounder. Shuffling candidate order across two runs of a list prompt is this chapter's extension; the paper tests pairs.

**Where it applies.** The campaign's picker prompt in `.planning/arxiv-funnel/2026-18mo/scripts/prompts-18m.mjs` tells the model that two picks may not carry the same idea and to pick the better-supported paper, a pairwise judgment inside a list; the second admission reader is blind to the first reviewer's reasoning but sees the proposals in the order of its input file. The judge of `adversarial-ship-review.mjs` dedupes and classifies findings across lenses.

**How to tell it works.** Plant flawed counterfactuals of the project's own material (a concept draft with an introduced methodological flaw) and measure accuracy in both orders; the inconsistency rate is itself the measure of order sensitivity.

**Risks.** It doubles judge calls; consistent and wrong remains possible.

**Size.** Small.

### Reliability and controls before a score counts as evidence

**Papers.** [Measurement Without Validity: The Compounding Reliability Problem in Agentic AI Evaluation](https://arxiv.org/abs/2608.00794) (arXiv 2608.00794, 2026-08-01), here the compounding-validity paper.

*Campaign: a procedure proposal, specified in chapter 10 (process: judge-scored review, critique and release gates).*

[Do Language Models Align with Brains? Prediction Scores Are Not Enough](https://arxiv.org/abs/2605.14025) (arXiv 2605.14025, 2026-05-13), here L-PACT.

*Campaign: a procedure proposal, specified in chapter 10 (process: review and release gates that accept a positive score as evidence for a claim).*

**What the papers show.** The first models validity across three layers, V_total ≤ V1 × V2 × V3 (task generation, human-simulator calibration, automated judgment). In five agentic benchmark configurations V1 and V2 were measurable and degraded, but V3 could not be quantified: three of the four benchmarks score with a single deterministic rule, so no second rater exists and reliability is undefined. Of 55 surveyed agentic evaluation papers, 26 report no chance-corrected inter-rater statistic of any kind (a determination four independent raters recovered at Krippendorff's α = 0.834), and approximately 80% use structurally mismatched, incomplete or absent inter-rater reliability metrics (four-rater range 60.7%-84.4%). It also documents task validity flaws in 7 of 10 benchmarks and up to 9 percentage points inter-simulator variance, and gives eight prescriptions with thresholds: intraclass correlation ≥ 0.70 and α ≥ 0.67/0.70/0.80 by consequence level. L-PACT compared real model features with nuisance baselines and severe controls, normalized evidence against brain-brain ceilings, and ran assay-sensitivity checks showing that its references, including a deterministic implanted-signal simulation, can produce positive evidence when expected. Its locked set holds 414 predictive-control rows, 2304 relational profile rows, 4320 mechanism-stripping rows, 420 brain-brain ceiling rows and 146 integrated decision rows; no real model row passed, all 146 integrated rows were control-explained, and less stringent single-criterion rules would have counted the raw positives.

**What changes.** Each judge-scored gate gets a short record: who generated the items, whose calibration it uses, who judges, and whether a second rater exists; for a single deterministic rule the record says reliability is undefined instead of implying it. Before a model-judged gate is relied on, a sample is rated by a second rater (the operator, or a model differing in the factors the `redundancy-independence-check` skill names) and agreement is reported with a chance-corrected statistic that fits the rating design, held to the paper's thresholds by consequence level, with release gates at the top. Each gate also gets a positive control (an implanted defect it must catch) and a nuisance baseline (the same score computed from features that should not matter, such as length or position); a positive the baseline reproduces is recorded as control-explained, not as support.

**Where it applies.** The dream's evaluation reports rule precision as (real + stale) over (real + stale + false positive) from verdicts that one operator records (`src/dream/verdicts.ts`, `src/dream/eval.ts`): a single-rater measure whose reliability is undefined in the paper's terms. `src/critique/review.ts` passes a skill when no stage reports an error-severity finding; the ship review runs five lenses blind to each other and a judge; campaign triage is model-judged. None of these reports a chance-corrected agreement statistic, and a search of the three trees for Krippendorff, inter-rater and Cohen's kappa found nothing.

**How to tell it works.** Every gate has its record, its sampled agreement figure and its control results; a gate that fails its positive control is fixed before its scores are cited.

**Risks.** Second ratings cost operator time, and small samples make agreement statistics imprecise.

**Size.** Medium.

### Independent cross-check of sole-reference checks

**Papers.** [Discovery and rectification of an error in high resistance traceability at NPL: a case study in how metrology works](https://arxiv.org/abs/2512.02887) (arXiv 2512.02887, 2025-12-02), here the NPL case study.

*Campaign: a procedure proposal, specified in chapter 10 (process: release and verification gates: independent cross-check of any sole-reference check chain).*

**What the paper shows.** At NPL, calibrations of 100 MOhm and 1 GOhm standard resistors from 2001 to 2015 were in error by approximately 0.7 ppm, with quoted uncertainties (k=2) of 0.4 ppm and 1.6 ppm. Inter-comparisons did not detect it, mainly because the transportation drift of the comparison standards was too large to resolve it, and single-electron current research did not either, since at this value the error was on the borderline of significance. A comparison with PTB of a new instrument, the ULCA, whose transport stability was not yet established, was discrepant enough to start the investigation that found the error. The paper recommends a buffer of at least a factor of 10 between claimed uncertainty and the uncertainty customers require.

**What changes.** Keep an inventory of checks that are the only evidence for a claim. For each, state the claim and the check's resolving power (the smallest defect it can detect), aim for resolving power well finer than the claim needs (the paper's factor-of-10 buffer where it can be measured), and schedule a comparison against an independently built check. Treat a discrepancy, even from a check not yet trusted, as reason to audit the chain, as the ULCA comparison was.

**Where it applies.** `.planning/arxiv-funnel/2026-18mo/scripts/study-check.mjs` checks each reported figure against its own paper's abstract, but checks the numbers in chapter prose against the pooled abstracts of the batch, so it cannot resolve a figure moved from one paper to another: its resolving power is coarser than the rule it backs. `write-attestation.mjs --check` confirms that an attestation exists and is fresh relative to HEAD and the latest tag, not that the review covered the diff. The dream's rule precision rests on one reviewer's verdicts, and the vitest step of `tools/pre-tag-gate.sh` is described as mirroring CI, so it and the CI-on-dev step are not independent checks of the code.

**How to tell it works.** Each cycle, every inventoried check is either confirmed by its independent counterpart or yields a discrepancy that is investigated.

**Risks.** Independent checks take effort to build; without a real claim behind each, the inventory becomes ritual.

**Size.** Small to start (the inventory); medium over time.

### Diagnose before changing: one variable per evaluation run

**Papers.** [EvalLoop: A Methodology for Evaluation-Driven Iterative Improvement of Business AI Systems](https://arxiv.org/abs/2607.05638) (arXiv 2607.05638, 2026-07-06), here EvalLoop.

*Campaign: a procedure proposal, specified in chapter 10 (process: skill refinement and campaign iteration loop).*

**What the paper shows.** EvalLoop groups metrics into dimensions, classifies why outputs fail within weak dimensions, and varies one system variable per evaluation run, comparing dimensional profiles before and after. In a case study (10 models, 3 providers, 18 metrics, 5 dimensions, 3 iterations), 69% of hallucination failures were prompt-induced interpretation errors invisible in aggregate scoring. A targeted prompt fix improved the best model from 82.6% to 94.6% overall, concentrated in the diagnosed dimensions (Content Accuracy +16.8pp, Synthesis Power +26.4pp), while an undirected configuration change in a prior iteration produced zero impact. A one-time blind human gate on a finalist panel (4 models, 16 cases) confirmed the dimensional rankings, a 94% reduction in review burden compared with evaluating the full design.

**What changes.** Every improvement loop records exactly one changed variable per iteration and a dimensional profile (for skills: activation, procedure adherence, output form, safety), classifies failures inside the weakest dimension before choosing a change, and refuses a second change in the same iteration. Campaigns change one thing in the funnel per month and compare their profiles (triage share, admission rate, check failures). Final selection among close candidates goes to one blind human gate on a small finalist panel.

**Where it applies.** The `skill-forge` skill's trial-and-revise step already diagnoses from traces, edits only at the implicated point and keeps the best version by probes passed, so it meets most of this. `src/eval/optimization-driver.ts` does not: each iteration benchmarks per-chip pass rates and records `hintsApplied` from `generateModelHints([], null)`, with no failure list passed in, and stops on convergence, divergence, an iteration cap or a timeout, with no dimensions or failure classes. In `src/critique/loop.ts` the revise step receives all findings of an iteration at once.

**How to tell it works.** Iteration logs show one change per iteration, and gains land in the diagnosed dimensions.

**Risks.** Slower loops; with few probes per dimension, profiles are noisy.

**Size.** Small.

## Suggested order

1. Order-swapped pairwise judging: the cheapest change, it applies at once to campaign and review prompts and measures its own value through the inconsistency rate.
2. Correction events coded on four axes: a few payload fields and one harvester change, and it yields the outcome data that the confidence and reliability proposals need.
3. Evidence before verdicts in review handoffs (part A): it changes what the operator sees at every release, at small cost.
4. Reliability and controls before a score counts: needed before any new score, including those proposed here, is cited as evidence.
5. Independent cross-check of sole-reference checks: the inventory is cheap and the campaign's own checker already shows a resolution gap.
6. Diagnose before changing: a small change to the optimization driver plus a rule for campaigns.
7. Claim records (part A of the attestation proposal): the campaign scripts already verify quotes, and a typed record makes that reusable.
8. Confidence as a distribution, then small-sample conformal thresholds: worth doing once outcomes from items 2 and 4 accumulate.
9. The outside-the-agent run record, starting with the adapter over the flight recorder: the largest potential gain at the largest cost.
10. The remaining tool proposals when a consumer appears: the anytime-valid wrapper (only if simulation beats the existing e-process), skill-library health, proxy calibration, marginal allocation, the invariant-prior estimator, the diversity scores, diverse witnesses, the PID tuner as College material, and the spectral bound last, since ρ is constant in the current signature.
