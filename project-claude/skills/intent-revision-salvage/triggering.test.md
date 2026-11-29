## Naive Prompt
(After four of six report sections have been drafted.) Actually, make this for the board instead of the engineering team, and keep it to two pages.

## Expected Baseline Failure
Agent either discards all four drafted sections and starts again, or keeps going and appends
the last two sections in the same engineering register, or re-reads each section separately
and decides case by case that each "mostly still works", ending with a report whose data
section is reused as written and whose framing sections contradict the new audience.

## Expected Skill Activation
intent-revision-salvage activates on the mid-task change. It writes the commitments as they
stood (audience, length, section list, the data each section uses), sees that one ruling
cannot cover every section that depends on the audience, and splits that commitment in two
(the register each section is written in; which sections the audience needs). It classifies
the revision once (register replaced, with the ruling that affected sections are patched by
rewriting for the board; choice of sections replaced, with the ruling that the
implementation-detail section is discarded; length narrowed, with the ruling that affected
sections are patched by cutting; the data unchanged), propagates by dependency (data tables
keep, findings patch for register and length, the implementation-detail section discards),
shows the discarded list and waits for the operator's go before removing anything, carries on
with the kept and patched sections meanwhile, and reports kept, patched and discarded.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "Safer to start over" | The reported policy is 43% cheaper than restart, at 100% correctness (arxiv 2609.37453); restarting throws valid work away |
| "I will check each section and see if it still fits" | No policy observing only a node's local view can be both safe and cost optimal; classify once and propagate |
| "That section took the longest, keep it" | Decide by dependency on the changed commitment, not by cost |
| "The change is small, just carry on" | Continuing unchanged answers the old question |
| "They mentioned it, so they probably want it" | Mentioned is not in effect: models were vulnerable to both rejected proposals and superseded requirements, and the degradation can deepen or persist as the interaction continues (arxiv 2610.06496) |

## SHOULD trigger
- "Switch the migration to the other database after all." — list what was built against the first one and propagate.
- "Same analysis, but exclude the 2025 data." — an input changed; items that read that input are patched or discarded, the rest kept.
- A subagent is still running under a requirement the user has just withdrawn — stop it or re-brief it.
- "Maybe switch it to the other database. No, forget that, keep it as it is." — not a revision; record the proposal as rejected and continue on the commitments in effect.

## SHOULD NOT trigger
- "Add a section on risks as well." — a pure addition; append it.
- "Build me a dashboard." (nothing started, several readings) — an underspecified request; goal-ambiguity-gate.
- "Write a handoff so I can continue tomorrow." — carrying state across sessions; context-handoff.
