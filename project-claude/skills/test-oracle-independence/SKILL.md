---
name: test-oracle-independence
description: >
  Use when you are about to write tests for code that already exists,
  especially code you or another agent just wrote that sits in your
  context. A test is an oracle only if it is independent of the code it
  checks; tests written with faulty code in view
  repeat the fault in their assertions, so code and tests agree and are both
  wrong. Take every expected value from the specification (requirement,
  acceptance criteria, docstring contract, domain invariant), never from what
  the code returns; if no specification exists, write one first
  and check it on trusted examples; label any test that pins current
  behaviour as a characterization test; count a test only when it asserts.
  Distinct from test-generator (test structure and naming) and
  execution-grounded-selection (choosing among candidates by running them).
  Backed by arxiv 2607.05139, arxiv 2607.22883, arxiv 2602.07900,
  arxiv 2608.13077, arxiv 2611.10837 and arxiv 2605.23772. Triggers on writing tests
  after the implementation and on reviewing agent-written tests.
description-frequency: on-demand
user-invocable: true
version: 1.2.0
format: 2025-10-02
triggers:
  - "add tests for code that is already written"
  - "the implementation is in context while I write its tests"
  - "where did this expected value come from"
updated: 2026-12-12
status: ACTIVE
source: arxiv 2607.05139, arxiv 2607.22883 (oracle independence), arxiv 2602.07900 (agent tests), arxiv 2608.13077 (Coins), arxiv 2611.10837 (patch evidence audit), arxiv 2605.23772 (CLEVER audit)
---

# Test Oracle Independence

A provenance check on expected values, for tests written *after* the code they
check. It asks of every assertion where its expected value came from, and
accepts only answers that do not pass through the implementation under test.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

Two 2026 studies measured tests a model writes with the implementation in
context. In arxiv 2607.05139, tests generated after faulty code reached 14% fault-detection
effectiveness, against 25% for tests generated independently of that code. In
arxiv 2607.22883, buggy code in the prompt increased the tests that assert the
incorrect behaviour and suppressed the bug-finding ones; a specification
docstring in place of the code reduced the misguided tests and increased the
effective ones.

## Data classes touched

Reads project-internal source, plans and requirements; writes test files. No
sensitive class is read or surfaced. One boundary rule: in gate-enforced or
safety-critical test files (files the project's gate or policy protects, such
as safety, hook and chokepoint audit tests) an existing assertion is never
weakened or re-derived from current behaviour without the user's say.

## How

1. **Classify the order.** Tests written before the implementation exists (RED
   first) are independent by construction: go to step 6. Tests written after
   it: continue.
2. **Name the specification source** for the unit, in this order of preference:
   acceptance criteria in the project's plan, requirements or UAT documents;
   the issue or user request; a public contract (type signature plus docstring)
   written before the body or by someone else; a domain invariant (a
   mathematical identity, a protocol or file-format specification, a round-trip
   property).
   2a. **Check a given specification too.** One you did not write can be wrong:
   an audit of CLEVER, a Lean 4 benchmark, found arguably erroneous reference
   specifications in 80 of 161 entries (arxiv 2605.23772). Check each clause
   your tests rest on against its source (the request behind acceptance
   criteria or a docstring) and any step 3a trusted examples. A clause that
   contradicts either, or whose check you cannot finish (as in step 3a), goes
   to its owner (step 7) with the case; no test derives from it until the
   owner rules, though other clauses' tests may go ahead. Disagreement with
   the code never makes a clause doubtful (it is a step 7 finding), nor does
   having no source to check it against (say so and continue). A clause
   formalizing a defensible reading unlike yours is not wrong for that alone
   (in that audit, isomorphism-based scoring broke down on such differences);
   settle it with goal-ambiguity-gate.
3. **If there is none, write one before any test.** State the input domain,
   output contract, error cases and invariants as a docstring-level
   specification, from the requirement and the signature. Do not paraphrase the
   body. For public API, show the specification to the user (the plan owner)
   at the route's test approval step, if it has one (in
   gsd-skill-creator: the test-plan approval step of `gsd:add-tests`);
   where it has none, show it and continue. Until the user confirms a step 3
   specification, public API or not, label the tests derived from it as
   resting on an unconfirmed specification; approval at the route's step
   confirms it, agreement on examples (step 3a) does not.
   3a. **Check a specification you wrote against trusted examples.** A
   model-written specification can be wrong: in a study of formal
   specifications on HumanEval, specification generation remained a
   formidable challenge for LLMs (arxiv 2608.13077). Before you derive tests
   from a step 3 specification, take each example whose input and expected
   output come from the requirement, the issue, the user or a published
   source, never from the body or a run of the code, and check that the
   specification holds on it. If there is no such example, say so beside the
   specification, invent none, and continue under the unconfirmed label.
   Agreement supports the specification on those examples only. A disagreement, or a check you cannot finish (a proof that
   does not go through, a case too complex to work by hand), is ambiguous:
   the specification, the example or the check may be at fault. Do not bend
   the specification or the example until they agree; show the case to the
   user with the specification, and derive no test from the clause or the
   example in dispute until the user rules; tests from the rest may go ahead
   under the unconfirmed label.
4. **Derive expected values from that source only.**
   - Do not run the code to learn what to assert.
   - Do not copy constants, regexes or branch conditions out of the body.
   - Compute expected values by an independent route: by hand, from a reference
     formula, from a second method, or from a published example.
   - For the strongest separation, delegate test writing to a subagent whose
     brief holds the specification and the public signature and does not hold
     the body.
   - Assert only what the specification fixes, decided before the first run.
     Where it allows several valid results (an order, a format, another
     correct fix), assert what they all share: in program repair, added tests
     can expose missed faults while rejecting valid alternatives
     (arxiv 2611.10837). If a test fails and the specification also allows
     the code's result, it asserted more than the specification fixes: never
     loosen it yourself or call the code wrong; the specification's owner
     rules (step 7).
5. **Label what is not independent.** A test whose expected value came from
   running the code is a *characterization test*. It is legitimate as a
   refactoring guard. Name it so (`describe('characterization: …')`) and never
   count it as evidence that the behaviour is correct. Write one on purpose
   only when the user asked for behaviour to be pinned (see When to skip);
   otherwise the label is for a value whose source you could not name
   (default (a)), and it never stands in for steps 3 and 4.
6. **See each test fail once.** A test never seen red has not shown it can find
   a bug. Run it against a stub, against the pre-fix commit, or against a
   one-line mutant. When mutating, copy the file to a scratch directory first
   and restore from that copy; never `git checkout` a file that has
   uncommitted work.
   6a. **A test must assert.** A test that only prints runtime values has no
   expected value, so a wrong result cannot turn it red: it is a probe, not a
   check. In agent runs on SWE-bench Verified, agent-written test files held substantially
   more statements that print runtime values than assertions that check
   conditions (arxiv 2602.07900). Before you count a test as a check, find
   at least one assertion on a condition taken from the specification.
   Label a print-only file as a probe and keep it out of any claim that the
   work is verified. A printed value copied into an assertion is a
   characterization test (step 5). Do not count how many test files an
   agent wrote as evidence that its patch works; count assertions on
   specified conditions (step 4).
   6b. **Say what a pass is evidence for.** A test the fixer saw while revising
   the code is search feedback: passing it is expected. For a fix claim, name a
   check the fixer never saw (a held-back acceptance case, or step 4 tests by a
   subagent that saw neither the fix nor its runs) and report the two apart, or
   say the claim rests on search feedback. Red on the pre-fix commit shows the
   test reproduces the issue; red on a mutant of the patch shows it can reject
   a wrong fix; report which you have (each supports only its half). Where you
   cannot tell if the fix is right, report the claim as uncertain, not passed
   or failed. This changes the report, not which tests or gates run.
7. **On disagreement, do not edit the test toward the code.** A
   specification-derived test that fails is a finding: the code is wrong, the
   specification is, or the test overreached the specification (step 4). Take
   it to whoever owns the specification; for one you wrote in step 3, that is
   the user. Code and tests agreeing after you changed the test is not a
   resolution.

### Robustness rule

Judge by provenance, not by outcome. "All new tests pass on the first run" is
the expected result both when the code is right and when the tests were shaped
by the code, so on its own it carries no information.

## Confidence / failure model

This skill wraps an **LLM judgment** (which text counts as the specification,
and whether an expected value was derived independently), not a decidable
check. It lowers the rate of fault-replicating tests; it does not remove it,
and a specification can itself be wrong. Fail-closed defaults: (a) an expected
value whose provenance you cannot name is treated as characterization and
labelled; (b) a conflict between a specification-derived test and the code is
escalated, never settled by rewriting the assertion; (c) the boundary rule
under Data classes touched holds; (d) a step 3a dispute over a trusted example
goes to the user, with neither side edited before the user rules; (e) a test
with no assertion is a probe, never a check (step 6a); (f) a given clause that
fails or cannot finish the step 2a check goes to its owner; (g) a pass on tests
the fixer saw is search feedback, never proof of the fix (step 6b).

Step 3a draws on arxiv 2608.13077 (Coins), a Rocq based framework that checks
specifications through proof obligations on trusted test cases, on HumanEval
with human-written Rocq specifications: successful proofs provide reliable
evidence, proof failures are inherently ambiguous, and verification complexity
can obscure genuine differences in specification quality. Its abstract reports
no figures and no test of informal specifications or checks by hand; carrying
the asymmetry over to them, allowing that a trusted example may be at fault,
and the route to the user are this skill's own.

Step 6a draws on arxiv 2602.07900: 5,000 recorded runs by six LLMs on
SWE-bench Verified (mini-SWE-agent scaffold). For four models, against
baseline prompts, prompts that encourage or discourage new test files made
agents start or stop writing them as requested on 36.8%-93.2% of tasks;
resolved-task totals differed by 0-13 out of 500 per model, with no
statistically significant difference. Its abstract reports no test of
requiring an assertion or labelling probes; that rule, and reading this as
"a count of test files is not evidence", are this skill's own.

Step 2a draws on arxiv 2605.23772; step 6b and the step 4 valid-results rule
draw on arxiv 2611.10837, which codes 33 primary contributions; its central
distinction separates checks visible during repair search from evidence
reserved for final assessment, and its repository-level audits separate issue
reproduction from candidate-patch discrimination. Neither abstract tests steps
2a, 6b or the step 4 rule; their procedure, 2a on informal specifications
included, is this skill's own.

## When to skip

- RED-first TDD, where the test predates the implementation: skip steps 2
  to 5 only; steps 6 and 7 still apply (step 1).
- The user asked for golden or snapshot tests to pin behaviour before a
  refactor: write them, and label them characterization.
- Throwaway tests in a spike that will be deleted with it.

## Integration

- **test-generator** — owns structure, naming and categories of tests; this
  skill adds where expected values may come from. Use both.
- **execution-grounded-selection** — inputs may be generated from the
  candidates; expected outputs may not.
- **After-the-fact test generation** (a command that adds tests to a
  completed phase, an agent that fills validation gaps, a fixer's regression
  test beside its own patch, a plain "add tests for this function") — apply
  steps 2 to 7 to each generated test.
- **code-review** — ask of each assertion in agent-written tests: "which
  source does this expected value come from?" (robustness rule). One with no
  source but the body is characterization (default (a)): label it, or
  re-derive it under steps 2 to 7. Ask for the step 6 red run, the step 6a
  assertion and the step 6b split. In the boundary
  rule's files, report and change nothing without the user.
- **completion-claim-ledger** — a step 6b search-feedback pass supports
  only a claim on the named suite the fixer saw.
- **goal-ambiguity-gate** — if the specification in step 2 admits two readings,
  resolve that first; a test cannot be independent of an ambiguity.

## Project notes (gsd-skill-creator)

- The house pattern is TDD RED-GREEN; the after-the-fact routes of
  Integration are `gsd:add-tests` on a completed phase and
  `gsd-nyquist-auditor` filling validation gaps.
- The first specification source in step 2 is the acceptance criteria in the
  phase `PLAN.md`, `REQUIREMENTS.md` or UAT list.
- The gate-enforced test files of the boundary rule and fail-closed default
  (c) are `.college/tests/safety-critical.test.ts`, the hook tests under
  `.claude/hooks/`, and the audit tests that guard `src/` chokepoints.
