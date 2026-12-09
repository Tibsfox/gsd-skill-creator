# Procedures: evaluating, curating and checking memory

This chapter draws on ten papers. Eight of them become three operating procedures for gsd-skill-creator. The first says how to test a change to `src/memory/` or to a memory skill before trusting it. The second says how to review and prune the always-loaded memory files: the `MEMORY.md` index, its topic files and `CLAUDE.md`-style instruction files. The third is a periodic health check of the memory stack. The other two fed the [context-handoff](../../../project-claude/skills/context-handoff/SKILL.md) skill instead of a procedure; they are listed at the end and not repeated here.

Three rules hold for every procedure below.

- **Agents read and test; the operator changes state.** The new memory features ship behind four default-off flags in [project-claude/settings.json](../../../project-claude/settings.json) under `gsd-skill-creator.feature_flags`: `memory_perishability_recency`, `memory_scored_eviction`, `memory_dream_pass` and `memory_derived_invalidation`. No step here tells an agent to turn a flag on, edit a settings file, delete or deprecate memory, or install a hook. Those steps are written as proposals for the operator.
- **Name what was not tested.** Each step lists the evidence it produces. A step whose evidence is missing has not run, whatever the summary says.
- **The papers set direction, not thresholds.** Almost none of them give a pass threshold that carries over to this repository. Where a step needs a number, it is a local choice and is labelled as one.

## Procedure: evaluating a memory change

### When to run it

Run it before you trust any of these:

- a change to a file under [src/memory/](../../../src/memory/), above all [scorer.ts](../../../src/memory/scorer.ts), [short-term.ts](../../../src/memory/short-term.ts), [reflection.ts](../../../src/memory/reflection.ts), [read-write-reflect.ts](../../../src/memory/read-write-reflect.ts), [service.ts](../../../src/memory/service.ts), [relation-store.ts](../../../src/memory/relation-store.ts), [lifecycle-policy.ts](../../../src/memory/lifecycle-policy.ts), [dream-pass.ts](../../../src/memory/dream-pass.ts) and [derived-memory-graph.ts](../../../src/memory/derived-memory-graph.ts);
- a change to the procedure in a memory skill: [cue-anchored-memory](../../../project-claude/skills/cue-anchored-memory/SKILL.md), [memory-authority-label](../../../project-claude/skills/memory-authority-label/SKILL.md), [memory-retraction-sweep](../../../project-claude/skills/memory-retraction-sweep/SKILL.md), [memory-hubness-gate](../../../project-claude/skills/memory-hubness-gate/SKILL.md), [memory-use-warrant](../../../project-claude/skills/memory-use-warrant/SKILL.md) or [lesson-admission-gate](../../../project-claude/skills/lesson-admission-gate/SKILL.md);
- a request to the operator to enable one of the four memory flags. The evaluation is the evidence the operator decides on.

### Steps

1. **Write the expected behaviour before running anything.** List the memory items the change should update (a superseded fact, an evicted low-value entry, a merged failure cluster) and the items it must preserve (a pinned rule, a fact that was only challenged weakly, an entry still needed by a probe). Give each a gold label: update or preserve.
   *Exit:* every item the change touches has a label. *Evidence:* a short spec table, written before the code runs, so the labels cannot be fitted to the output.

2. **Record a baseline on the unchanged code.** Run `npx vitest run src/memory` and keep the pass, fail and skip counts. Look at the skips. [memory-eval-suite.test.ts](../../../src/memory/__tests__/memory-eval-suite.test.ts) uses `describe.skipIf` and runs only when the operator's local `.grove/arena.json` exists, so on a clean checkout its three evals are skipped, not passed. On the checkout used for this chapter the directory run reported 42 test files passed and 1 skipped.
   *Exit:* baseline counts recorded, and each skipped suite named with its reason. *Evidence:* the vitest summary lines.

3. **Exercise flagged code through constructor options, never through settings.** Each flag has an explicit override that a test can pass: `features: { perishabilityRecency, scoredEviction, dreamPass }` on `ReadWriteReflect`, `evictionPolicy: 'scored'` on `ShortTermMemory`, and `derivedInvalidation: true` on `MemoryService`. [memory-lifecycle-wiring.test.ts](../../../src/memory/__tests__/memory-lifecycle-wiring.test.ts) is the pattern. Test both sides: with the option on, the new behaviour appears; with it absent, behaviour is unchanged. The flag reader in [src/settings/read-settings.ts](../../../src/settings/read-settings.ts) returns false on a missing key or any read or parse error. When this chapter was written, neither deployed file it reads carried the four memory keys, so the off path is what this checkout runs.
   *Exit:* an on test and an off test for each option the change touches. *Evidence:* test names and results.

4. **Score presence and absence separately.** For each probe question, write presence criteria (current valid items that must appear in the answer or result) and absence criteria (superseded, retracted or deleted items that must not appear). Report the presence accuracy, the absence accuracy and the combined forgetting-aware score as three numbers. Build the fixtures the way [retrieval-eval.test.ts](../../../src/memory/__tests__/retrieval-eval.test.ts) does: seeded, labelled records, no temporal decay, no relative-date wording, so the test cannot drift by day.
   *Exit:* no change is accepted that raises presence while lowering absence without that trade being stated. *Evidence:* the three scores before and after.

5. **Report a profile, not one score.** Split the probes by their gold label. Accuracy on update probes measures plasticity; accuracy on preserve probes measures stability. Add the shortcut baselines: always update, always preserve, and "return the latest value". If a shortcut scores close to the change, the probes do not test what you think.
   *Exit:* both sides of the profile and the baselines are reported. *Evidence:* a small table, plus the failure category of each wrong probe (lost source, wrong time order, overwrote history, under-update, over-update).

6. **For a retention or eviction change, run the restore counterfactual.** This covers scored eviction, `compact()` in [read-write-reflect.ts](../../../src/memory/read-write-reflect.ts), perishability decay and any capacity bound. For each probe the change gets wrong, put the needed entries back into the read-time context, rerun the same reader, and sort the error: irreversible (the entry was evicted and restoring it fixes the answer), recoverable (the entry survived but retrieval missed it) or residual (still wrong after restoration). Report which retrieval path was used, because the bins depend on it. Include a deliberately destructive control so you know the comparison can detect a loss.
   *Exit:* each error is in one bin, and the control is detected. *Evidence:* a per-probe record of needed ids, surviving ids, result under the policy and result restored.

7. **For a consolidation or lifecycle change, compare against fixed rules and raw episodes.** This covers [dream-pass.ts](../../../src/memory/dream-pass.ts), the reflection pass and the lifecycle state machine in [lifecycle-policy.ts](../../../src/memory/lifecycle-policy.ts). Compare the change with three controls on the same recorded stream: no memory, the raw entries kept unconsolidated, and the best single fixed rule (always keep, always compress). Score at a short and a long horizon, since the better choice can flip. For the dream pass, read `lastDreamPass` on `ReadWriteReflect`: the result is advisory, and its `committed`, `probeReport.lostIds`, `refusedMerges` and `undo` fields say whether the probe gate held. The tests in [dream-pass.test.ts](../../../src/memory/__tests__/dream-pass.test.ts) ("probe answerability is never lost on commit", "undo is exact") are the invariants to keep green.
   *Exit:* the change beats the raw-episode control and the best fixed rule on the long horizon, or the report says it does not. *Evidence:* the controls table.

8. **Run the full gate.** Run `npx vitest run` and `npx tsc --noEmit`. A targeted run is not enough: repository-wide audits such as [src/security/loader-context-audit.test.ts](../../../src/security/loader-context-audit.test.ts) also cover files under `src/memory/`. For a skill change, also run `node tools/skill-frontmatter-doctor.mjs --strict` and check the skill's `triggering.test.md`.
   *Exit:* green, or each failure triaged. *Evidence:* the summary lines.

9. **Write the report and stop.** State the change, the spec table, the profile, the bins, the controls, and what was not tested (for example, a skipped eval suite or no live vector tier). If the change sits behind a flag, end with a recommendation for the operator on whether to enable it. Do not enable it.
   *Exit:* report written. *Evidence:* the report.

### Traps the papers found

- **A single aggregate score hides the failure.** Systems with similar overall accuracy (Graphiti, LangMem, MemoryOS) had different profiles, with previous-value accuracy of 96.4 against 67.9 for Graphiti and LangMem.
- **Presence-only scoring overstates memory.** Stale items count as correct unless an absence criterion catches them.
- **A smaller forgetting penalty is not better forgetting.** The penalty for raw LLMs fell from 32.6 weekly to 17.8 quarterly because truncation had hidden the old memory, not because the models forgot it properly.
- **An untested restore can overstate destruction.** Run the tightness checks too: restore only the surviving needed entries, restore the whole retained store, and inject a placebo of similar size. Each bounds how much of the irreversible bin is real.
- **A short-horizon win can reverse.** A myopic policy scored worse than a trivial fixed rule.
- **A skipped suite reads as green.** Step 2 exists for this reason.

### Why

From Recall to Forgetting: Benchmarking Long-Term Memory for Personalized Agents (arXiv 2604.20006) introduces Forgetting-Aware Memory Accuracy because "Evaluations of four LLMs and six memory agents reveal frequent reuse of invalid memories and failures to reconcile evolving memories." In its error analysis, 16 of 25 recommending errors (64%) came from outdated memory that was not forgotten, and all reasoning errors (100%) involved incomplete retrieval. Its penalty from 32.6 weekly to 17.8 quarterly is the truncation trap in the Traps list. Its evidence is simulated conversations with explicit updates, and its judges are LLMs that agreed with humans 88.3% of the time on a sample. Probing Stability-Plasticity Tradeoffs in Agent Memory through Cognitive Experimental Paradigms (arXiv 2609.30558) supplies step 5. Its suite has "1,246 ordered sessions, and 224 probe questions." Mem0 scored 28.6 on plasticity and 54.5 on stability. A latest-value shortcut scored 18.8%, which shows the suite was not solvable by that shortcut. The paper warns that the paradigm scores are highly collinear (mean Pearson 0.93), so probe-type decomposition carries most of the signal. The suite is English text written with LLM help. What Eviction Destroys: A Restore-Counterfactual Audit of Forgetting in Agent Memory (arXiv 2609.08279) supplies step 6. "Under top-k retrieval at an 80k-token budget, the irreversible share among errors corrected by restoration is 0.67-0.73 for FIFO, random, and redundancy-aware eviction, compared with 0.60 for LLM-importance." At 8k tokens it reaches 1.00 for all four policies. In its tightness checks, injecting the whole retained store recovered only 2% of irreversible cases, and a placebo flipped 8.3% against 100% for the gold restore, so the irreversible bin is mostly real. Its matched-accuracy test resolves differences only to 1.2-6 percentage points, and it needs gold labels, so here it works on authored fixtures, not on live stores. VitaBench: Memory Lifecycles Beyond Retrieval (arXiv 2610.14731) supplies step 7: "60.2% and 56.5% of states, respectively, change their preferred action between short and full horizons," and on its Naturalistic tier a learned delayed policy reached "101.5 versus 83.4 joint utility" over the best fixed strategy (always compress), while a myopic H=1 policy scored 10.6. Its operators and costs are synthetic, and its results rest on six held-out streams per tier. Useful Memories Become Faulty When Continuously Updated by LLMs (arXiv 2605.12978) is the reason step 7 includes a raw-episode control: raw trajectories scored 76.6 against 43.2 for default in-place consolidation in its ARC-AGI Stream attribution study.

## Procedure: curating always-loaded memory files

### When to run it

Always-loaded files are paid for in every session: the `MEMORY.md` index, the topic files it links, the repository [CLAUDE.md](../../../CLAUDE.md) and its source [project-claude/CLAUDE.md](../../../project-claude/CLAUDE.md). Run this procedure when:

- the index or an instruction file has grown since the last review, or someone asks which lines can go;
- a session missed a fact that was recorded (a delivery failure, in the terms of cue-anchored-memory);
- a campaign or release has ended and its "current state" lines are now history;
- someone proposes a consolidation: merging topic files, rewriting the index, or summarizing a batch of sessions into lessons.

The agent prepares a line-by-line proposal. The operator applies every removal, archive and rewrite. This matches the rule in [cue-anchored-memory](../../../project-claude/skills/cue-anchored-memory/SKILL.md): "Propose, apply on a go".

### Steps

1. **Survey before writing.** List every always-loaded file with its line count. For each subject you expect to touch, search the index, the topic files and the instruction files for the subject and its aliases. Open only the related files.
   *Exit:* you know every place each subject is recorded. *Evidence:* an inventory with line counts and a duplicate list.

2. **Keep the raw sources.** A topic file, a session record or a commit that a line was distilled from is the evidence. Do not propose to delete it, and do not rewrite it in place. A new consolidated line is appended with a pointer back to its source. An old line leaves only by explicit removal, never by being overwritten.
   *Exit:* every proposed new line has a source pointer. *Evidence:* the pointers.

3. **Give each line its reason, end condition and authority.** Use cue-anchored-memory step 7 ("Prune by reason"). A line whose reason is recorded and whose end condition is met is a removal candidate. A line whose reason still holds stays. A guard (MUST, NEVER, fail closed) or a recorded user instruction is listed for the operator and never removed on the agent's reading. A line with no reason is neither kept nor removed by default: recover the reason from the topic file or the commit that added it, or mark it "reason unknown". Use [memory-authority-label](../../../project-claude/skills/memory-authority-label/SKILL.md) for who said it, what kind of statement it was and its scope, so that a merge never upgrades a one-time approval into a standing rule.
   *Exit:* every line has a verdict: keep, remove (with evidence), operator decides, or reason unknown. *Evidence:* the verdict table.

4. **Find conflicts, stale lines and broken references.** Two lines that disagree become one line with explicit conditions, or one line that supersedes the other with a date. A preference that was updated must not stand beside its old value. After any proposed rename, move or merge, search for the old path and list every reference to fix.
   *Exit:* no unresolved conflict and no dangling reference in the proposal. *Evidence:* the conflict list and the reference search.

5. **Check that each line sits where it belongs.** A section that reads more like a sibling file's subject than its own is misfiled. A topic file that has absorbed several unrelated subjects is a split candidate. Organization pays mainly in search cost, so a reorganization must not be sold as an accuracy fix.
   *Exit:* misfiled sections listed with a proposed home. *Evidence:* the list.

6. **Gate any consolidation.** Consolidate only on an explicit trigger with a logged reason, not at every session end. Group the input by topic family; never merge a mixed batch in one pass. Prefer appending and deleting over rewriting existing lines. Any reorganizing pass carries an explicit rule to keep every fact; without it, a reorganizer condenses.
   *Exit:* the trigger, the batch and the keep-every-fact rule are written in the proposal. *Evidence:* the proposal header.

7. **Check the edit against a before-and-after test.** cue-anchored-memory step 10 asks for a check that exercises a rule, run before and after on the same input. For a consolidation, compare three versions on the same probe questions or replayed session: the consolidated lines, the raw sources, and no memory. Keep the consolidation only if it is not worse than the raw sources. If no check exists, the edit stays a proposal.
   *Exit:* each proposed edit has a check result or is marked untested. *Evidence:* the before and after results.

8. **Route the special cases.** A fact that was wrong and has to be taken back goes through [memory-retraction-sweep](../../../project-claude/skills/memory-retraction-sweep/SKILL.md), because summaries and plans derived from it keep acting on it after the line is gone. A new lesson goes through [lesson-admission-gate](../../../project-claude/skills/lesson-admission-gate/SKILL.md). A write that becomes a vector-store record goes through [memory-hubness-gate](../../../project-claude/skills/memory-hubness-gate/SKILL.md). Sections of `CLAUDE.md` between `AUTO` markers are rendered by [tools/render-claude-md.mjs](../../../tools/render-claude-md.mjs) from manifests, so the fix goes in the manifest; `npm run render:claude-md:check` reports drift without writing.
   *Exit:* each special case is routed. *Evidence:* the routing list.

9. **Hand over the proposal.** One table: line, verdict, evidence, check result, routed skill. The operator applies it. After the operator applies it, rerun step 4's reference search.
   *Exit:* proposal delivered. *Evidence:* the table.

### Traps

- **Consolidating at every session end.** Each pass is a chance to rewrite something true into something wrong. Consolidate on a gate (step 6), not on a schedule.
- **Tidying a line in place.** A rewritten line loses the earlier wording that a later reader needs in order to see what changed. Supersede with a date, or append and remove.
- **Reorganizing without a keep-every-fact rule.** The default reorganizer condenses, and the lost detail does not announce itself.
- **Counting files as a quality measure.** The same setup can produce a handful of files or dozens. Judge a layout by whether the needed fact is found cheaply, not by its file count.
- **Removing a line because no session used it.** No evidence is not negative evidence (cue-anchored-memory step 9). Remove a line for a recorded reason whose end condition is met.
- **Removing a line but not what was built on it.** A summary, a plan or another topic file can still carry the fact. That is a retraction, and it goes through memory-retraction-sweep.

### Why

Useful Memories Become Faulty When Continuously Updated by LLMs (arXiv 2605.12978) is the reason for steps 2, 6 and 7. Even when it consolidated from ground-truth solutions, GPT-5.4 dropped to 54% on a 19-problem ARC-AGI slice that it had solved at 100% without memory (the abstract words this as failing "on 54%")." It traces the loss to the consolidation step: in its attribution study, raw trajectories scored 76.6, default in-place rewriting 43.2, and add-and-delete with no in-place edit 64.0. In a WebShop ablation, removing one workflow from a memory of 8 workflows raised wins from 7/50 to 14/50, so one bad consolidated entry can do measurable harm. In its controlled ARC-AGI Stream environment, agents given Retain, Delete and Consolidate actions "preserve raw episodes by default and double the accuracy of their forced-consolidation counterparts."" Its evidence comes from ARC-AGI, ALFWorld, WebShop and ScienceWorld, not from markdown memory files. It gives no working consolidator and no rule for when to consolidate. Several of its case studies are single runs. Filesystem-Based Memory for LLM Agents: Organization, Evolution, and Sustainability (arXiv 2607.26637) studies the medium this repository uses, a directory of markdown files. It finds that "organized stores roughly halve retrieval cost where material is large," but no agent turned organization into better answers. That is why step 5 treats reorganization as a cost measure. A reorganizer without a keep-every-fact rule nearly halved correctness on REALTALK (77.6 against 41.2), which is step 6's rule. Its LoCoMo store showed scope leakage, with 15.7 percent of its sections lexically nearer a sibling file, and that store ended thirty-five percent larger than its input stream, so a well-kept store is not necessarily small. A strong curator distilled skills into 16 files and reached 89.3% success, while a weak one sprawled to 114 files. Its limits are real: each store is a single build, the same configuration moved one store from 2 files to 29 between runs, several comparisons rest on one conversation, and the horizon is short. It gives no rule for an index-plus-topic-file layout or for an index size limit.

## Procedure: memory subsystem health check

### When to run it

- weekly, and at the start of a session that will change `src/memory/` or a memory skill;
- after the operator changes any memory flag or the vector-tier setup;
- after a dependency or embedding-model upgrade;
- after an incident in which memory was missing, stale or slow.

The checks are read-only. Each gives GREEN or RED with a fix hint. A RED goes to the operator; the agent does not repair stores, flags or hooks.

### Steps

1. **Read the flag state from where it is read.** The reader in [src/settings/read-settings.ts](../../../src/settings/read-settings.ts) takes the `gsd-skill-creator` scope from the first file that parses and has one: `.claude/gsd-skill-creator.json`, and only if that file is missing, malformed or has no scope, `.claude/settings.json`. It returns false on a missing key or any read or parse error. A key that is present only in the second file is ignored whenever the first file has a scope. The source of truth is [project-claude/settings.json](../../../project-claude/settings.json). Report the value of each of the four memory flags in each file. A flag set in the source but missing from both deployed files reads as false, and so does a typo.
   *Exit:* each flag has one effective value and its source file. *Evidence:* the four values with sources. RED if the operator believes a flag is on and the reader sees false.

2. **Run the memory test lane and count the skips.** Run `npx vitest run src/memory`. Record pass, fail and skip counts against the last check. A drop in run tests with no drop in failures is a skip, not a fix. [memory-eval-suite.test.ts](../../../src/memory/__tests__/memory-eval-suite.test.ts) skips without `.grove/arena.json`. Report that as "not run", not GREEN.
   *Exit:* counts recorded and compared. *Evidence:* the vitest summary. GREEN with a note when an optional suite is skipped for a known reason.

3. **Count the stores without changing them.** Through `MemoryService` in [service.ts](../../../src/memory/service.ts), call only read methods: `getStats()` for per-tier counts and active against deprecated, `list()` for a full enumeration, and `getRelations()` or `derivedImpact()` for the relation sidecar kept by [relation-store.ts](../../../src/memory/relation-store.ts). An agent without a script can use the read-only routes of the MCP gateway in [src/mcp/gateway/tools/memory-tools.ts](../../../src/mcp/gateway/tools/memory-tools.ts): `memory.stats`, `memory.wakeup` and `memory.get_relations`. The same file also exposes `memory.store`, `memory.relate` and `memory.deprecate`, which change state and are not part of this check. Do not call `runMaintenance()` (demotion removes records), `deprecate()`, `remember()` or `relate()` (a `supersedes` relation deprecates its object). Compare counts with the last check.
   *Exit:* counts recorded; the relation sidecar parses. *Evidence:* the counts and their change. RED on a parse failure or an unexplained drop.

4. **Probe the vector tier and record what it returns.** `preload()` on `MemoryService` returns `available`, `count`, `warmed` and `elapsedMs` (the `ChromaPreloadResult` type in [chroma-store.ts](../../../src/memory/chroma-store.ts)), and it is safe to call when Chroma is not configured. The default endpoint is `DEFAULT_CHROMA_URL` in [read-write-reflect.ts](../../../src/memory/read-write-reflect.ts). Record all four fields and compare them with the last check: a falling `count` or a rising `elapsedMs` is a finding even when `available` is true. Note what the result cannot tell you. `available: false` means either "not configured" or "configured but the collection did not open", and nothing checks that stored vectors have the width the index expects. Report "not configured" as GREEN with a note only when the setup says so. A probe that separates unreachable, slow first load, wrong vector width and OK is a proposal for the operator, since each of those needs a different fix.
   *Exit:* the four fields recorded and compared. *Evidence:* the result object and its change since the last check.

5. **Check the session-start render.** `getWakeUpContext()` returns the context string and a token estimate. Record the estimate. Compare the text with the last check: a render identical across many sessions while memory changed points to a frozen tier, and a sudden jump in tokens points to index growth (route it to the curation procedure).
   *Exit:* estimate recorded and compared. *Evidence:* the estimate and a diff summary.

6. **Check the always-loaded files.** Record line counts for the index and instruction files, search for references to files that no longer exist, and list duplicated subjects. These are the inputs of curation steps 1 and 4. Run `npm run render:claude-md:check` to see whether the rendered `CLAUDE.md` sections have drifted from their manifests.
   *Exit:* counts, dangling references and drift recorded. *Evidence:* the lists.

7. **If the operator has enabled a lifecycle feature, read its last output.** With `memory_dream_pass` on, read `lastDreamPass`: `fired`, `committed`, `probeReport.lostIds` and whether `undo` is present. A non-empty `lostIds` list on a committed pass is RED. With `memory_derived_invalidation` on, read `lastDerivedImpact` on `MemoryService`: derived memories listed in `invalidated` are still being served until someone re-derives them. These outputs are advisory; nothing in them is applied automatically.
   *Exit:* each enabled feature's last output read. *Evidence:* the fields.

8. **Check determinism where a stage claims it.** The lifecycle and dream-pass modules state that they are pure and deterministic, and their tests check it ("purity and determinism" in [dream-pass.test.ts](../../../src/memory/__tests__/dream-pass.test.ts); [lifecycle-policy.ts](../../../src/memory/lifecycle-policy.ts) states that every function is pure). Confirm those tests ran in step 2. For a pipeline that writes memory-like summaries without such a test, such as `tools/session-retro/generate.mjs` if no test covers it, propose to the operator a CI test for byte equality across two runs on the same input, with generated timestamps excluded.
   *Exit:* determinism tests confirmed run, gaps listed as proposals. *Evidence:* test names.

9. **Print one verdict line and hand over.** For example, "7/9 GREEN; RED: flags (source on, deployed missing), vector (width mismatch)". Every RED names the check, the evidence and a fix hint. An optional part that is not wired is GREEN with a note, not RED. A session-start gate or a per-hook heartbeat that would run this automatically is a proposal for the operator, authored in the tracked hook source; the agent does not install it.
   *Exit:* verdict delivered. *Evidence:* the verdict line and the per-check table.

### Traps

- **Treating every gap as RED.** An unconfigured vector tier or a suite that skips for a known reason is GREEN with a note. A RED that nobody can act on teaches people to ignore REDs; fix the check or downgrade it.
- **Treating every gap as GREEN.** The opposite failure: a skipped suite or an unreachable tier reported as healthy because no test failed.
- **One RED for many causes.** "Vector tier down" hides whether the service is unreachable, slow to load or wrong in width. Each needs a different fix, and today's probe cannot tell them apart (step 4).
- **Trusting offline tests for live behaviour.** Fixture tests do not see latency, cold loads or a changed embedding model. Steps 4 and 5 look at the live path.
- **Repairing during the check.** `runMaintenance()` sounds like upkeep but removes records on demotion. A health check that changes state cannot be compared with the next one.
- **A silent check.** Record the date and verdict of each run where the operator keeps them. A check that stopped running is itself a RED at the next review.

### Why

Memory as Infrastructure: Reliability Engineering for Persistent Agent Memory in Months-Long LLM-Assisted Development (arXiv 2609.05510) is a Claude Code operational record. It argues that the memory subsystem needs its own reliability engineering: a session-start gate of eleven checks with discriminated failure modes, heartbeats written before work, and alert rules under which every RED is actionable, a cold load is not a dead service, and an unwired option is not broken. Its record lists "78,933 hook invocations; 85 recorded failures, none silent: 84 in the subsystem's first three weeks, one since, none in the final 20 days". Two findings drive steps 2 and 4 here, and the second is why step 4 says what the current probe cannot see. The kit's 580 offline tests did not catch either latency root cause, which the live instrument caught. And one incident came from a fallback model that emitted 768-dimensional vectors against a 1024-dimensional index, which the paper fixed with a dimension guard that refuses vectors of the wrong width. A probe that also reports vector width is this chapter's extension of the paper's discriminated probe. Its anti-recurrence queue shows why capture needs triage: of 154 captured decisions and 186 dead-ends, 59 and 47 survived. The evidence is thin by its authors' own account: "N=1, no control arm, self-reported", labels judged by the author, no measured overhead, and a single-operator local setup that does not address memory poisoning. It gives no numeric thresholds, so every threshold in this procedure is a local choice. Activity Frames: Deterministic Screen-Activity Compilation for Agent Memory and Replay (arXiv 2608.05784) supports step 8. Its deterministic compiler, with no model in the loop, produced output that was byte-identical across runs. An agent reading the compiled block answered "at 98.4% accuracy (Wilson 95% CI 91.7-99.7%) against an independent oracle, versus 66-80% for an LLM summary of the same capture." Its corpus is one user's 128,756 frames, its constants are tied to screen capture, and its determinism claim covers the compile path, not perception. What carries over is the test design: byte equality across runs, rebuild equal to incremental, and a mandatory section that lists what was not covered.

## Papers routed to the context-handoff skill

REM: What to Store, When to Recall, What to Forget in Experience Memory for Coding Agents (arXiv 2610.27377) and Memex(RL): Scaling Long-Horizon LLM Agents via Indexed Experience Memory (arXiv 2603.04257) were picked as procedures, but their procedure went into the [context-handoff](../../../project-claude/skills/context-handoff/SKILL.md) skill: a short phase-structured summary read first, a raw record opened once at the first concrete failure, and an index line with a resolvable pointer for every item. The skill holds the steps and the evidence; read it there.

## Where the evidence is thin

- **Benchmarks, not this repository.** Every result above comes from benchmarks (ARC-AGI, ALFWorld, WebShop, LoCoMo, PersonaMem, REALTALK, LongMemEval-S, Memora, VitaBench, the MemProbe suite) or from a single operator's record. None measured a `MEMORY.md` index or the stores in `src/memory/`.
- **Simulated or synthetic settings.** Memora uses simulated conversations with explicit updates. VitaBench uses abstract, hand-set operators and costs. The MemProbe suite is LLM-assisted English text.
- **Single runs and N=1.** The filesystem-memory study builds each store once, the reliability record is one project, and the activity-frames corpus is one user.
- **LLM judges.** Memora and the eviction audit both grade with LLMs; the eviction audit's judges come from one provider.
- **No transferable thresholds.** No paper gives a pass threshold for plasticity, stability, headroom, index size or freshness that applies here. Set them locally and write down why.
