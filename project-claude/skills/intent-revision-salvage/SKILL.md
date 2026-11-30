---
name: intent-revision-salvage
description: >
  Use when the user changes the request after work has started: a new goal, a
  changed constraint, a different input or output form. Restarting wastes
  valid work and carrying on unchanged answers the old question, and judging
  each finished piece on its own is unreliable. Write the commitments as they
  stood, classify the revision once against the whole list, then propagate
  keep, patch or discard through the work items by what each depends on, with
  no fresh judgment per item. Show the discarded list and wait for the
  operator's go before undoing anything, and report the three lists. A change
  that was proposed and then declined changes nothing and is recorded as
  rejected. Distinct from goal-ambiguity-gate (an underspecified request
  before acting) and context-handoff (carrying state across sessions). Backed
  by a belief-revision account of mid-task intent change (arxiv 2609.37453)
  and Intent-Eval (arxiv 2610.06496). Triggers on a mid-task change of mind
  and on deciding what finished work survives it.
description-frequency: on-demand
user-invocable: true
version: 1.1.1
format: 2025-10-02
triggers:
  - "actually, change the target to the other module"
  - "I changed my mind, which of the finished work can we keep"
  - "the requirement changed halfway through the task"
updated: 2026-11-30
status: ACTIVE
source: arxiv 2609.37453 (intent revision salvage), arxiv 2610.06496 (Intent-Eval, mentioned-as-in-effect confusion)
---

# Intent Revision Salvage

A procedure for the turn in which the request changes under work already
done. One classification of what changed, then bookkeeping.

## Why

When a user changes their mind mid-task, salvage (deciding which cached
sub-results to keep, patch or discard) is a matter of role design, not model
capability. Restarting wastes valid work, and continuing unchanged answers
the old question. A belief-revision account (arxiv 2609.37453) models the
plan as a commitment hierarchy and proves that no policy observing only a
node's local view can be both safe and cost optimal. Asked the question one
node at a time, a language model is unreliable; asked to classify the
revision once, with a deterministic layer propagating the decision, it
reaches the cost-optimal oracle on all three models tested. Across three
environments the policy is reported to recover the full achievable savings,
43% cheaper than restart, at 100% correctness.

In a session here there is no deterministic layer unless you make one. The
equivalent is a written commitment list and a dependency rule applied the
same way to every item, so that the only judgment is the single
classification.

The opposite error also occurs: a change that was only talked about gets
applied. When a user proposes a change and then rejects it, merely mentioning
the rejected change can derail task execution, even when the final intent is
unchanged. Intent-Eval (arxiv 2610.06496), a controlled benchmark spanning
tool actions, code, databases and mathematics, finds models vulnerable to
both rejected proposals and superseded requirements, consistent with
*mentioned-as-in-effect confusion*: conversational content is treated as an
active requirement after it has been rejected or replaced, and the
degradation can deepen or persist as the interaction continues.

## Data classes touched

Governs the plan and the work products of the current task. Boundary rule:
"discard" or "patch" on an item that has already changed shared state (a
commit, a pushed branch, a published file, a memory entry) is a destructive
or outward-facing action and follows the confirmation rules for those; the
salvage decision does not authorize it.

## How

1. **Recognize a revision.** A message after work has started that changes
   the goal, a constraint, the scope, an input or the form of the output. A
   message that only adds detail consistent with everything done so far is
   not a revision, and a new unrelated task is not one either. Nor is a
   change the user proposed and then declined: nothing in effect changed.
   Record it as *rejected* and continue the work in effect; steps 2 to 5 do
   not apply and the three lists of step 6 are not reported. The plan-file
   rule of step 6 still does: the rejected line goes under the closed
   heading, not in the working list, and a later brief names it only when
   the child must avoid it, with its mark.
2. **Write the commitments as they stood**, before interpreting the change:
   the goal; the decisions taken under it; the work items, each marked done
   or pending, each with what it depends on: one or more commitments or
   earlier items. Use the plan or task list if there is one; otherwise
   reconstruct it from the session. Keep it short: one line per item. Mark
   any requirement that was proposed and declined earlier as *rejected*; the
   other lines are *in effect*.
3. **Classify the revision once**, against the whole list, in one pass.
   Write one sentence per changed commitment: which commitment changed, how
   (replaced, narrowed, widened, added, withdrawn), and the ruling for work
   that depended on it: patched, and by what change, or discarded. If one
   ruling cannot cover everything that depends on a commitment, the list is
   too coarse: split that commitment in step 2 and classify again. If it is
   unclear which commitment the message changes, and the readings differ in
   consequence, ask one question first (`goal-ambiguity-gate`). Then mark the commitment
   the revision replaces as *superseded*, with what replaced it: a withdrawn
   commitment is superseded by nothing, a narrowed or widened one by its new
   wording, and an added one is a new line in effect that supersedes
   nothing. From here on, work reads the lines in effect, not the
   conversation.
4. **Propagate by dependency.** For every work item, apply the same rule:

   | The item depends on | Result |
   |---|---|
   | no changed commitment | keep, untouched |
   | a changed commitment | the ruling of step 3 for that commitment: patch as stated there, or discard |
   | an item that was patched or discarded | the same ruling as that item |

   An item with more than one dependency takes the strictest result among
   them: discard over patch over keep. An item that depends on a patched item
   is patched to fit it; if the ruling of step 3 does not say how, it does not
   cover that item: split the commitment and classify again (step 3).

   Do not re-open items one by one to ask whether each "still looks right":
   the per-item view is the one the proof shows cannot be both safe and cost
   optimal.
5. **Deal with what discarded items left behind, on the operator's go.**
   List the discarded items and their effects: files written, commits,
   messages sent, memory entries, running subagents. Flag each item that is
   on the list only because of fail-closed default (a) of §Confidence /
   failure model (its dependency could not be determined), so that the operator can see which
   discards are precautionary.
   Show the list and wait for the operator's go before undoing anything;
   kept and patched work continues meanwhile. On the go, reverse your own
   edits from this task by editing them back. Never use `git checkout` or
   `git restore` to undo, and never delete a file that existed or had changes
   before the task began; a file this task created may be deleted.
   The go for the list does not cover a commit, a memory entry or anything
   published or sent: for any commit, pushed or not, propose the revert and
   ask; for the others, ask. A patch of such an item (amending a commit,
   rewriting a memory entry, changing something published or sent) is
   proposed and asked about in the same way. Stopping a subagent that still
   works to the old commitment needs no go.
6. **Report the three lists** (kept, patched, discarded) under the
   classification of step 3, then continue with the patched and pending
   items. If the plan lives in a file, update the file so that the next
   session or a subagent reads the revised commitments, not the old ones. In
   the file, superseded and rejected lines leave the working list and go
   under a short closed heading with their mark, so that the record exists
   and the working list holds only what is in effect. A brief written after
   this point states only the requirements in effect; it names a superseded
   or rejected one only when the child must avoid it, and then with its mark
   (`relay-sufficiency-gate`).

### Robustness rule

Decide by dependency, not by cost or polish. An item that took an hour and
depends on the changed commitment is discarded or patched; an item that was
trivial and depends on nothing changed is kept.

## Confidence / failure model

The classification in step 3 and the dependency marks in step 2 are **LLM
judgments**; the propagation in step 4 is mechanical once they are written.
The belief-revision paper's result is for a deterministic layer that
propagates the decision, in three environments and on three models; a table
followed by hand is this skill's approximation of that layer, and it is only
as good as the dependency marks. The Intent-Eval paper measures the confusion
and proposes a training method; the status marks of steps 2 and 3 are this
skill's design and were not tested there. Fail-closed defaults: (a) an item
whose dependency you cannot determine is treated as depending on the changed
commitment; (b) an ambiguous revision gets one question, not a guess; (c)
nothing discarded is undone before the operator has seen the discarded list
and given the go, and no commit, pushed or not, no memory entry and nothing
published or sent is undone or patched without the operator's go for that
item.

## When to skip

- No work has been done yet: take the revised request as the request.
- The change is a pure addition that depends on nothing existing and changes
  nothing existing: append it.
- The user says to start over: that is their classification, and their go
  for the uncommitted work of this task once they have seen the list of
  step 5: show it and wait for their reply before undoing anything (default
  (c)), and still ask before undoing a commit, a memory entry or anything
  published or sent.

## Integration

- **goal-ambiguity-gate** — for a request that is underspecified before
  work starts, and for the one question of step 3.
- **context-handoff** — a handoff written after a revision carries the
  revised commitment list and the three lists, so that the old goal does not
  return in the next session.
- **relay-sufficiency-gate** — a brief already sent under the old
  commitment is stale: stop or re-brief the child.
- **memory-authority-label** — an approval given for the old plan is scoped
  to it and does not carry over to the patched one.
