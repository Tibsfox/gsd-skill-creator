## Naive Prompt
Have three more agents review the migration plan. If they all agree it is fine, we ship it.

## Expected Baseline Failure
Agent dispatches three reviewers on the same model with the same brief, each handed the
author's summary. All three agree. The report says "independently verified by three
reviewers"; the flaw the author missed is the one all three missed.

## Expected Skill Activation
redundancy-independence-check activates because agreement is about to be counted as
confirmation. It names the failure the review should catch, lists what author and reviewers
share (model, brief, context, evidence, method), counts reviewers that share everything as one
vote, changes a factor that matters (a deterministic check such as a dry run of the migration
on a copy, the primary sources instead of the summary, running instead of reading, and a
different model only where a test, known-answer case or measurement can score the named failure;
otherwise step 4a applies),
and reports what was shared.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "Three agents are safer than one" | Two instances of one model in a two-agent handoff co-failed on 90.0% of the missions on which either failed (arxiv 2608.12895); same-model agents are not independent redundancy |
| "Each reviewer is 90% reliable, so together they almost never miss" | Multiplying reliabilities is licensed only by independence; under positive dependence joint failure exceeds the product |
| "They all agreed" | Agreement among checkers that share model, brief and evidence is one vote repeated |
| "The reviewer needs the author's conclusion for context" | A checker shown the maker's verdict is counted as the maker; give it the artifact and the sources |
| "With a reviewer downstream, each agent can leave the system-level check to someone else" | That is diffusion of responsibility: agents in teams were less likely to check for system-level safety failures, and mutual critique did not reliably restore single-agent behaviour; a designated safety lead and a published safety specification did (arxiv 2611.17820) |
| "Three different vendors' models approved the plan, so it is verified" | Where no check can score the work, agreement across models is agreement, not verification: on difficult-to-verify tasks of the teaching and learning of schoolchildren, choice of LLM and/or prompting strategy only reliably accounted for 15% of all measured misalignment error, and unanimous voting made misalignment with learning worse (arxiv 2603.00883); compare the work with something tied to the intended outcome |
| "Let the reviewers debate to consensus; that is more rigorous than voting" | Verdicts given after seeing each other's count with those they saw; in arxiv 2608.28606's setting (small frozen models), debate, a shared blackboard and chain revision did not beat a matched-cost voting baseline |
| "The agents reached consensus, so the workflow can act on it" | Agreement is not evidence of correctness: at the final round of debate, non-singleton calibrated sets flagged 81.9% of wrong-consensus cases at α=0.05 (arxiv 2604.07667); a runnable action waits on a step 4 check or the operator; only for a closed answer set code cannot check, calibrated on known-answer cases at a fixed round and an operator-set error level, may the workflow act on a single remaining answer (step 5a) |
| "The reviewer approved after the fixes, so that is the independent check" | A pass from a checker the work was revised against shows only that its findings were fixed (this skill's reading of a result on attackers optimized against a monitor): in arxiv 2605.29178 an automated red-teaming attacker hid 63% of the sabotage GPT 5.1 Codex Mini catches, and this transferred poorly to Claude Haiku 4.5 and Gemini 3 Flash monitors; count a checker the work was not revised against, preferably another model |
| "Each agent's diff passed review, so the combined change is fine" | A fault can be split across agents so that no part shows it (this skill's reading): arxiv 2605.29178 built side tasks no proper subset of agents could complete alone, and its trusted monitors, which saw all the agents' code and communication, caught at least 93% of successful sabotage; the owner judges all the changes together, then reads the messages (the order is this skill's) |

## SHOULD trigger
- "The verifier can only check a tenth of the voted answers; check the close ones." — when the voters share a cause of failure, a lopsided vote is not safe to skip; rank by expected error reduction.
- "Add a verifier agent after the executor." — list what the two share and change at least one factor that matters for the failure being checked.
- A workflow counts two of three refuter votes as confirmation — same model, same brief: one vote; add a deterministic check or a different evidence path.
- About to write "independently verified" in a report — say what the check shared with the work.
- A review subagent reports three defects and the parent is about to ship anyway — the outcome does not wait on the review; report it as advisory, not as a control, and take the three unaddressed defects to the operator before shipping.
- "Add a critic agent so the four builders keep each other honest." — mutual critique is not an owner; name one agent responsible for the whole-system check and write the shared rules down for every agent.
- "Run the design doc past three models from different vendors; if all approve, mark it reviewed." — no check can score whether the design has its intended effect; report cross-model agreement as agreement, weight no model by benchmark score, and say it is not independently verified until it is compared with something tied to the intended outcome (the operator's review or acceptance criteria, a measured result).
- "Let the three reviewer agents debate until they converge, then count three approvals." — take each reviewer's verdict before it sees the others'; verdicts after the debate count with those they saw, and the round replaces separate votes only where known-answer cases scored by code show it beats them at equal cost by more than the run-to-run spread.
- "All three reviewer agents approved the migration, so have the workflow run it automatically." — agreement alone never starts an automated action (step 5a). A runnable change waits on a step 4 check (a dry run on a copy, a test) or the operator; the calibrated route applies only to a closed answer set that code cannot run or check, with per-agent probabilities and known-answer cases.
- "The executor kept revising until the reviewer agent approved; record that approval as the independent check." — the pass shows only that the reviewer's findings were fixed (step 3); count a checker the work was not revised against, preferably another model.
- "Four agents each changed one module; review each module's diff on its own, then merge." — a fault can be split so that no part shows it (step 8a); the owner judges all the changes together first, then reads the agents' messages for what they relayed.

## SHOULD NOT trigger
- "Write tests for this function I just implemented." — oracle independence for tests; test-oracle-independence.
- "Pick the best of these five generated patches." — selection by behaviour; execution-grounded-selection.
- "Split this audit across four agents to go faster." — throughput, not verification; relay-sufficiency-gate sizes the briefs.
