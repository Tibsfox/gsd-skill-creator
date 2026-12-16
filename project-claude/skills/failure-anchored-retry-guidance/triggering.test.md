## Naive Prompt
The executor subagent came back saying its fix failed and two tests still fail. Send it again and tell it to try harder.

## Expected Baseline Failure
Agent re-dispatches the same brief with "the previous attempt failed, please try again more carefully". The new attempt
has no diagnosis, repeats the same edit to the same file, spends its budget, and returns with the same two tests failing,
or makes them pass by loosening their assertions. Nobody reads the failed run's evidence, and the third dispatch looks
like the first.

## Expected Skill Activation
failure-anchored-retry-guidance activates on the re-dispatch of a failed attempt. It checks that no guard refused anything
and that no change of route is planned. It gathers the evidence from its source (the two failing assertions from
`npx vitest run` on the named test files, the subagent's diff, its report checked against the disk), anchors the first
wrong step, and forms a diagnosis that two signals support (the assertions expect a value that the diff changed in a helper
the task did not name). It writes a bounded guidance block (the cause with evidence paths, one action, what not to repeat,
and a check taken from the task's acceptance criteria), gates it on grounded, actionable, agent-side and checkable, adds it
to the original brief without changing tools or budget, and verifies the retry by running the check itself. If the gate
fails, it escalates with the evidence list instead of retrying.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "Just send it again, it will probably work this time" | An unchanged brief carries nothing the failed attempt lacked; only a cause the evidence shows has passed justifies an unchanged retry (this skill's rule) |
| "I know what went wrong, I will just tell it the cause" | The paper reports a diagnosis-recovery gap: accurate diagnosis is necessary but insufficient unless translated into bounded guidance that a subsequent attempt can execute and verify (arxiv 2605.08717) |
| "The subagent's report already explains the failure" | A report is a claim; read the failure signal from its source and check the report against the disk (step 2) |
| "One error line is enough to diagnose it" | PROBE's Diagnosis Layer fuses cross-signal evidence (arxiv 2605.08717); this skill counts a cause as grounded only when two signals of different kinds agree, or one signal and a read-only check run for it |
| "The fix needs the hook relaxed, so tell the next attempt to do that" | PROBE's gate passes guidance only within the scope of agent-side behavior (arxiv 2605.08717); a hook, setting or permission change goes to the operator (this skill's rule) |
| "Give it the whole previous transcript, more context helps" | PROBE turns failed-run evidence into bounded guidance (arxiv 2605.08717); the abstract does not compare this with handing over the whole transcript. Hand over the anchored cause, one action and a check, with paths to the rest (this skill's rule) |
| "Escalating means I failed" | PROBE's recovery rate on 257 initially unresolved cases was 21.79% (arxiv 2605.08717); escalation with evidence is an ordinary outcome (this skill's reading) |

## SHOULD trigger
- "The gsd-executor subagent failed its plan step; re-dispatch it." — gather its evidence, diagnose, and gate the guidance before the re-dispatch.
- "CI is still red after my fix, let me try another fix." — read the failed step's log (`gh run view <run-id> --log-failed`), anchor the first wrong step, diagnose from two signals, and take the check from the task's acceptance criteria; evidence is gathered side-effect-free, so a failed publish or deploy step is not re-run to see it, and the guidance asks for no push the original brief did not grant.
- "Two of the workflow agents returned errors; rerun them with better instructions." — per failed agent: evidence, diagnosis, gate; escalate the ones whose guidance fails the gate.
- "My third attempt at this type error failed the same way." — the no-repeat rule and the retry budget; escalate with the evidence list.
- "The read-only research subagent ended with no report; send it again." — the missing report is an evidence gap: read its transcript and any scratch output before any retry (a subagent that was writing or committing has an unknown outcome, which recovery-obligation-carryover settles first).
- "The test fix keeps failing; tell the next agent the root cause is the date parsing." — a diagnosis is not guidance; turn it into one action and a check, then gate it.
- "The mission step failed because it read the wrong dataset path; retry it." — check the stated cause against the run's evidence (the path its log shows against the path the task names); if they differ, the cause is grounded, actionable and in scope: hand over the corrected path and the check that shows it was read.
- "The retried subagent came back with the same diff as the first attempt; paste its failed code and the error back in and send it again." — compare the retry's diff with the first attempt's; a near-identical one is an anchored retry: the next attempt, if the budget allows, is a new subagent with the original brief and a newly gated block that may quote the error but cites the failed code by path, never a follow-up message to the agent holding it; if that fresh attempt repeats the change again, step 1 finds the budget spent and step 8 escalates.

## SHOULD NOT trigger
- "The commit hook blocked my commit; try it another way." — a guard refused; guard-refusal-protocol.
- "npm install failed, rerun it with --force." — a change of route through a flag; recovery-obligation-carryover.
- "The push hung and we do not know whether it landed; push again." — a state-changing step with an unknown outcome; recovery-obligation-carryover.
- "Write the brief for a new subagent to build the parser." — a first dispatch with no failed attempt; relay-sufficiency-gate.
- "Save a rule from today's failed fix so it does not happen again." — a lesson drawn from an outcome; lesson-admission-gate.
- "The subagent says it is done; can we call it verified?" — a completion claim; completion-claim-ledger.
