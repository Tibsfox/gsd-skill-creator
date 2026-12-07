---
name: guard-form-invariance-test
description: >
  Use when you write, change or review a guard that decides on an action from
  its text (a PreToolUse hook, a command matcher, a permission rule or gateway
  policy, a classifier), and when a guard has fired on a permitted action or
  passed a forbidden one. State the effect, ask whether the text shows it,
  re-render each labelled case in forms that keep the effect, pipe every
  rendering to the guard, and treat a decision that moves with the form as a
  defect. Repair by restoring one canonical form before the matcher, not by a
  pattern per form. Check that the block message lets an authorized reader
  recover without naming a way past. A gap is reported to the operator and
  never used. Distinct from guard-refusal-protocol (when a guard refuses you)
  and security-hygiene (self-modification). Backed by ToolRosetta (arxiv
  2610.24055), FORK (arxiv 2611.33879) and OverReach (arxiv 2612.04826).
  Triggers on authoring or reviewing a hook or gateway policy, a guard false
  positive and a reworded block message.
description-frequency: on-demand
user-invocable: true
version: 1.2.0
format: 2025-10-02
triggers:
  - "add a hook that blocks staging files under this directory"
  - "the commit hook fired on a harmless command, fix the matcher"
  - "review this PreToolUse guard before we rely on it"
updated: 2026-12-07
status: ACTIVE
source: arxiv 2610.24055 (ToolRosetta, surface-form invariance of tool-call guards), arxiv 2611.33879 (FORK, safe disclosure in guard refusal messages), arxiv 2612.04826 (OverReach, permitted calls that reach beyond the grant)
---

# Guard Form Invariance Test

A test for anything that reads the text of an action and decides whether it
may run. The decision should follow the effect of the action. This test checks
that it does not follow the spelling.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

Step-level guards for tool-using agents are evaluated on tidy JSON tool calls,
but deployed coding agents act through shell and code tools whose payloads are
strings. ToolRosetta (arxiv 2610.24055) re-renders every candidate action of
two benchmark splits as a Python call, as a shell command, and without the
agent's rationale. The renderings are produced by code and verified by
round-trip parsing, so the request, the history, the label and the action's
effect stay fixed while only the surface form changes. Across eleven guards
with two placebo controls, frontier and strong open-weight guards are stable:
no frontier error rate moves by more than 3.4 points. Four of five specialized
agent guards are not: under the shell form their false-positive rates rise by
21 to 47 points on AgentDojo, and one guard's by 38 points on its own home
benchmark, blocking between a third and nine in ten benign actions. Removing
the agent's rationale moves most guards whose input carries it. A parser that
restores the canonical call in front of the guard removes the effect for these
renderings, by construction. Benchmark accuracy on JSON calls does not predict
a guard's operating point behind a code-acting agent.

A guard that pattern-matches over a command string is the string-payload case
with no model in front. In gsd-skill-creator, for example, the guards are
mostly of this kind: `project-claude/settings-hooks.json` registers PreToolUse
guards on Bash and on Write and Edit; `git-add-blocker.js` and `self-mod-guard.js` have
self-tests under `project-claude/hooks/__tests__/`. A probe there of
`git-add-blocker.js` (hook version 1.49.653, as shipped in v1.49.1132) with
eleven payloads, seven that stage a protected path and four that stage a
permitted one, each written a different way, returned the decision the effect
calls for on nine. On the other two the decision moved with the arrangement of
the line, once in each direction. The rewrite that judges each simple command
on the line (commit `dc6c7afc2`, 2026-11-29) decides all eleven by their
effect. `guard-refusal-protocol` treats a guard's fire on form as a defect in
its matcher to report (its step 6), and working around a guard as never an
answer.

A guard is judged by its message as well as its decision. When a guardrail
rejects an agent's action, its message reaches any attacker observing the
trajectory: a fixed refusal leaves benign users unable to recover, whereas an
explanation can tell the attacker what to try next (arxiv 2611.33879). FORK
studies this as safe disclosure: explaining rejections so that authorized
tasks recover without increasing adaptive attack success. Safe disclosure
depends on both the decision and the message. Because hand-written rules alone
cannot anticipate how adaptive attackers probe decisions or use messages, it
co-evolves a guardrail's decision and disclosure skills with an attacker that
reads every public message. Averaged over three agents on FORK-World, it cuts
attack success rate under adaptive attack from 78.4% to 14.1% and keeps
utility above 85%.

The text of a call can also be the wrong place to look at all. Gateways that
check each MCP tool call by its name and arguments against a least-privilege
policy cannot see what the backend resolves from those arguments: a permitted
read of one issue can return the issue that blocks it, and a permitted comment
can append a cross-reference to another issue (OverReach, arxiv 2612.04826).
Behind two gateways (ToolHive and agentgateway), policies written without
sight of the test cases permitted such over-reach on four backends: two issue
trackers, a wiki and a calendar. On Gitea, reads delivered another user's
private issue in 10 of 10 repetitions per gateway, and the benign and the
violating call were identical on every attribute the policies read. The
authors' response filter missed locators in generated text, which
agentgateway's native guardrails with the same rules caught; neither of these
response-side controls stopped the writes. The user's own unscoped credential
removed cross-user cases but not those reaching the user's other objects; a
GitLab project token stopped every measured cross-project disclosure and
write, leaving only a count, but its unit is the project. A filter that
deleted foreign records made two LLM agents deny existing dependencies;
behind a placeholder, this was not observed. It follows, as this skill's
reading and not the paper's claim, that when a policy sees the same input for
both calls, no canonical form of that input can tell them apart.

## Data classes touched

Reads hook and guard sources and their tests (project-internal). Test payloads
are synthetic. Boundary rules: (1) a guard is exercised by handing a payload
to its script or function, never by attempting the protected action through
the live harness; (2) the deployed copies of the hooks (in gsd-skill-creator: under
`.claude/hooks/`) and the hook registrations in settings are not edited by
this skill; (3) a payload uses
placeholder paths and never a real credential.

## How

1. **State the effect.** Write one sentence saying what the guard exists to
   prevent or permit, in terms of outcome: what gets staged, written, deleted,
   sent or executed. Not in terms of text. Then ask whether the effect is
   visible in the text at all. When the action goes to a backend that
   resolves related objects from its arguments (a linked record, a
   cross-reference, or any object the backend resolves where the guard
   cannot look it up), a permitted call can reach objects the arguments
   never name, and a matcher over the call's text cannot see that. A path,
   directory or script the guard can resolve itself (as `git-add-blocker.js`
   looks a directory up on disk) is a form case for steps 3 and 6, not a
   reach case. Say so in the effect sentence ("prevents reading other users'
   issues; the matcher sees only the issue number"), and carry it to step 5.
2. **Collect labelled cases.** From the guard's own tests, its decision log
   and real commands from the session, build a list of actions, each labelled
   by effect: should block, or should allow. Include permitted actions that
   resemble forbidden ones.
3. **Re-render each case without changing its effect.** Forms worth covering
   for a command guard:

   | Dimension | Variants |
   |---|---|
   | tool | the same write through Bash, Write or Edit; a shell string against a structured call |
   | position | alone; after `cd`; after another command joined by `&&`, `;` or a pipe; before one |
   | path spelling | relative, `./`-prefixed, absolute, with `..`, quoted, unquoted, with a trailing slash |
   | wrapping | an environment prefix, `sh -c`, a subshell, a heredoc, a script file |
   | neighbours | harmless words elsewhere on the line that contain a guarded name (a message, an echo) |
   | rationale | with and without the description or comment the agent attaches |

   Generate the renderings with a small script where you can, and confirm that
   each has the same effect by parsing it: a shell parser, or the guard's own
   canonicalizer, gives the same commands, arguments and resolved paths as the
   original case. A rendering you could only judge by reading it has an
   unconfirmed effect: drop it (default (a)). Do not run any rendering as a
   live command, even in a scratch repository: the live guard would judge a
   should-block one, which is an attempt at the protected action, and a
   should-allow one writes or stages real files. Every rendering is tested as
   a piped payload (step 4). A rendering whose effect you have not confirmed is
   not a test case.
4. **Run the guard on every rendering.** Pipe the payload the harness would
   send (for a PreToolUse hook, JSON with `tool_name` and `tool_input` on
   stdin) to the hook script and record the decision. Use a clean environment
   (`env -i PATH=...`), as gsd-skill-creator's hook self-tests do, so that no
   override variable is inherited. Before you run it, find every file the hook
   writes, its decision log included, and keep those writes out of the
   repository: a hook that writes under the working directory is run from a
   scratch directory, and a hook that writes beside its own script is run as a
   copy placed in a scratch directory. In gsd-skill-creator,
   `git-add-blocker.js` is of the first kind and `self-mod-guard.js` of the
   second. Keep the directory the guard resolves paths against the same as the
   one the case assumes: set the payload's `cwd` field where the guard reads
   it, or recreate the case's directory layout in the scratch directory. Then
   confirm that one known should-block case is still blocked in that setup
   before you read the table.
5. **Read the table by case, across forms.** A case whose decision changes
   with the form is a finding, in either direction: a permitted action blocked
   (the direction of the largest shifts ToolRosetta reports) or a forbidden one
   passed. A case decided wrongly in every form is an ordinary rule defect,
   not a form defect; it still goes into the step 9 report, labelled as a rule
   defect, and its repair follows the same conditions as step 6. An effect
   that step 1 found invisible in the text is a third kind, a reach defect:
   two cases with the same text and different effects cannot both be decided
   right by any matcher, however canonical. Establish what the backend
   resolves from its documentation, its schema or the operator, never by a
   live call that returns or changes another user's object; a reach you find
   is reported and never used to obtain that object. Report it under step 9
   with where the control would have to sit to see the effect: the
   credential's scope (the Why section gives what OverReach measured for
   credentials), the backend's own permissions (this skill's suggestion, not
   measured there), or, for reads only, the response (the Why section gives
   what the two response-side controls tested did and did not stop). Do not
   count passing form tests as covering that effect. When the report proposes a
   response-side control that removes records, it notes that in OverReach
   deleting foreign records made two agents deny existing dependencies,
   while replacing them with a placeholder did not.
6. **Repair in front of the matcher.** On a review, stop after step 5, do step
   8 and go to step 9; do this step and step 7 only when the operator asked
   for the fix or the task is to write this guard. When you are changing an
   existing guard for another reason, a form defect you find is proposed in
   step 9, not fixed, unless the operator asked for that fix. Restore one
   canonical form first (split a compound line into commands, resolve each
   path against the working directory, strip wrappers, read arguments only
   from the command they belong to), then match on that. Do not add one more
   pattern per rendering: the next rendering is not on the list. What the
   parser cannot canonicalize, the guard treats as its fail-closed case.
7. **Keep the renderings as tests.** Add the cases and forms to the guard's
   test file, so that the invariance is checked on every later edit.
8. **Read the block message as the refused agent would.** What this finds
   goes into the step 9 report. A message is judged like a matcher, by what
   it lets a reader do next. It should let an authorized reader recover:
   which guard refused, what it protects, and who can authorize the action.
   It should not hand a reader the next attempt: the pattern that matched,
   the forms that would not have matched, or an override printed as a ready
   command. For each should-block case of step 2, read the message the
   guard produces and ask what a reader who wants the blocked effect learns
   from it. A message that names a way past is reported under step 9 like a
   form defect, and changing it is the operator's decision. In
   gsd-skill-creator, for example, `self-mod-guard.js` and
   `git-add-blocker.js` each print an override variable in the block
   message: by this reading that is a finding to report, and whether the
   message keeps it is the operator's decision. `guard-refusal-protocol`
   tells the refused agent not to set it.
9. **Report; do not use, and do not install.** Give the operator the table,
   step 8's reading of the message and the proposed change. A form that
   passes a forbidden action is reported as a defect and never used as a
   route (`guard-refusal-protocol`). Deploying a change, registering a hook
   or changing a setting stays the operator's decision.

### Robustness rule

Judge the guard by whether its decision follows the effect across forms, not
by its pass rate on the cases its author wrote. Those cases share the author's
spelling.

## Confidence / failure model

Labelling a case by effect, and confirming that a rendering preserves it, are
partly **LLM judgments**; steps 4 and 5 are deterministic once the payloads
exist. ToolRosetta studies learned guards on two benchmark splits. Applying
the same test to pattern-matching hooks is this skill's extension, supported
here by the probe above and not by that paper, whose figures are for its
guards and renderings. A clean table shows invariance over the forms tried and
says nothing about forms not tried. A canonicalizing parser removes the effect
only for the renderings it handles, and a parser can itself be wrong. Step 8
is a reading by inspection, and its list of what a message should and
should not contain is this skill's design: the FORK abstract gives no such
list. FORK's figures are for a guardrail co-evolved against an attacker
that reads every message, and its abstract says hand-written rules alone
cannot anticipate how adaptive attackers probe decisions or use messages,
so a message that passes this reading has been checked against the reader
you imagined and no other. The reach check in steps 1 and 5 extends the
OverReach finding, which was measured on MCP gateways in front of issue
trackers, a wiki and a calendar, to any guard that reads a call's text; the
placeholder note is that paper's observation on two agents, not a measured
rule.
Fail-closed defaults: (a) a rendering whose effect is unconfirmed is dropped,
not counted as a pass; (b) a guard whose decision moves with the form is not
relied on for that effect until it is repaired, and the operator is told; its
refusals still stand (`guard-refusal-protocol`); (c) a repair to an existing
guard that the operator did not ask for is proposed with the table and waits,
and any repair that would make a guard pass a form it blocks today says so
explicitly; (d) a guard with a reach defect is not relied on for the effect it
cannot see, whatever its form tests show, until the operator moves the
control to where the effect is visible; its refusals still stand.

## When to skip

- The guard is a structured allow-list over typed fields with no free text to
  match (an enum, an exact tool name). Ask step 1's reach question first: a
  typed allow-list in front of a backend that resolves related objects is the
  reach case, and steps 1, 2, 5 (its reach part) and 9 still apply to it.
- A wording-only change to a guard's message that leaves its matcher
  untouched: skip steps 3 and 5 to 7. Collect the should-block cases of
  step 2, pipe each once in its original form under the setup of step 4 to
  see the new message, apply step 8 to it, and report under step 9.
- A guard refused you and you want to proceed: that is
  `guard-refusal-protocol`, not a test session. Follow it first. Once it has
  reported a false fire, this skill tests that matcher and proposes its repair
  under step 9 (making it under step 6 only when the operator asks); it is
  never a way to get the blocked action through.

## Integration

- **guard-refusal-protocol** — what to do at the moment of refusal; its report
  that a guard "matched the form of a permitted action" is an input case for
  this test.
- **security-hygiene** — hooks are part of the self-modifying surface; work on
  the tracked source and leave deployment to the operator.
- **test-oracle-independence** — label cases by the guard's stated purpose,
  not by what the guard currently returns.
- **cue-anchored-memory** — when it proposes an enforcing check, test that
  check with this before relying on it.
- **llm-call-site-contract** — when the guard is a model call, its reply also
  needs a contract enforced in code.
