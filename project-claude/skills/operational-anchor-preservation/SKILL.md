---
name: operational-anchor-preservation
description: >
  Use when you are about to shorten, compress, or rewrite the BODY of an
  existing SKILL.md or agent .md. First inventory the file's operational
  anchors (exact code / command / API snippets, fail-closed workflow guards,
  and rule / threshold statements), preserve every one, then judge the
  rewrite by expected downstream task cost (exploration, debugging, recovery
  tokens) rather than by line count. A shorter skill that strips an anchor
  makes the agent MORE expensive per task, so length is never the objective.
  Shorten by factoring (a repeated rule stated once at its scope, a repeated
  procedure shared, differences kept as exceptions), never by deleting a
  rule that no sampled task exercised. A typed or pseudocode rewrite keeps
  each concrete invocation beside its contract. Distinct from
  skill-frontmatter-doctor (frontmatter) and skill-causal-curation (keep,
  repair or retire). Backed by arxiv 2606.09421v2, 2608.11079, 2611.25534
  and 2605.27955. Triggers on shortening, rewording or refactoring a skill
  or agent body.
description-frequency: on-demand
user-invocable: true
version: 1.3.0
format: 2025-10-02
triggers:
  - "shorten or compress this SKILL.md"
  - "rewrite an agent body to reduce length"
  - "refactor a skill without losing what makes it work"
updated: 2026-12-12
status: ACTIVE
source: arxiv 2606.09421v2 (Preserving Operational Anchors When Compressing Agent Instructions), arxiv 2608.11079 (SkillZip, coverage-constrained skill factoring), arxiv 2611.25534 (feedback-free skill rewriting and the pull toward the model prior), arxiv 2605.27955 (Skill-as-Pseudocode, typed contracts paired with action templates)
---

# Operational Anchor Preservation

When you rewrite, compress, or shorten the body of an existing SKILL.md or agent
`.md`, first find its **operational anchors** — the exact fragments the agent
executes against — preserve every one, and score the rewrite by expected task
cost, not by line count. This is a heuristic lens, not a deterministic gate:
there is no universally best compression, so the objective is a body the
downstream agent can act on cheaply, not a shorter file.

## Why

In this self-modifying system a skill body is not documentation — it is the
procedure the agent loads and follows. `skill-forge` edits these bodies,
`skill-integration` proposes new ones from repeated tool sequences, and
`token-budget` pressure during convoy work is a standing pull to trim them.
The failure mode: a rewrite that drops an exact command, a fail-closed guard, or
a numeric branch reads as a clean 40% cut but forces the next agent to re-grep a
path, re-derive a flag, or trip a chokepoint to rediscover a rule it deleted.
Those re-exploration and recovery tokens dwarf the tokens saved. Length went
down; cost per task went up. That is a lossy edit wearing the mask of cleanup.

A rewrite also loses a kind of text that carries no marker. When models
rewrite expert skills round after round without any task, run or judgment
(arxiv 2611.25534), the skills lose value rather than improve: every model
tested performs worse with them on every benchmark, by 15 points on average
on SkillsBench after thirty rounds. Rewriting pulls a skill toward what the
model would write from the topic alone, and gives up first the knowledge
outside that prior. Putting this knowledge back recovers much of the lost
pass rate, so an expert's skill is valuable largely for what the model does
not write on its own.

## Data classes touched

Skill and agent files (`project-claude/skills/**`, `.claude/skills/**`,
`.claude/agents/*.md`) — **project-internal**. A sub-class is safety-critical: a
body may encode `security-hygiene` guards, `ProcessContext`/`LoaderContext`
chokepoint requirements, or a boundary sentence that references a **never-surface**
record (private origins, Fox Companies IP, credentials, Center Camp trust rules).
Boundary rule: never strip a safety-critical guard or a never-surface boundary
statement to save length, and never let removed text leak a protected value into
the commit message, diff comment, or the rewrite itself. Rewrites of a
safety-critical body escalate (below), they do not auto-apply.

## How

1. **Confirm scope.** This fires only when the intent is to *reduce* or reword
   the body of an existing skill/agent. Apply step 6 first, for a rewording
   with no length goal as much as for a cut, since both remove text: with a
   reason (step 6 says what counts: the operator's request to shorten is
   one; your own sense that the file could be shorter is not), continue to
   steps 2-5; with none, make no edit and stop.
   Frontmatter-only change → hand to `skill-frontmatter-doctor` and stop.
   Expanding or authoring new content → no anchors are at removal risk, stop.
   Sanitizing a STRANGER untrusted file → that is `skill-injection-guardian`'s
   static pass, not a cost-aware rewrite.

2. **Inventory anchors from the CURRENT body, before editing.** Tag every
   fragment in four classes (the fourth is not an anchor in the sense of
   arxiv 2606.09421v2; this skill adds it from arxiv 2611.25534):
   - **Code/API** — anything inside a fenced block; inline-backticked commands;
     file paths (contain `/` or a dot-extension); tool/function names; ALL_CAPS
     env vars; CLI flags. Preserve **character-exact**.
   - **Guard** — any sentence carrying MUST / NEVER / fail closed / escalate /
     do-not-auto / chokepoint / HITL / never-surface / boundary. Preserve as an
     enforceable imperative at **equal modal strength**.
   - **Rule/threshold** — any number, if/then conditional, decision branch,
     invariant, or formula. Preserve the **number and the branch structure**.
   - **Out-of-prior** — what you would not have written from the skill's
     name and description alone: a project-specific gotcha, an order of
     steps that looks wrong and is not, an exception to the usual practice,
     a named past failure. To find it, sketch in a few lines what you would
     say on this topic unprompted, then mark what the body says that the
     sketch does not. Preserve the **content**: this is the text a rewrite
     gives up first, and it often carries no backtick, modal or number.

3. **Factor before you cut.** The evaluation-free way to a shorter body is
   structural (SkillZip, arxiv 2608.11079): state a rule that repeats across
   steps once, at the scope it governs; turn a repeated action sequence into
   one shared procedure that the steps refer to; keep what differs as explicit
   exceptions beside the shared statement. Then check coverage as a hard
   constraint: every trigger, workflow edge, tool requirement, obligation and
   output field of the original is still stated in the rewrite. In the paper
   the method enforces this and preserves unique rare rules by construction;
   here it is a manual check, so list each item and tick it. Never delete a
   rule because no sampled task exercised it.

4. **Rewrite may reflow prose, not anchors.** Collapse redundant narration,
   merge examples, cut restatement — but each inventoried anchor must reappear
   with equal force, and each out-of-prior item with its content; one that
   step 3 factored reappears once, at a scope covering every step it was taken
   from. If a rewrite would drop or soften one, that is a behaviour change,
   not compression: restore it or go to escalation.

   4a. **A typed rewrite keeps the template beside the contract.** When a
   rewrite turns prose steps into a typed form (a signature, an input and
   output schema, pseudocode, or the numbered states that
   `weakest-runner-skill-check` step 3 asks for), give each contract the
   concrete invocation the original gave for that step: the exact command,
   call or example with its real arguments, copied from the original body,
   never written fresh, and placed in the same step as the contract. When
   you merge examples under step 4, keep at least one concrete invocation
   per contract, and keep every Code/API anchor character-exact as step 2
   requires. A contract for a step the original had stands only with its template or,
   where the original gave no invocation for that step, with that step's prose
   (reflowed under step 4 if need be, its anchors kept). For a numbered state,
   the contract is its action and its done-evidence. A state the rewrite adds
   with no counterpart in the original is new content, outside this step: do
   not invent an invocation for it to meet this rule. If step 3 factored a
   repeated invocation into a shared procedure, it may stay there when each
   contract names that procedure. In the paper's bundle-component ablation,
   the typed contract alone fell below the prose baseline, and the gain was
   attributed to pairing typed contracts with concrete action templates
   (Skill-as-Pseudocode, arxiv 2605.27955). Then run the step 3 coverage
   tick-list on the typed body before you accept it.

5. **Score by expected task cost.** Ask: would removing this fragment force
   the agent into ≥1 extra exploratory tool call (re-grep a path, re-derive a
   command, trip a guard to relearn it, replan a recovery)? If yes, it is an
   anchor — keep it, whatever it costs in lines. Accept the rewrite only when
   the full inventory survives AND expected task cost is non-increasing. Line
   reduction is a side effect of that, never its acceptance criterion. An
   out-of-prior item is kept whether or not it passes this test. When the
   rewrite is accepted, put the list of out-of-prior items in the review note
   or commit message that goes with it, naming each item without quoting a
   never-surface value.

6. **Do not rewrite without feedback.** A rewrite needs a reason that comes
   from outside the model doing it: a task that failed, a reviewer's finding,
   a measured cost, the operator's request. "It could read better" is the
   feedback-free case, and repeating it round after round is how the
   out-of-prior content goes. With no such reason, make no edit. What the
   paper offers in place of rewriting is marking: SkillDiff marks the
   out-of-prior knowledge in place and raises the pass rate on SkillsBench by
   4.8 points on average without feedback or any change to the skill's text.
   The manual counterpart here is the list that step 5 puts with an accepted
   rewrite.

### Robustness rule

Judge by **effect, not surface phrasing**. A rewrite that keeps the words but
turns "MUST escalate on conflict" into "consider escalating" has destroyed a
guard anchor even though the diff looks small. Conversely, a terser sentence
that preserves the enforceable effect and the exact command is a valid cut. Do
not score by diff size or word overlap — score by whether the agent can still do
the task without rediscovering what you removed.

## Confidence / failure model

This wraps an LLM **judgment** — "is this fragment load-bearing?" and "does this
raise task cost?" are semi-decidable, not a deterministic check, and it reduces
rather than eliminates the risk of silently degrading a skill. Fail-closed
default: when uncertain whether a fragment is an anchor, **treat it as one and
keep it** — a retained non-anchor costs a few tokens; a dropped anchor costs the
next agent a debugging loop. For any rewrite touching shared repo state (a skill
two convoy branches both edited — `refinery-merge` never auto-resolves that,
neither do you), sensitive/never-surface memory, or a safety-critical guard, do
not auto-apply: surface it via `mayor-coordinator` escalation for operator review
(`mayor-coordinator` and `refinery-merge` are example skills under
`examples/skills/`).

The factoring step is taken from SkillZip (arxiv 2608.11079), whose abstract
reports effectiveness without figures, so none are quoted here.

The out-of-prior class and step 6 are taken from arxiv 2611.25534. Its
figures are for models rewriting expert skills over thirty rounds with no
task in hand, on its benchmarks; one rewrite prompted by a finding is a
milder case. Finding out-of-prior content by sketching your own prior is
this skill's manual stand-in for the paper's sampling, and it is a
judgment: when unsure whether you would have written a sentence unprompted,
keep it.

Step 4a is taken from Skill-as-Pseudocode (arxiv 2605.27955). It measured an
automatic conversion of a markdown skill library into typed pseudocode, with
contracts inlined alongside restored action templates, on the ALFWorld unseen
split (134 games, gpt-4o-mini, three seeds): it won 82/402 paired games versus
47/402 for the Graph-of-Skills baseline (pooled McNemar p = 8.2 × 10^-5), at
-22.8 ± 6.4% input tokens and -14.5 ± 4.1% LLM calls per game. Its ablation,
for which the abstract names no setting, found the contract alone below the
prose baseline. Its verifier runs four deterministic checks (coverage,
binding, replacement, risk) on each extracted contract; the abstract names
them without defining them, and step 3's tick-list is this skill's own check,
not that verifier. Applying the pairing to a hand rewrite of one SKILL.md,
keeping the template in the same step as its contract, copying it only from
the original, keeping at least one concrete invocation per contract, pairing a
contract with its step's prose where the original gave no invocation, letting
a factored invocation stay in a shared procedure the contract names, and
counting numbered states as a typed form (a state's action and done-evidence
as its contract) are this skill's own procedure, which the paper did not test.

## When to skip

- Frontmatter-only edit → `skill-frontmatter-doctor` owns it.
- The edit adds or expands content — nothing is being removed.
- The target is README/docs/prose the agent reads but does not execute — this is
  scoped to instruction bodies the agent LOADS and follows.
- You are curating footprint, not text: if a skill should shrink because it is
  net-negative, that is a retire/repair decision for `skill-causal-curation`,
  not a lossy rewrite of a skill worth keeping.

## Integration

- `skill-frontmatter-doctor` — frontmatter-only sibling; this covers the body it
  does not touch.
- `skill-causal-curation` — the keep/repair/retire layer; if compression keeps
  failing to preserve anchors, the honest move is retire/repair there, not a
  smaller lossy body here.
- `skill-forge` — this runs inside forge's edit step, before validate → critique
  → ship, so a shipped skill is never quietly hollowed out.
- `skill-counterfactual-audit` — after a rewrite passes this gate, its paired
  with/without probe confirms behaviour did not regress.
