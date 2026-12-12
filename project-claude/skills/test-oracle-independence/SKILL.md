---
name: test-oracle-independence
description: >
  Use when you are about to write tests for code that already exists,
  especially code you or another agent just wrote and that is sitting in your
  context. A test is an oracle only if it is independent of the code it
  checks; tests written with a faulty implementation in view
  repeat the fault in their assertions, so code and tests agree and are both
  wrong. Take every expected value from the specification (requirement,
  acceptance criteria, docstring contract, domain invariant), never from what
  the code currently returns; if no specification exists, write one first
  and check it on trusted examples; label any test that pins current
  behaviour as a characterization test; count a test only when it asserts.
  Distinct from test-generator (test structure and naming) and
  execution-grounded-selection (choosing among candidates by running them).
  Backed by arxiv 2607.05139, arxiv 2607.22883, arxiv 2602.07900 and
  arxiv 2608.13077. Triggers on writing tests
  after the implementation and on reviewing agent-written tests.
description-frequency: on-demand
user-invocable: true
version: 1.1.0
format: 2025-10-02
triggers:
  - "add tests for code that is already written"
  - "the implementation is in context while I write its tests"
  - "where did this expected value come from"
updated: 2026-12-11
status: ACTIVE
source: arxiv 2607.05139, arxiv 2607.22883 (generated-test oracle independence), arxiv 2602.07900 (agent-written tests in issue resolution), arxiv 2608.13077 (Coins, test-case-based specification evaluation)
---

# Test Oracle Independence

A provenance check on expected values. It runs when tests are written *after*
the code they check. It asks one question of every assertion — where did the
expected value come from? — and accepts only answers that do not pass through
the implementation under test.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

A test earns the name oracle by being able to disagree with the code. Two 2026
studies measured what happens when a model writes tests with the implementation
in its context. In the first (arxiv 2607.05139), tests generated after faulty
code reached 14% fault-detection effectiveness, against 25% for tests
generated independently of that code. In the second (arxiv 2607.22883), buggy code in the
prompt increased the tests that assert the incorrect behaviour and suppressed
the bug-finding ones; replacing the code in the prompt with a specification
docstring reduced the misguided tests and increased the effective ones.

Where the house pattern is TDD RED-GREEN, the test exists before the code and
independence comes for free. The exposure is everything that runs the other
way round: a command that adds tests to a completed phase, an agent that fills
validation gaps after the fact, a fixer that adds a regression test beside its
own patch, or a plain "add tests for this function". In each of those the body
is in context when the assertions are written.

## Data classes touched

Reads project-internal source, plans and requirements; writes test files. No
sensitive class is read or surfaced. One boundary rule: in gate-enforced or
safety-critical test files (files the project's gate or policy protects, such
as safety tests, hook tests and the audit tests that guard code chokepoints;
gsd-skill-creator's are listed in the project notes) an existing assertion is
never weakened or re-derived from current behaviour without the user's say.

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
3. **If there is none, write one before any test.** State the input domain,
   output contract, error cases and invariants as a docstring-level
   specification, from the requirement and the signature. Do not paraphrase the
   body. For public API, show the specification to the user (the plan owner)
   at the route's test approval step, if it has one (in
   gsd-skill-creator: the test-plan approval step of `gsd:add-tests`).
   Where it has none, show it and continue, and label the tests derived
   from it as resting on an unconfirmed specification until the user
   confirms it.
   3a. **Check a specification you wrote against trusted examples.** A
   model-written specification can be wrong: in a study of formal
   specifications on HumanEval, specification generation remained a
   formidable challenge for LLMs (arxiv 2608.13077). Before you derive tests
   from a step 3 specification, take each example whose input and expected
   output come from the requirement, the issue, the user or a published
   source, never from the body or a run of the code, and check that the
   specification holds on it. If there is no such example, say so beside the
   specification, invent none, and continue under the unconfirmed label of
   step 3. Agreement supports the specification on those
   examples only. A disagreement, or a check you cannot finish (a proof that
   does not go through, a case too complex to work by hand), is ambiguous:
   the specification, the example or the check may be at fault. Do not bend
   the specification or the example until they agree; show the case to the
   user with the specification, and derive no test from the clause or the
   example in dispute until the user rules. Tests from the rest of the
   specification may go ahead under the unconfirmed label of step 3.
   In this step the unconfirmed label applies to any step 3 specification
   the user has not confirmed, public API or not: label the tests derived
   from it as resting on an unconfirmed specification. A specification the
   user approved at the route's test approval step is confirmed. Agreement
   on examples does not lift the label; only the user's confirmation does.
4. **Derive expected values from that source only.**
   - Do not run the code to learn what to assert.
   - Do not copy constants, regexes or branch conditions out of the body.
   - Compute expected values by an independent route: by hand, from a reference
     formula, from a second method, or from a published example.
   - For the strongest separation, delegate test writing to a subagent whose
     brief holds the specification and the public signature and does not hold
     the body.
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
   check. In agent
   runs on SWE-bench Verified, agent-written test files held substantially
   more statements that print runtime values than assertions that check
   conditions (arxiv 2602.07900). Before you count a test as a check, find
   at least one assertion on a condition taken from the specification.
   Label a print-only file as a probe and keep it out of any claim that the
   work is verified. A printed value copied into an assertion is a
   characterization test (step 5). Do not count how many test files an
   agent wrote as evidence that its patch works; count the assertions whose
   expected value comes from the specification (step 4).
7. **On disagreement, do not edit the test toward the code.** A
   specification-derived test that fails is a finding: the code is wrong, or
   the specification is. Take it to whoever owns the specification; for one
   you wrote in step 3, that is the user. Code and
   tests agreeing after you changed the test is not a resolution.

### Robustness rule

Judge by provenance, not by outcome. "All new tests pass on the first run" is
the expected result both when the code is right and when the tests were shaped
by the code, so on its own it carries no information. The check is whether you
can name, for each expected value, a source that is not the body.

## Confidence / failure model

This skill wraps an **LLM judgment** (which text counts as the specification,
and whether an expected value was derived independently), not a decidable
check. It lowers the rate of fault-replicating tests; it does not remove it,
and a specification can itself be wrong. Fail-closed defaults: (a) an expected
value whose provenance you cannot name is treated as characterization and
labelled; (b) a conflict between a specification-derived test and the code is
escalated, never settled by rewriting the assertion; (c) in the gate-enforced
or safety-critical test files named under Data classes touched, nothing is
weakened without the user; (d) a trusted example that a specification you
wrote fails, or cannot be shown to meet, goes to the user, and neither side is
edited to make them agree before the user rules (step 3a); (e) a test with no
assertion is a probe, never a check (step 6a).

Step 3a draws on arxiv 2608.13077 (Coins), a Rocq based framework that
assesses specification quality by instantiating specifications on trusted
test cases and generating concrete proof obligations, in a study on HumanEval
with human-written Rocq specifications. Its design aligns with the
asymmetric nature of formal reasoning, where successful proofs provide
reliable evidence while proof failures are inherently ambiguous; its results
show that verification complexity can obscure genuine differences in
specification quality. The abstract reports no figures, and no test of
informal docstring specifications or of checks by hand; carrying the asymmetry
over to them, treating a plain disagreement as ambiguous, allowing that a
trusted example may be at fault, and taking a failed check to the user are
this skill's own procedure.

Step 6a draws on arxiv 2602.07900, which analysed 5,000 recorded runs by six
LLMs on SWE-bench Verified with the mini-SWE-agent scaffold. Test-writing
frequency varies widely across models and, within a model, differs less
between resolved and unresolved tasks. For four models, revised prompts that
encourage or discourage new test files were compared with baseline prompts;
agents started or stopped writing test files as requested on 36.8%-93.2% of
tasks, and resolved-task totals differed by 0-13 out of 500 per model, with
no statistically significant difference, while API calls or token use
differed substantially for three models. The abstract reports no test of
whether requiring an assertion or labelling probes changes outcomes;
that rule, and reading its result as "a count of test files is not
evidence", are this skill's own.

## When to skip

- RED-first TDD, where the test predates the implementation: skip steps 2
  to 5 only; steps 6 and 7 still apply (step 1).
- The user asked for golden or snapshot tests to pin behaviour before a
  refactor: write them, and label them characterization.
- Throwaway tests in a spike that will be deleted with it.

## Integration

- **test-generator** — owns structure, naming and categories of tests. This
  skill adds the one thing it does not cover: where expected values may come
  from. Use both.
- **execution-grounded-selection** — runs candidates and clusters them by
  behaviour. Inputs may be generated from the candidates; expected outputs may
  not, for the reason above.
- **After-the-fact test generation** (a command or agent that adds tests to
  finished work or fills validation gaps) — apply steps 2 to 7 to each
  generated test.
- **code-review** — one extra review question for agent-written tests: "which
  source does this expected value come from?" Ask it of each assertion, as
  in the robustness rule. A value with no source but the body is
  characterization (default (a)): label it so, or re-derive it under steps 2
  to 7. Ask for the step 6 evidence that the test was seen red and for the
  step 6a assertion; a file that only prints values is a probe. In the
  gate-enforced files under Data classes touched, report and change nothing
  without the user.
- **goal-ambiguity-gate** — if the specification in step 2 admits two readings,
  resolve that first; a test cannot be independent of an ambiguity.

## Project notes (gsd-skill-creator)

- The house pattern is TDD RED-GREEN. The after-the-fact exposure is
  `gsd:add-tests` on a completed phase and `gsd-nyquist-auditor` filling
  validation gaps; apply steps 2 to 7 to each test they generate.
- The first specification source in step 2 is the acceptance criteria in the
  phase `PLAN.md`, `REQUIREMENTS.md` or UAT list.
- The gate-enforced test files of the boundary rule and fail-closed default
  (c) are `.college/tests/safety-critical.test.ts`, the hook tests under
  `.claude/hooks/`, and the audit tests that guard `src/` chokepoints.
