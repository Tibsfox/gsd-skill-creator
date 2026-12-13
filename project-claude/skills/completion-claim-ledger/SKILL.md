---
name: completion-claim-ledger
description: >
  Use when you are about to say that work is done, verified, fixed or passing,
  and when you pick up work that someone else (a prior session, a subagent, a
  handoff, a branch) reported as complete. List the obligations from the
  request, give each the check that was run, the state it ran on and the type
  of claim it supports (exact, on a named suite, a bound, descriptive), class
  it established, addressed or unaddressed, and state the residual beside the
  word done. On inherited work, derive the obligations from the original
  request before reading what the predecessor did, and treat its report as
  descriptive until re-checked. Distinct from tool-result-status-declaration
  (whether one retrieval worked), relay-sufficiency-gate (sizing a brief and a
  report) and session-awareness (where the project stands). Backed by arxiv
  2610.04710, 2610.25899, 2611.16289, 2611.37742, 2611.27622, 2608.04278 and
  2608.21436. Triggers on reporting completion and on continuing inherited
  work.
description-frequency: on-demand
user-invocable: true
version: 1.3.0
format: 2025-10-02
triggers:
  - "is it done, can we call this verified"
  - "the previous session finished most of this, pick it up from there"
  - "write the completion summary for this task"
updated: 2026-12-12
status: ACTIVE
source: arxiv 2610.04710, 2610.25899, 2611.16289, 2611.37742, 2611.27622, 2608.04278, 2608.21436
---

# Completion Claim Ledger

A short table written at two moments: before you say "done", and before you
build on someone else's "done". What is left over is said out loud.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

In an assurance-ledger account (arxiv 2610.04710) each assessment method decides
one fragment of the requirements and returns a typed claim (step 2); a ledger
merges the evidence and classes every obligation (step 3). On 456 released
tau2-bench telecom trajectories the benchmark oracle flags 231 runs; adding a
rule checker, a support stand-in and a prefix-monitor baseline raises the union
to 391, 401 and 407, each adding flags the others miss. The 49 unflagged runs
and the unmet or unaddressed obligations form the residual.

The second moment is inheriting. SWE-Residual (arxiv 2610.25899) starts five
frontier agents from 198 states, drawn from 111 tasks, that a predecessor
submitted as complete although hidden tests still fail. Success drops by
20.6-53.5 points on DeepSWE and 20.6-34.9 on Terminal-Bench relative to a clean
start. Failed continuations show *acceptance bias*: agents treat the inherited
work as the definition of what remains instead of checking it against the
request. On DeepSWE, in 58.9-88.2% of failed runs they submit with exactly the
same tests failing, although they pass most of these tests from a clean start.

A third source of residual is the agent's own choice: it considers an
implementation that meets a requirement, then commits to one that does not, for
a reason it finds acceptable (*specification satisficing*, arxiv 2611.16289).
SatisFix guides a coding agent to report these choices and their reasons, then
check each against the task description; with five LLM backbones and two agent
frameworks it improves the base agent's pass@1 by an average of 5.09% on DeepSWE
and 7.06% on the hard subset of SWE-bench Pro.

A check covers only its artifact: Lean 4 verifies that a proof inhabits its
formal statement, not that the statement matches the claim intended, nor that an
auxiliary proof advances the target (arxiv 2611.37742). In a 10-mission campaign
ProofVMM found 5 missions marked `Proved` with zero open leaves, of which only 3
establish full-scope claims and 2 verify fixed-constant special cases; a model
session on an open target produced 21 kernel-checked auxiliary theorems that
left the target leaf untouched.

## Data classes touched

This skill writes only the ledger, in the reply or in a handoff.
Boundary rule: a ledger line names the check and its outcome (a command, an
exit code, a count) and does not copy credentials or `never-surface` content
(what the operator marked never to appear in output, such as PRIVATE records)
out of an output to prove the point.

## How

1. **List the obligations from the request.** Read the request, its acceptance
   criteria and the standing rules that apply to it (a gate that must pass, a
   path that must not be staged), and write one line per obligation. Take them
   from what was asked, not from what was built: an obligation the work never
   touched belongs on the list. On inherited work, write it before reading the
   predecessor's report, diff or notes (step 5).
2. **Give each obligation its check and its claim type.** Name the check that
   was actually run in this session and the type of claim it supports.

   | Claim type | The check supports | Example |
   |---|---|---|
   | exact | the obligation holds on every case, by a check that covers them all | a type-check over the whole program; an exhaustive enumeration; a gate that every route to the action passes through |
   | on a named suite | it holds on the cases that were run | `npx vitest run .college`, 188 files, exit 0 (a gsd-skill-creator suite) |
   | bound | a stated risk bound on the cases that were not run | a random 60 of 600 records checked by a script, none defective, so the defect rate is at most about 5% at 95% confidence |
   | descriptive | someone looked, or says so; no check was run | "the diff looks right"; a report that names no check |

   A sample checked with no bound computed is a claim on a named suite, the
   cases checked. A check whose subject is a different object from the one the
   obligation names (a statement of a special case in place of the general one,
   a helper lemma, a stub, another component) supports the claim only for that
   object: write its line as that narrower claim, not as the obligation. Fewer
   cases of the requested object, run against it, stay a claim on a named
   suite. A check you did not run, or ran before the last change to what it
   covers, supports at most a descriptive claim.

   2a. **Anchor each check:** record the commit, the files or symbols it checks
   for the obligation (past any alias or re-export) and where it ran. A pass in
   the working tree you edited can rest on an untracked file, a build output or
   a cache the commit lacks: for committed work, re-run it on the committed
   state in a clean environment (a clone or `git worktree add` elsewhere, never
   a stash, clean or reset of the tree in use) or claim only the working tree.
   A CI run on that exact commit counts as run in this session, for an
   inherited claim too (step 5), once you open it yourself and read its result
   and commit id; its URL is the anchor. When the state moves (a rebase, a
   merge, an upstream bump), a claim from a check run in this session (one
   merely inherited stays descriptive, step 5) whose anchor, and what it calls,
   the move did not touch keeps its type; a touched or unclear one is re-run or
   falls to descriptive; one whose anchor cannot be read now is *unprovable*:
   its obligation is unaddressed, never filled in from memory or a note.

   2b. **Frame a comparative figure** (a speed-up, a reduction, a rate): name
   its workload, denominator and baseline (for a change, the state before it;
   among options, the best you know of), measured under matched conditions;
   if the headline moves with the denominator, give both. With no matched
   baseline it supports at most a descriptive claim.
3. **Class each obligation.** *Established*: a check strong enough for what
   the obligation says was run and passed. *Addressed but not established*: a
   check was run and it is weaker than the obligation (a suite for a claim
   about every case, a sample). *Unaddressed*: no check of the obligation
   itself, as the request states it, was run and is current, whether or not
   work was done. A check of a different object (step 2), or one that supports
   only a descriptive claim (a reading, say), leaves it unaddressed, whether
   or not the narrowing was chosen (step 7). A check whose latest run failed
   leaves the obligation addressed but not established, whatever other checks
   passed: mark it failed, with the check and its outcome. "Failed" is a marker
   within that class, not a fourth class.
4. **Say the residual with the claim.** Do steps 5 to 7 first where they
   apply. The completion message carries, in the same place as "done": what
   is established and by which check; what failed, by which check and with
   what outcome; what is addressed and how far its check goes; what is
   unaddressed, with each deviation (step 7) marked. Use the claim's own type
   in the sentence (for a suite, name it: in gsd-skill-creator, "passes
   `npx vitest run .college`", not "verified"). If the residual is empty, say
   which checks make it empty.
5. **On inherited work, rebuild the list before reading the work.** When the
   starting state contains earlier work on the task that was reported as
   complete (a previous session, a compaction summary, a subagent, a handoff, a
   branch, a memory line), do step 1 from the original request first. Only then
   read what the predecessor did, and place its claims in the table: each is
   descriptive until you re-run its check in this session, whether or not it
   cites evidence, and a report with no evidence you can re-run stays
   descriptive. Re-run the acceptance check on the state as you found it before
   adding to it. What the predecessor left undone is not thereby out of scope.
6. **Merge evidence, do not average it.** When several checks or reviewers
   cover the same obligation, record each with its type; the obligation takes
   the strongest claim among the checks that passed and actually cover it (a
   failed one caps it at addressed, step 3). Something no check flagged is
   unflagged, not established. Checkers that share a model, a brief and the
   same evidence count once (`redundancy-independence-check`).
7. **List the choices you traded away.** Beside the obligations, write each
   place where you knowingly built something other than what a requirement
   asks: a simpler approach, a narrower case, a stub, a skipped input, a
   default in place of an option. Give each the reason you had at the time.
   Then check each against the words of the request, not against the reason,
   which made the choice feel acceptable; a re-read of your own work leans the
   same way. If the request clearly permits the choice, note it. If it does
   not, or does not say, the obligation is unaddressed (step 3), whatever
   passes on what was built instead. Do it when the remaining budget allows
   and it needs no change outside what the request covers; otherwise report it
   in the residual of step 4 as a deviation with its reason, for the operator
   to accept or refuse, and start no new work on it without the operator's
   agreement. A deviation is never folded into "done".

### Robustness rule

Type a claim by the check that was run, not by the confidence of the sentence
or the standing of whoever reports it. "Verified" with no check named is
descriptive.

## Confidence / failure model

Listing obligations, and judging whether a check is strong enough for one, are
**LLM judgments**; an obligation left off the list is invisible to every later
step. Each figure here holds for its paper's setting, and none measures this
skill. The four claim types and the three classes are the paper's (arxiv
2610.04710); its two-tier logic and information fragments are not reproduced.
SWE-Residual measures acceptance bias and its abstract reports no remedy: steps
5, 4 (wording) and 6 (merging) are this skill's design. Step 7 adapts SatisFix's
two steps to a self-check at reporting time, which the abstract does not report
testing; a choice you no longer remember making is not on the list. The
narrower-object rule of steps 2 and 3 generalizes ProofVMM's separation of
verification status from audited faithfulness (arxiv 2611.37742) from Lean
proofs to any check; its tiers and gates are not reproduced. Step 2a carries to
an agent's own checks a benchmark-grader result (arxiv 2611.27622): grading
committed patches in a fresh container cut confirmed runtime bypasses from 14.7%
(shared containers) to 2.7%. Anchoring a claim to the content that established
it, past aliases, and the unprovable outcome follow EA-Graph (arxiv 2608.04278):
on generated repositories it outscored prose notes and no persistent memory with
Haiku on provability judgments of prior claims in all seven worlds (each exact
paired Wilcoxon p = 0.0156); control ceilings left the Sonnet contrasts
non-significant. The commit and environment fields, the re-run-or-descriptive
rule and the hand-kept ledger are this skill's. Step 2b applies three of the
five parts (task, denominator and comparator, not boundary or convention) that
arxiv 2608.21436 finds quantum performance claims to be properties of, and its
best-alternative, matched-conditions test; the before-state baseline and "give
both" are this skill's. Fail-closed defaults: (a) an obligation with no named
check is unaddressed; (b) an inherited "complete" is descriptive until its check
is re-run in this session (step 5); (c) when the original request cannot be
recovered, say so and ask, instead of taking the inherited work as the request;
(d) "done" with a residual is written as done except for the named residual; (e)
a requirement you chose not to meet is reported as a deviation with its reason
(step 7).

## When to skip

- The outcome is a deterministic gate whose exit code is the whole answer:
  report the command and the code.
- A one-step change whose result is visible in the reply and on which nothing
  will be built.
- Conversation and explanation, where nothing is being claimed as completed.

## Integration

- **tool-result-status-declaration** — one retrieval's status, the layer
  below this one; a `PARTIAL` retrieval cannot support an exact claim.
- **relay-sufficiency-gate** — its step 4 sets a report's return shape; ask a
  subagent for the ledger (obligation, check, anchor, claim type) and read its
  report with step 5 here.
- **test-oracle-independence** — a suite written with the code in view
  supports a weaker claim than its pass count suggests; say so in the claim.
- **context-handoff** — a handoff carries the ledger, anchors and residual
  included, so the next session inherits obligations, not just a status.
- **memory-authority-label** — a remembered "shipped" is an observation at a
  time; re-check before building on it.
- **session-awareness** (gsd-skill-creator) — read `STATE.md` and
  `ROADMAP.md` to locate the request, then rebuild the obligations from it
  before reading any completion notes, the state file's included.
