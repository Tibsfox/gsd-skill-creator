---
name: pre-action-refutation-check
description: >
  Use when you are about to run a state-changing action whose target or
  parameters you inferred from a high-level instruction (which files, branch,
  records or recipient), above all one that is hard to undo, touches shared
  state or acts in bulk. A wrong action often passes every check that asks
  whether it is right. Write the effect you expect as an observable state,
  name testable ways the action could be wrong (target, scope, stale state, an
  unstated constraint, a side effect), test each against what the session has
  already observed and then with read-only actions, and execute only when none
  survives (an untestable one goes to the operator, or step 4's restore copy).
  Afterwards compare the state with the expectation. Distinct from
  goal-ambiguity-gate (an underspecified request) and
  tool-result-status-declaration (whether a result is usable). Backed by
  BlackSwan (arxiv 2611.02950) and a trajectory study of agent failures (arxiv
  2611.13254). Triggers on destructive, bulk and outward-facing actions.
description-frequency: on-demand
user-invocable: true
version: 1.0.0
format: 2025-10-02
triggers:
  - "delete the old build directories"
  - "apply the rename across the whole repo"
  - "clean up the stale branches and push"
updated: 2026-12-06
status: ACTIVE
source: arxiv 2611.02950 (BlackSwan, action verification by conjecture and refutation), arxiv 2611.13254 (trajectory study of where errors enter long-horizon agent runs)
---

# Pre-Action Refutation Check

A short procedure placed between choosing a state-changing action and running
it. Instead of collecting reasons the action is right, look for evidence that
it is wrong, using only what you can observe without changing anything.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

Agents act from high-level instructions that leave critical task-specific and
environment-specific context unstated. Verifying a proposed action before
execution has mostly meant establishing that the conditions supporting it
hold, and that confirmation-oriented view has a blind spot: a wrong action
often passes every check that asks whether it is right. BlackSwan (arxiv
2611.02950) asks the other question, whether the agent can find evidence that
refutes the action. Its expect-suspect-test procedure predicts the intended
effect of each state-mutating action, formulates specific and empirically
testable hypotheses for how it could be wrong, and tests them using existing
observations or additional non-mutating actions, executing the action only if
none survives testing. On challenging AppWorld tasks it improves success rate
over the strongest baseline by 14.9 and 25.2%p with and without the backbone
model's thinking mode, and the gains transfer to WebShop, where it improves
performance by 12.7%p. The authors' reading is that agents have an underused
capacity to recognize and self-correct misaligned actions, which conjecture
and refutation before execution can elicit.

The evidence is often already in the session. A study that read 95 failed
runs of six multi-agent systems in full (arxiv 2611.13254) finds that faults
enter early (median at 0.18 of the run), mostly as wrong decisions or
fabrications over task state. In 72% of failed runs the trajectory already
contained evidence against the error before the failure; in 88% of those no
agent acted on it. Something flagged a deviation in 31% of runs, but no
response removed the deviated state, and restoring the agent's own state
would have sufficed in 35 of 95 runs.

## Data classes touched

Governs actions that change project, shared or external state; the tests it
adds are read-only. Boundary rules: (1) a test never performs the action, or a
smaller instance of it, on real state; (2) a test's output is quoted as far as
the hypothesis needs and does not copy credentials or `never-surface` content
(anything the operator has marked must never appear in output, such as memory
records labelled PRIVATE or "never surface") into the reply.

## How

1. **Expect.** Write the intended effect as a state someone could observe
   afterwards: what will be true, where, for how many items, and what will
   stay as it is. "The four generated directories under `packages/*/dist`
   are gone and `git status` shows no tracked change" is an expectation;
   "the cleanup is done" is not.
2. **Suspect.** Name specific ways the action could be wrong, each with a
   prediction that a read-only check could show to be true:

   | Suspect | The action is wrong if | Read-only test |
   |---|---|---|
   | target | the name resolves to something else: another directory, branch, environment or account, a file of the same name | print the resolved path, the current branch, the id and title of the record |
   | scope | the glob, predicate or list matches more or fewer items than you mean | list or count with the same expression before acting with it |
   | current state | the state changed since you read it, or the action was already done | read it again, `git status`, compare a hash or a timestamp |
   | unstated constraint | a convention or standing rule covers this target: a protected path, a file someone else is working on, a rule in the project's instructions | read the project's instruction file and the rules for that path |
   | side effect | the action also overwrites, triggers or notifies: a hook, a pipeline, a message to people | the tool's help text and dry-run mode, the hook registrations |

   Write a hypothesis as what you would see if it held ("if the pattern
   over-matches, the listing shows a directory outside `packages/`"), not
   as a question about whether the action is fine.
3. **Test.** First against what the session has already observed: an
   earlier listing, a warning you scrolled past, a result that did not fit.
   Then with non-mutating actions: list, count, diff, read, a dry run. A
   dry run is a test only when it makes the same selection as the real run.
   A check that a guard refuses is a refusal (`guard-refusal-protocol`):
   the hypothesis it was to test counts as untested in step 4, never as
   refuted.
4. **Decide.** None survives: run the action you tested, with the same
   expression and the same target, not a variant written afterwards. One
   survives: change the action and test again, or, when the doubt is about
   what was meant and not about the state, ask one question
   (`goal-ambiguity-gate`). One could not be tested because testing it would
   change something: it goes to the operator, with one exception. When the
   whole effect of the action is on the content of files in the working tree,
   a copy in a scratch directory (not a commit, a branch or a push) holds
   every one of those files, and the untested hypothesis is about the target,
   the scope or stale state, make the copy first, run the action you tested,
   and report the hypothesis as untested with the result. The exception does
   not reach an untested side-effect or unstated-constraint hypothesis (a
   hook, a pipeline, a notification, someone else's work: a file copy undoes
   none of them), nor an action on shared or external state, a database, a
   service, a permission, an installed package, a hook, a setting or git
   refs, nor one you cannot undo. One could not be tested
   because a guard refused the check: that goes to the operator as well, since
   the refusal may itself be the unstated constraint. When hypotheses end
   differently, deal with a surviving one first, then with an untested one.
5. **Compare.** After the action, check the state against step 1: the count,
   the target, and that nothing else moved. A difference is reported at
   once, and nothing is built on the deviated state. Restoring it is a new
   action: take it through steps 1 to 4, and for shared or external state
   restore only on the operator's go.

Scale it to the stakes: a line for each of steps 1 to 3 on an edit you can
revert that does not meet the skip conditions below, the full table for a
deletion, a bulk change, a push or a message that leaves the machine.

### Robustness rule

Judge the check by whether it could have failed. A test chosen because it
will pass confirms the action; a test chosen because it would expose a
specific mistake can refute it.

## Confidence / failure model

Choosing the hypotheses is an **LLM judgment** made by the same model that
proposed the action, so a way of being wrong that it cannot imagine is not on
the list: a list on which no hypothesis survives says that none of the listed
mistakes is present, not that the action is right. The gains are BlackSwan's,
success rate on AppWorld and performance on WebShop, with its procedure inside
the agent loop, and the trajectory percentages are those of arxiv 2611.13254
for failed multi-agent runs in two public corpora; none is a measurement of
this skill, which an agent applies by choice. The table of suspects, the
scratch copy in step 4 and the comparison in step 5 are this skill's design. A
dry run can differ from the real run. Fail-closed defaults: (a) a hypothesis
you could not test is never treated as refuted: outside the one exception of
step 4 (files in the working tree, all held by a scratch copy, a doubt about
target, scope or stale state) it goes to the operator;
(b) the test is never the action itself; (c) the action executed is the action
tested; (d) a difference found in step 5 is reported before the work
continues, and nothing is built on the deviated state.

## When to skip

- The action changes nothing: a read, a search, a listing.
- A small local edit to a tracked file you have just read, which a revert
  undoes and on which nothing else depends yet.
- The operator gave the exact command and target in their own message in
  this session: only the target and scope rows are settled, by them. The
  current-state, unstated-constraint and side-effect rows and step 5 still
  apply, and the state is read again when any action or tool output since
  that message touched the target.
- The request itself is unclear before any action is chosen:
  `goal-ambiguity-gate`.

## Integration

- **goal-ambiguity-gate** — asks what the request means before an action is
  chosen; this check tests a chosen action against the state.
- **tool-result-status-declaration** — each read-only test is a retrieval
  whose status is declared, and step 5 is its effect check for the action
  just run.
- **completion-claim-ledger** — the expectation of step 1 and the comparison
  of step 5 are a check with a named claim type for the ledger.
- **recovery-obligation-carryover** — a detour after a failure is a new
  action chosen under pressure; test it here before running it.
- **taint-capability-narrowing** — a target that came from untrusted content
  is withheld there; this check does not release it.
- **execution-grounded-selection** — chooses among candidates by running
  them on inputs; this check is for one action on real state, where running
  it is the thing to avoid.
- **guard-refusal-protocol** — a guard is a check the outcome waits on; this
  one is the agent's own and does not replace it.
- **batch-rewrite-pattern** — plans an edit across many files; this check
  tests what the pattern matches before it is applied.
