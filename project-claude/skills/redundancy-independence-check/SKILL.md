---
name: redundancy-independence-check
description: >
  Use when you are about to add a second agent, reviewer, judge or sample for
  safety, or to count agreement among several as confirmation. Redundancy is
  worth what the independence of its failures is worth. Agents sharing a model
  tend to fail on the same cases, so multiplying their reliabilities
  over-credits the redundancy. Name what maker and checker share (model,
  brief, context, evidence, method), change a shared factor that matters,
  count checkers that share all of them as one vote, and prefer a
  deterministic check where one exists. A checker the outcome does not wait on
  adds an opinion, not separation. Distinct from test-oracle-independence
  (tests written with the code in view) and execution-grounded-selection
  (choosing among candidates by running them). Backed by arxiv 2608.12895,
  2609.32378, 2611.17820, 2610.17358, 2611.28173, 2603.00883 and 2608.28606.
  Triggers on designing a verification step, rationing a check and counting
  reviewer or cross-model agreement.
description-frequency: on-demand
user-invocable: true
version: 1.4.0
format: 2025-10-02
triggers:
  - "add a second agent to double-check this"
  - "three reviewers agreed, so it is verified"
  - "how independent is this review from the work it checks"
updated: 2026-12-11
status: ACTIVE
source: arxiv 2608.12895, 2609.32378, 2611.17820, 2610.17358, 2611.28173, 2603.00883, 2608.28606
---

# Redundancy Independence Check

Before adding a second opinion or counting agreement, ask what the
opinions share, because that is where they fail together.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

Multiplying component reliabilities to bound a multi-agent system is licensed
only by conditional independence; under positive dependence joint failure
exceeds the independence product, so redundancy is over-credited. A
preregistered evaluation of 18,000 missions scored by deterministic code (arxiv
2608.12895) tested it: two instances of one model in a two-agent handoff
co-fail on 90.0% of the missions on which either fails (phi 0.916). A different
model reduces the association in six of six contrasts; a different vendor
does not reduce it further once the model differs.

Independence is one condition; being required is the other. AuthorityLens
(arxiv 2609.32378) computes System Authority, Authority Separation (joint
participation required) and Principal Authority from the minimal sets of
participants sufficient for each outcome. Across 13 operating configurations of
three coding agents, workflow roles, permission settings and review mechanisms
did not necessarily reflect the authority realized: in one agent, model-based
review raised Authority Separation without changing System Authority, and
spawned or delegated agents can hold the same authority without raising the
required joint participation. Replication is not separation.

Adding agents can also remove checking. In a team-alignment study (arxiv
2611.17820; two software-engineering and ten consulting-proposal generation
tasks), diffusion of responsibility substantially accounts for the safety gap
between a single agent and a team: team agents are less likely to proactively
check for system-level safety failures and more likely to ignore, rationalize
or deflect responsibility. Mutual critique or a group chat does not reliably
restore single-agent behaviour; a designated safety lead agent and a
coordinator agent that publishes a safety specifications document were
effective at restoring it.

Withholding inputs can also separate a checker. claimcheck (arxiv 2610.17358)
tests whether a formal artifact captures a natural-language requirement by
blinded back-translation and a separate judge. On 3,234 rows across four formal
languages it gains 8.2 to 9.8 points of macro
recall over a single call shown both requirement and artifact, and 4.2 to 6.0
over that call given the same meaning-preserving rewrites. Showing the judge the
artifact too costs 1.4 to 4.5 points, and the gain over the informed single call
then shrinks as the judge gets stronger, to within a point for the strongest of
four.

In an exact model of nine binary votes with shared failures (arxiv 2611.28173;
workers err 20% ordinarily, shared failures hit 10% of cases, the verifier errs
2% in either state), checking the close votes beats random checks at the same
expected check rate when workers err 80% during a shared failure (7.93% against
9.06% verdict error). The ordering reverses at 90% (9.98% against 9.41% at that
regime's matched check rate), where ranking checks by expected error reduction
gives 6.73%.

In gsd-skill-creator most reviewers, fact-check passes, judge panels and
verifiers are one model reading the same files under one parent's briefs.

## Data classes touched

Governs how verification is designed and reported; it reads and writes nothing.
Boundary rule: a checker gets the artifact and its sources, and is not
handed `never-surface` content (content the operator has marked never to appear
in output, such as records labelled PRIVATE) to make it "more informed".

## How

1. **Say what the redundancy is for.** Name the failure the second checker is
   meant to catch. "A wrong number in the summary" and "a wrong design" need
   different checkers.
2. **List what maker and checker share**, and what the checkers share with
   each other: the model; the brief or system prompt; the context (did the
   checker receive the maker's reasoning or verdict?); the evidence (the same
   files or search results); the method (reading, or running).
3. **Do not multiply.** Without measured co-failure, checkers that share all
   five factors count as one check. "Three reviewers agreed" from one model
   under one brief is one vote, repeated. A checker shown the maker's verdict
   counts as the maker, whatever else differs (default (c)). A checker that
   shares some factors and not others is a separate vote only if a factor it
   does not share could cause the failure named in step 1; otherwise count it
   with the maker or checker it most resembles.
4. **Break the dependence**, in this order of preference, taking at
   least the first option that changes a factor which could cause the
   failure named in step 1 (if none does, fail-closed default (a) applies):
   - a deterministic check (a test, a type-check, a schema, a script that
     recomputes the number) that was not written with the work in view; a
     test written with the code in view shares its faults, whoever writes it
     (`test-oracle-independence`);
   - a different evidence path: give the checker the artifact and the primary
     sources, not the maker's summary or conclusion; where the question is
     whether the artifact matches what was asked, also go the other way:
     one stage restates the artifact without seeing the request, another
     compares that restatement with the request without seeing the
     artifact (tested for formal specifications only, arxiv 2610.17358);
   - a different method: run it instead of reading it, recompute instead of
     re-reading;
   - a different model for the checker, the factor the co-failure
     evaluation (arxiv 2608.12895) measured.

   **4a. When no test, known-answer case or measurement yet exists to score
   the failure named in step 1** (whether a plan, design or advice has its
   intended effect; a model's verdict is not one), this skill does not count
   a different model or brief as a factor that matters (arxiv 2603.00883; see
   Confidence). Report cross-model agreement, even unanimous, as agreement,
   weight no model by benchmark score, and apply default (a), whatever else
   step 4 changed, until that failure is checked against something tied to
   the intended outcome (the operator's review or acceptance criteria, a
   measured result).

   **4b. Keep counted checkers apart.** Take each checker's verdict before it
   sees another's; later verdicts (after debate, a shared blackboard or chain
   revision) count with those they saw, as under (c). Prefer such a round to
   separate votes only where known-answer cases scored by code show it beats
   them at equal cost by more than the run-to-run spread (report the case
   count; spectral-topology-preflight step 4); in arxiv 2608.28606's setting
   these three protocols did not beat a matched-cost voting baseline.
5. **If a number is needed, measure it.** Run maker and checker on cases with
   known answers scored by code, tabulate both-fail and one-fail, and report
   the joint failure rate you observed (both wrong on the same case), not the
   product of the two individual failure rates. With few cases, say how few.

   **When a costly check (a human, a stronger model, a slow verifier) can be
   run on only some outputs:** a deterministic check that is available still
   runs on every output (default (b)). Do not rank by vote margin alone: the
   margin can feed the estimate, but when the voters can fail together a
   lopsided vote is not safe to skip. Rank the outputs by how much a check is
   expected to lower the probability of a wrong verdict, given what the
   voters share, weighted by the cost of a wrong verdict where costs differ.
   Check from the top until the budget is spent, and report the
   unchecked outputs as unverified.
6. **Report what was shared.** "Reviewed by a second instance of the same
   model, given the files and not the author's verdict" is an accurate
   sentence. "Independently verified" is accurate only when step 4 changed
   something that matters for the failure in step 1, and it means a check
   with a different cause of failure, not statistically independent
   failures.
7. **Check that the checker is required.** Ask whether the outcome (the
   commit, merge, release or published file) can happen without the
   checker's pass. If the maker can go ahead alone, or can set the finding
   aside, the checker adds an opinion and no separation. A blocking test or
   hook, or an approval the operator must give, raises the participation the
   outcome requires; an advisory report read by the agent that made the work
   does not. A subagent that could itself perform the outcome with its
   parent's permissions is an alternative holder of that authority: it can
   add evidence under steps 2 to 6, but adds no separation. Call a check
   a control only when the outcome waits on it; otherwise default (d) applies.
8. **Keep the maker's duty, and give the whole-system check an owner.** Say
   in every maker's brief that a downstream checker does not reduce what the
   maker checks itself. When the checked work is split across agents, a
   property that belongs to no single part
   (the combined result is safe, a standing rule holds in every part, the parts
   agree with each other) is also assigned by name: one agent, or the parent,
   has it as its stated job, and the rules that apply to everyone are written
   down for every agent (`relay-sufficiency-gate` decides how they reach each
   brief). Neither "the reviewer will catch it" nor asking the agents to
   critique each other is an assignment. Naming an owner assigns the
   duty and adds no independence: count the owner's check under steps 2 and 3,
   and call it a control only under step 7.

### Robustness rule

Judge independence by shared causes of failure, not by the number of agents
or the confidence of their reports. Five agreeing reports from one model are
weaker evidence than one passing test whose expected values come from the
specification.

## Confidence / failure model

Which shared factor matters for a given failure is an **LLM judgment**. Only
the model factor has measured maker-checker co-failure (arxiv 2608.12895, in
its own handoff tasks); claimcheck supports step 4's restatement, for
formal-specification faithfulness only. The other factors and step 4's ordering
are this skill's design, not measured. A different model does not make
failures independent, it reduces the association.
Fail-closed defaults: (a) when a claim matters and no check with a different
cause of failure exists, report it as not independently verified; (b) agreement
is never used to skip a deterministic check that is available; (c) a checker
shown the maker's verdict counts as the maker; (d) a check the
outcome does not wait on is reported as advisory, and the defects it reported
go to the operator before release. Step 7 applies AuthorityLens (arxiv
2609.32378) by inspection, without computing its three measurements over
runtime states. Step 5's allocation rule is this skill's
reading of one exact nine-vote model (arxiv 2611.28173), estimated by judgment,
not computed. Step 8's two measures are reported effective, without figures,
on the tasks of arxiv 2611.17820; their use for verification in general is
this skill's. Step 4a rests on arxiv 2603.00883: on
difficult-to-verify tasks of teaching and learning of schoolchildren, choice of
LLM and/or prompting strategy only reliably accounted for 15% of all measured
misalignment error, the error's variation was shared across LLMs, and
unanimous voting and benchmark-weighted ensembles further exacerbated
misalignment with learning. It measured misalignment, not maker-checker
co-failure. arxiv 2608.28606 measured
small frozen models (1.5 and 3 billion parameters). Steps
4a and 4b, and their use for other work, are this skill's.

## When to skip

- The check is deterministic already (a test suite, a compiler, a schema),
  was not written with the work in view, and the outcome waits on it
  (step 7).
- The second agent is there for throughput, not for verification: it does
  different work, and nobody will count its agreement.
- A single low-stakes answer that nothing will be built on.

## Integration

- **test-oracle-independence** — the same principle for tests written with
  the code in view.
- **execution-grounded-selection** — choosing among candidates by behaviour;
  supplies step 4's "different method".
- **goal-ambiguity-gate** — agreement among samples does not show the request
  was specified; here it does not show the work is right.
- **relay-sufficiency-gate** — sizes the checker's brief; step 4's evidence
  path decides what that brief must not contain.
- **spectral-topology-preflight** — checks the team graph; this check asks
  whether the nodes on a verification edge are distinguishable.
- **lesson-admission-gate** — its step 5 accepts a reviewer differing in
  model or brief; if step 4a applies, that approval is agreement (default
  (a)): prefer its deterministic check or the operator.
- **trajectory-escalation-router** — chooses the model tier; a checker on
  another tier changes the model factor, which step 4a limits.
- **guard-refusal-protocol** — a blocking guard is a check the outcome waits
  on; it stays one only while the agent does not route around it.
