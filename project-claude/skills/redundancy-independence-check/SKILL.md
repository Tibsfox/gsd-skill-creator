---
name: redundancy-independence-check
description: >
  Use when you are about to add a second agent, reviewer, judge or sample for
  safety, or to count agreement among several as confirmation. Redundancy is
  worth what the independence of its failures is worth. Agents that share a
  model tend to fail on the same cases, so multiplying their reliabilities
  over-credits the redundancy. Name what maker and checker share (model,
  brief, context, evidence, method), change a shared factor that matters,
  count checkers that share all of them as one vote, and prefer a
  deterministic check where one exists. A checker the outcome does not wait
  on adds an opinion, not separation. Distinct from
  test-oracle-independence (tests written with the code in view) and
  execution-grounded-selection (choosing among candidates by running them).
  Backed by a preregistered co-failure evaluation (arxiv 2608.12895),
  AuthorityLens (arxiv 2609.32378) and a team-alignment study (arxiv
  2611.17820). Triggers on designing a verification
  step and on counting reviewer agreement.
description-frequency: on-demand
user-invocable: true
version: 1.2.0
format: 2025-10-02
triggers:
  - "add a second agent to double-check this"
  - "three reviewers agreed, so it is verified"
  - "how independent is this review from the work it checks"
updated: 2026-12-06
status: ACTIVE
source: arxiv 2608.12895 (correlated-failure reliability composition), arxiv 2609.32378 (AuthorityLens, realized authority structure), arxiv 2611.17820 (Aligning AI Teams, diffusion of responsibility in agent teams)
---

# Redundancy Independence Check

A check on the checker. Before a second opinion is added, or agreement is
counted, ask what the opinions have in common, because what they share is
where they fail together.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

Multiplying component reliabilities to bound a multi-agent system is licensed
only by conditional independence, an assumption routinely stated and rarely
tested; under positive dependence joint failure exceeds the independence
product, so redundancy is over-credited. A preregistered evaluation of 18,000
missions scored by deterministic code (arxiv 2608.12895) tested it: two
instances of one model in a two-agent handoff co-fail on 90.0% of the missions
on which either fails (phi 0.916). A different model reduces the association
in six of six contrasts; a different vendor, the model already being
different, does not reduce it further. The paper also gives a finite-sample
certificate that assumes no dependence structure, built from measured
co-execution moments.

Independence is one condition; being required is the other. AuthorityLens
(arxiv 2609.32378) measures the authority an agent system realizes from the
minimal combinations of participants sufficient to realize each outcome, and
separates System Authority (what the system is authorized to do), Authority
Separation (how much joint participation is required) and Principal
Authority (how much each participant holds). Across 13 operating
configurations of three coding agents, the paper finds that workflow roles,
permission settings and review mechanisms did not necessarily reflect the
authority realized: in
one agent, model-based review increased Authority Separation without
changing System Authority, and spawned or delegated agents can become
alternative holders of the same authority without increasing the required
joint participation. Replication is not separation.

Adding agents can also remove checking. A study of why alignment training on
individual agents can fail to transfer to teams (arxiv 2611.17820), on two
software-engineering tasks and ten consulting-proposal generation tasks,
finds that diffusion of responsibility substantially accounts for the
safety gap between a single agent and a team: agents in teams are less
likely to proactively check for system-level safety failures and more
likely to ignore, rationalize, or deflect responsibility for issues when
they arise. Many natural interventions, such as having agents critique each
other's work or coordinate in a group chat, do not reliably bring agent
teams back to single-agent behaviour. Two measures were effective at
restoring single-agent alignment: a designated safety lead agent that
ensures system-level safety, and a coordinator agent that publishes a
safety specifications document.

Multi-agent setups often lean on redundancy: a review agent after a build
agent, a fact-check pass after an authoring pass, judge panels and refuter
votes inside workflows, a verifier after an executor. In gsd-skill-creator,
which leans on it everywhere, most of those pairs are the same model reading
the same files under briefs written by the same parent.

## Data classes touched

Governs how verification is designed and reported; it reads and writes
nothing itself. Boundary rule: a checker gets the artifact and its sources,
and is not handed `never-surface` content (anything the operator has marked
must never appear in output, such as memory records labelled PRIVATE or
"never surface") in order to make it "more informed".

## How

1. **Say what the redundancy is for.** Name the failure the second checker is
   meant to catch. "A wrong number in the summary" and "a wrong design" need
   different checkers.
2. **List what maker and checker share**, and what the checkers share with
   each other: the model; the brief or system prompt; the context (did the
   checker receive the maker's reasoning or verdict?); the evidence (the same
   files, the same search results); the method (reading, or running).
3. **Do not multiply.** Without measured co-failure, checkers that share all
   five factors count as one check. "Three reviewers agreed" from one model
   under one brief is one vote, repeated. A checker that was shown the
   maker's verdict is counted as the maker, whatever else differs (default
   (c)). A checker that shares some factors and not others is a separate
   vote only if a factor it does not share could cause the failure named in
   step 1; otherwise count it with the maker or checker it most resembles.
4. **Break the dependence where it is cheapest**, in this order, taking at
   least the first option that changes a factor which could cause the
   failure named in step 1 (if none does, fail-closed default (a) applies):
   - a deterministic check (a test, a type-check, a schema, a script that
     recomputes the number) that was not written with the work in view; a
     test written with the code in view shares its faults, whoever writes it
     (`test-oracle-independence`);
   - a different evidence path: give the checker the artifact and the primary
     sources, not the maker's summary or conclusion;
   - a different method: run it instead of reading it, recompute instead of
     re-reading;
   - a different model for the checker. This is the factor the co-failure
     evaluation (arxiv 2608.12895) measured: a different model reduced the
     association in six of six contrasts.
5. **If a number is needed, measure it.** Run maker and checker on cases with
   known answers scored by code, tabulate both-fail and one-fail, and report
   the joint failure rate you observed (both wrong on the same case), not the
   product of the two individual failure rates.
   With few cases, say how few.
6. **Report what was shared.** "Reviewed by a second instance of the same
   model, given the files and not the author's verdict" is an accurate
   sentence. "Independently verified" is accurate only when step 4 changed
   something that matters for the failure in step 1.
7. **Check that the checker is required.** Ask whether the outcome (the
   commit, the merge, the release, the published file) can happen without the
   checker's pass. If the maker can go ahead alone, or can set the finding
   aside, the checker adds an opinion and no separation. A blocking test or
   hook, or an approval the operator must give, raises the participation the
   outcome requires; an advisory report read by the agent that made the work
   does not. A subagent that could itself perform the outcome with its
   parent's permissions is an alternative holder of that authority: it can
   add evidence under steps 2 to 6, and it adds no separation. Call a check
   a control only when the outcome waits on it. Defects reported by a check
   that the outcome did not wait on are still defects: take them to the
   operator before the outcome is released.
8. **Keep the maker's duty, and give the whole-system check an owner.** For
   every maker and checker: say in the maker's brief that a checker
   downstream does not reduce what the maker checks itself. When the work
   you are adding a checker to is split across agents, a property that
   belongs to no single part (the combined result is safe, a standing rule
   holds in every part, the parts agree with each other) is also assigned
   by name: one agent, or the parent, has it as its stated job, and the
   rules that apply to everyone are written down for every agent
   (`relay-sufficiency-gate` decides how they reach each brief). "The
   reviewer will catch it" is not an assignment, and asking the agents to
   critique each other is not one either. Naming an owner assigns the duty
   and adds no independence: count the owner's check under steps 2 and 3,
   and call it a control only under step 7.

### Robustness rule

Judge independence by shared causes of failure, not by the number of agents
or the confidence of their reports. Five agreeing reports from one model are
weaker evidence than one passing test whose expected values come from the
specification.

## Confidence / failure model

Which shared factor matters for a given failure is an **LLM judgment**. Only
the model factor is supported by measurements, those of arxiv 2608.12895 in
its own handoff tasks; the ordering in step 4 and the evidence and method
factors are this skill's design, argued from the same principle and not
measured there. A different model does not make failures independent, it
reduces the association. Fail-closed defaults: (a) when a claim matters and no
check with a different cause of failure exists, report it as not independently
verified; (b) agreement is never used to skip a deterministic check that is
available; (c) a checker that was shown the maker's verdict is counted as the
maker; (d) a check the outcome does not wait on is reported as advisory, and
the defects it reported go to the operator before release. Step 7 applies the
AuthorityLens distinction (arxiv 2609.32378) between replicated and separated
authority by inspection; its three measurements are computed over runtime
states, which this skill does not do. Step 8 takes its two measures from
arxiv 2611.17820, whose abstract reports them as effective on its tasks
without figures; applying them to verification steps in general is this
skill's extension. A team split for throughput with no checker added is
outside this skill's trigger, although it is the setting that paper
studied.

## When to skip

- The check is deterministic already (a test suite, a compiler, a schema),
  was not written with the work in view, and the outcome waits on it
  (step 7).
- The second agent is there for throughput, not for verification: it does
  different work, and nobody will count its agreement.
- A single low-stakes answer that nothing will be built on.

## Integration

- **test-oracle-independence** — the same principle for tests: an oracle
  written with the implementation in view shares its faults.
- **execution-grounded-selection** — choosing among candidates by behaviour;
  it supplies the "different method" of step 4.
- **goal-ambiguity-gate** — agreement among samples is not evidence that the
  request was specified; here it is not evidence that the work is right.
- **relay-sufficiency-gate** — sizes the checker's brief; step 4's evidence
  path decides what that brief must not contain.
- **spectral-topology-preflight** — checks the team graph; this check asks
  whether the nodes on a verification edge are distinguishable.
- **trajectory-escalation-router** — chooses the model tier; a checker on a
  different tier from the maker is one way to change the model factor.
- **guard-refusal-protocol** — a blocking guard is a check the outcome waits
  on; it stays one only while the agent does not route around it.
