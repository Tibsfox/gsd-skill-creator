# v1.49.1134 — Lessons

This ship promotes no new manifest lesson. It applies existing ones and records
process observations from the campaign and from the critique work that preceded
it.

## Applied (existing lessons)

- **No fabrication in the knowledge base.** Descriptions were written from the
  paper abstracts, and an independent pass checked every paper claim against
  the abstract and every relationship sentence against its target.
- **Author for coverage, then review for fidelity, as separate passes.** 43 of
  67 concepts changed as a result.
- **Never stage planning files; no co-author trailers.** All commits in the
  range follow the hook-enforced rules, with files staged by name.
- **Installing into the deployed tree waits for the operator.** The skills
  stayed in source until the operator said to deploy, and then went in one file
  at a time through the installer.
- **Never reverse a dependency edge** when adding reciprocal links; use a
  cross-reference.
- **A constraint that is only requested is not enforced.** The critique now
  counts a reply without a findings array, an unknown severity and a failed
  call as errors, where a missing key used to read as a pass.

## Process notes

- **Route second-opinion lists by department and assert exactly-once.**
- **Give a second reader control cases,** and tell it to read small comparison
  files whole.
- **Run the live critique before the last review on another model.**
- **Run the live gate on a fresh copy,** over the whole installed catalog. A
  mock run used to leave a status file that turned the next routing test into a
  cached pass; the ship review closed that in code (`40be11f6f`, `8c7793ecd`).
- **Put the harness-integrity test among the skill gates,** before the commit.
- **Decide the critique's scope beforehand.** It surfaces new warnings on the
  same text at every run.
- **Read every edited skill whole, as committed, after the last automated
  pass.**
- **Stage explicit paths** in a directory that holds untracked neighbours.
