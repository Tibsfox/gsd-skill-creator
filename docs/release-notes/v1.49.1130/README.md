---
title: "v1.49.1130 — The July-2026 arXiv College Campaign"
version: v1.49.1130
date: 2026-11-27
summary: >
  v1.49.1130 ships the July-2026 arXiv College campaign: 57 teaching concepts
  in seven departments, each grounded in an arXiv paper published in July 2026
  and independently fact-checked against its abstract, plus 57 reciprocal
  back-links from existing concepts. It also fixes the arXiv scanner so it can
  reach a month that is no longer among the newest listings, forges 5 skills
  from the new concepts and refines 2 existing skills. It clears 24 dependency
  advisories and two build breaks that had built up since the previous CI run.
tags: [dev-line, college, arxiv, skills, scan-arxiv, ci, dependencies]
---

# v1.49.1130 — The July-2026 arXiv College Campaign

**Shipped:** 2026-11-27
**Branch:** dev → main
**Type:** dev-line engineering ship (not a NASA degree)

This release adds 57 College concepts drawn from the July-2026 arXiv month,
links them into the existing concept graph, and turns six of them into skill
guidance.

## Summary

v1.49.1130 is a dev-line ship: 15 commits ahead of the v1.49.1129 tag
(`41a2922e6`), not counting the release-notes and release commits; 197 files
changed, +7,012 / −295 outside the release notes, with 161 of those files under
`.college/departments/`.

Its content is the July-2026 arXiv College campaign. The month was fetched and
ranked, triaged strictly, curated adversarially against the concepts already in
the College, authored, and then fact-checked by reviewers who had not written
the text. The result is **57 new concepts in seven departments**. That is about
a quarter of June's 219, and the lower number is deliberate: the departments
were crowded after June, so the curators were told to refute each proposal
after opening the concept files of its nearest neighbours.

Four smaller pieces ship with it:

- a fix to the arXiv fetcher, without which a scan of an older month returned
  nothing for the large categories;
- 57 reciprocal back-links, one from an existing concept to each new one;
- 5 skills forged from the new concepts, and 2 existing skills refined;
- CI maintenance: 24 dependency advisories cleared and two build breaks fixed,
  all three caused by changes outside the repository since the last CI run.

## Mission Overview

The College is skill-creator's teaching layer: departments of concepts that map
research ideas onto a navigable structure. The `scan-arxiv` pipeline reads a
month of arXiv and funnels candidates toward concepts.

July was scanned on 2026-11-27, four months after the fact, and that exposed a
defect. The fetcher listed each category newest-first and filtered to the
target month afterwards. arXiv refuses to page past 10,000 results, so for
large categories the listing stopped before it reached July and the scan came
back empty. The fix is described under Key Features.

The campaign used three pools so that the teaching departments were ranked on
their own terms and not against the agent literature:

| Pool | Fetched (deduplicated) | Triaged | Proposed | Shipped |
|---|---|---|---|---|
| Agent and AI (13 categories) | 10,238 | 600 | 72 | 34 |
| Mathematics, statistics, logic, control (17 categories) | 5,891 | 360 | 29 | 18 |
| Electronics (7 categories) | 2,349 | 240 | 1 | 5 |

The strict first triage proposed 1 concept from 180 mathematics papers and 1
from 240 electronics papers. A teaching department needs the classic idea a
paper is centred on, even when the paper itself is incremental, so a
second-opinion pass re-read the papers the triage had marked adjacent and kept
7 of 72 for mathematics and 5 of 63 for electronics. Those 12 were challenged
again for admission during the fact-check and kept.

Authoring agents returned content only. A deterministic generator wrote the
concept files, try-sessions, barrels, cohort tests and `DEPARTMENT.md` rows, so
ids, prefixes and exports cannot drift between agents.

## Key Features

### College: 57 concepts from July 2026

| Department | New | Form |
|---|---|---|
| agent-systems | 31 | description and relationships |
| ai-computation | 2 | description and relationships |
| data-science | 7 | three language panels and a try-session |
| mathematics | 7 | three language panels and a try-session |
| logic | 3 | three language panels and a try-session |
| adaptive-systems | 2 | three language panels and a try-session |
| electronics | 5 | description and relationships, one per wing |

- **agent-systems (31):** Agentic Code Generation 9, Agent Memory 6,
  Integration & Evaluation 6, Multi-Agent Orchestration 5, Security &
  Governance 5.
- **One T1 concept:** `agent-relay-information-bottleneck` (arXiv 2607.16133),
  a criterion for when isolated agent contexts joined by bounded relays beat a
  single shared context. The other 56 are T2.
- **ai-computation (2):** `ai-computation-narrative-framing-priors`,
  `ai-computation-recall-controlled-abort-cascade`.
- **data-science (7, all Statistical Inference):** invalid-instrument plurality
  identification, decision-induced uncertainty measures, the Jeffreys
  approximate Bayes factor, martingale posterior predictive resampling, robust
  Bayes contamination inference, causal SDE sigma-separation, Monte Carlo test
  validity.
- **mathematics (7):** combinatorial discrepancy, Riemannian active subspaces,
  contracting transport maps, ultradiscretisation and cellular automata,
  polynomial spectral projectors, the Perron-Frobenius semigroup of a flow,
  entropic curvature and displacement convexity.
- **logic (3):** justification logic, local completeness in abstract
  interpretation, algorithmic information conservation.
- **adaptive-systems (2):** stochastic behavioral predictive control,
  tool-reliance bistability.
- **electronics (5):** digital predistortion for power-amplifier linearization,
  the Haus-Adler noise measure, energy-recovery reversible logic,
  region-of-attraction estimation, the breakdown-voltage and cutoff-frequency
  limit.
- The 19 concepts in the four panel departments each carry Python and C++
  panels, a third panel (Lisp in mathematics and adaptive-systems, Unison in
  data-science and logic) and a try-session of 6 or 7 steps.
- Each of the seven departments gained a cohort test
  (`july-2026-arxiv-concepts.test.ts`), barrel exports and `DEPARTMENT.md`
  rows in the same commit as its concepts.

### College: fact-check and second look

- **Independent fact-check of all 57.** Reviewers checked every paper claim
  against the abstract, every relationship sentence against the target concept
  file, and textbook statements for correctness, and reworked every try-session
  example. 25 concepts were clean and 32 were edited.
- **No fabricated paper claim was found.** The one serious finding was a false
  textbook generalisation in a try-session hint, which was corrected. Of
  the other 60 findings, 51 were medium-priority, and most of those were
  sentences that mischaracterised a related existing concept; they were
  rewritten after reading that concept's file.
- **A deterministic check** confirmed that every number in the 33 descriptions
  written from abstracts alone appears in the cited abstract.
- **Second look at the 12 rescued concepts.** After the campaign, the 7
  mathematics and 5 electronics concepts admitted on a second opinion were read
  again in full. All 12 paper ids resolve on the live arXiv API with titles and
  abstracts identical to the stored ones; every worked number in the 7
  mathematics try-sessions was recomputed; a keyword scan of the 1,229 other
  concept files found no concept on the same idea; all 42 relationship
  sentences are consistent with their targets. No defect was found and no file
  was changed. This look was done by the assistant, not by a domain expert.

### College: 57 reciprocal back-links

- One edge per new concept, from its first pre-July relationship target back to
  it: 51 `cross-reference` and 6 `analogy`. A `dependency` is never reversed,
  because that would create a two-concept cycle.
- 49 existing concept files across the seven departments gained the edges, and
  10 cohort-test resolution registries gained 26 imports so that the new
  targets resolve.
- An independent reviewer read all 57 sentences against both concept files and
  flagged 15. 13 were replaced; 2 were kept because they restate standard
  results that are already in the fact-checked forward sentences.

### Skills: 5 forged, 2 refined

| Source concept | Outcome |
|---|---|
| `agent-generated-test-oracle-independence` | new skill `test-oracle-independence` |
| `agent-relay-information-bottleneck` | new skill `relay-sufficiency-gate` |
| `agent-cue-anchored-memory-delivery` | new skill `cue-anchored-memory` |
| `agent-skill-name-hallucination-squatting` | new skill `skill-name-provenance-check` |
| `agent-skill-composition-safety-fuzzing` | new skill `skill-coload-plan-diff` |
| `agent-underspecification-semantic-collapse` | folded into `goal-ambiguity-gate` 1.1.0 and `execution-grounded-selection` 1.0.1 |

- Each new skill lives in `project-claude/skills/<name>/` as a `SKILL.md` and
  a `triggering.test.md` fixture in the four-section form the validator
  requires.
- The sixth candidate was folded into two existing skills because a separate
  skill would fire at the same moment as `goal-ambiguity-gate`.
- **What was run:** the strict frontmatter doctor (0 findings), `validate`
  (exit 0 for all 7), `detect-conflicts` at the default threshold (none for
  the 5 new skills), and one independent read-only review of all 7 files
  against their source concepts (6 should-fix and 8 minor findings, all
  addressed).
- **What was not run:** the LLM critique and test-triggering stages of
  `skill ship`. Every reviewer call was rate-limited on both attempts. The
  skills are not published to the external skills catalog.

### scan-arxiv: reaching an older month

- The fetcher now carries a `submittedDate` range in the query, so the listing
  starts at the target month. The cache key includes the window.
- A window whose total exceeds arXiv's 10,000-result cap is split in half.
- Paging continues while the reported total says more remain; an empty page is
  retried before it is believed and is never cached.
- A window that ends with fewer papers than the reported total is reported as
  incomplete.
- Every network request of a scan except the first waits the inter-request
  delay, including the first page of the next category. Pages served from the
  cache do not wait.
- A page is cached only when it is full or carries everything the feed says is
  left, so neither an empty nor a short page can be replayed from the cache.
- Live result for July over the 13 agent categories: 14,458 papers fetched,
  10,238 after deduplication, no incomplete window. That run predates the last
  two changes above, which came out of the ship review.
- 7 new unit tests (17 in the file): 4 with the window fix, 3 with the review
  fixes.

### Smaller fixes

- An unescaped apostrophe had made one electronics signal-conditioning concept
  a syntax error, so its wing barrel could not be imported. Nothing flagged it,
  because no test imported the barrel and `.college` sits outside the
  TypeScript project. Found while building the concept inventory; fixed.
- A College observation-buffer test built a path with forward-slash string
  operations and failed only on Windows. It now uses separator-agnostic joins.

## CI maintenance

The first CI run for this release was also the first since v1.49.1129 shipped,
four months earlier. Four jobs failed, none of them because of the campaign's
changes. On the release diff itself the macOS test leg passed, and the Windows
leg failed on one timing test in the cache preloader. Three things outside the
repository had changed, and each is fixed here.

- **24 dependency advisories** (2 critical, 13 high, 8 moderate, 1 low) failed
  the security audit. `npm audit fix` without `--force` clears all 24 and
  changes only the lockfile: 43 packages change, 12 are added and 1 is removed.
  The direct dependencies that move are zod (4.3.6 to 4.6.7), vitest (4.1.8 to
  4.1.12), the MCP SDK (1.29.0 to 1.32.2), js-yaml, mysql2, nanoid, basic-ftp
  and fast-xml-parser.
- **The build no longer needs an optional package.** `tsc` failed on Linux
  because npm now drops `@huggingface/transformers` there: the
  `onnxruntime-node` 1.20.1 pinned under it downloads a GPU binary at install
  time, and that download now returns 404. The embedding service already falls
  back to the heuristic embedder when the package is missing, so a type shim is
  enough for the build to pass with or without it.
- **One Clippy lint.** The newer stable Rust toolchain on CI reports
  `needless_range_loop` in the memory-arena buddy allocator. The loop is now an
  iterator search with the same result.

The zod upgrade changes behaviour, and that needed a fix of its own. Under zod
4.3 an object schema accepted a missing key when the key was typed `z.any()`
or `z.unknown()`. From 4.6 the key has to be present unless it is optional.
16 keys in 15 schemas relied on the old behaviour: the den `busConfig` keys,
the kernel, port and debug-IPC message payloads, the tool-result content, and
the classification command fields. They are now marked optional, so they behave
as before, and a characterization test covers all 15 schemas. Only one existing
test had caught the change.

Three behaviours do change with the upgrade:

- The MCP agent bridge builds required tool parameters as `z.unknown()`. A
  call that omits a required parameter is now rejected by validation; before,
  the handler ran with the parameter undefined. The required parameters are
  `topic`, `name` and `domain` of the scout server.
- `z.string().datetime()` no longer accepts a timestamp without seconds, such
  as `2026-01-01T00:00Z`. 19 schema fields use it. No tracked data file has the
  shorter form, and none was found in the local data stores that were searched.
  A value in the shorter form from a hand-written file or another tool would
  now be rejected.
- js-yaml 4.3 reads `1_000` as a string where 4.1 read the number 1000. No
  tracked YAML file or frontmatter block has a value in that form.

## Ship review

Before the push, five independent read-only reviewers read the diff, one lens
each: correctness, scope and convention, test soundness, documentation
accuracy, and security. They ran as individual agents, and the orchestrating
session checked each finding against the source before acting on it. The scope
and security lenses were clean. There was no blocker or major finding. Six
minor findings were confirmed and fixed before the push:

- the fetcher sent the first request of each category without the
  inter-request delay;
- the fetcher cached a short page while results remained;
- the test named for the never-cache rule stayed green with the rule removed;
- the seven cohort tests never asserted how many concepts they cover;
- these notes said all 19 panel concepts carry a Lisp panel (10 carry Unison);
- these notes gave two concept ids without their department prefix.

One low-confidence finding was left as it is: the electronics cohort test
asserts only that `panels` is a Map, and the five new electronics concepts
carry no code panels.

The four CI-maintenance commits came after that review, so a sixth independent
read-only reviewer read them separately. It compared the old and new versions
of zod, js-yaml, fast-xml-parser and nanoid with probe scripts. The other
upgraded packages, among them the MCP SDK, mysql2 and basic-ftp, were not
probed and rest on the test suite. It confirmed that the new characterization
test fails without the fix. It found no
blocker or major problem. Its two minor observations, the required MCP
parameters and the js-yaml number form, are recorded above and need no code
change.

## Decisions Made

- **Take v1.49.1130 for this dev-line ship; renumber NASA obs#31 to
  v1.49.1131.** v1.49.1129's notes reserved v1.49.1130 for the next NASA degree
  (obs#31, a clone of degree 1.310). The operator directed shipping the July
  campaign as a version, so the NASA milestone moves forward one number, as it
  did when v1.49.1128 and v1.49.1129 took its slot.
- **Refute first.** Triage defaulted to drop and curators were required to open
  the source file of every close neighbour before admitting a proposal.
  Same-idea proposals were clustered into one concept citing both papers.
- **Rescue, then challenge the rescue.** The second-opinion pass had only one
  judge per concept, so the fact-check reviewers were given a "withdraw"
  verdict for those 12, and the 12 were read once more after the campaign.
- **Agents return content; a generator writes files.** This keeps ids, barrels
  and tests consistent across many authors.
- **Never reverse a dependency** when adding a back-link.
- **Fold a skill candidate into existing skills** when it would otherwise
  co-activate with one of them.

## Lessons Learned

- **A strict triage starves teaching departments.** Mathematics and electronics
  need the second-opinion pass. Budget for it at the start of a campaign.
- **Rebuild the concept inventory between generator runs**, or generate all
  specifications in one run. Otherwise a relationship to a concept written by
  the earlier run is dropped with only a warning.
- **Give reviewers the same fields the authors had.** The reviewers removed
  author names from six descriptions because their review files did not carry
  the author lists; the names were not shown to be wrong.
- **A silent empty result needs its own test.** The fetcher's end-of-listing
  handling swallowed the server error that marked the 10,000-result cap, so an
  older month looked like a month with no papers.
- **A lint that passes is not the validator.** A frontmatter value containing a
  colon followed by a space passed the frontmatter doctor and then failed
  `validate` as a YAML mapping error.
- **Run CI before starting the ship.** The lane had not run for four months, so
  three unrelated breaks surfaced at the last step of this release.
- **A security upgrade can change behaviour.** The suite caught the zod change
  in 1 of the 16 keys it affected. The other 15 were found by comparing the old
  and new versions directly.
- **A test must fail when its rule is removed.** The test named for the
  never-cache rule stayed green with the rule deleted. The replacement was
  checked by removing the guard and watching it fail.

## Surprises

- **The scanner could not see July.** The first scan returned nothing for
  cs.AI and cs.CL, each of which had more than 10,000 newer papers.
- **Triage proposed almost nothing for two departments:** 1 concept from 180
  mathematics papers and 1 from 240 electronics papers.
- **The only serious fact-check finding was a textbook statement,** not a paper
  claim. Grounding descriptions in abstracts held; the general statement
  written from memory in a hint did not.
- **A concept file was a syntax error** and no test or type-check had noticed.
- **The first CI run in four months failed in four jobs,** all for reasons
  outside the release: new advisories, a withdrawn binary download and a new
  Clippy lint.

## Retrospective

### What Worked

- **Curation against the real files.** Requiring curators to open neighbouring
  concept files cut 102 proposals to 45 (the other 12 concepts came from the
  second-opinion pass) and kept out near-duplicates, the weakest part of
  June's corpus.
- **Deterministic generation.** No barrel, id or cohort-test drift had to be
  repaired after authoring.
- **Independent review at each step.** The fact-check, the back-link review and
  the skill review were each done by a reader who had not written the text, and
  each found things to fix.

### What Could Be Better

- **The rescued concepts rest on thin judgement.** Each was admitted by one
  rescuer and kept by one reviewer. The second look found no defect, but it was
  not a domain expert's.
- **The skills did not pass their full gate.** The LLM stages of `skill ship`
  were rate-limited; a single independent review stood in for the critique.
- **Reviewers lacked author lists** and removed names they could not verify.
- **CI drift was found last.** Nothing had run the CI lanes since July, so the
  dependency and toolchain breaks were found only after the first push.

## Still Open (deferred, not ship blockers)

- **The LLM stages of `skill ship`** (critique and test-triggering) have not
  run for the 5 new and 2 refined skills.
- **Publishing the skills.** The 5 new skills are not in the external skills
  catalog, and its copy of `goal-ambiguity-gate` is older than 1.1.0.
- **Author names in six descriptions** (3 mathematics, 3 logic) were removed
  during review and have not been restored.
- **Expert review of the 12 rescued concepts.** Three of them also have display
  names that read like slugs; the best-known name for one is the Johnson limit.
- **Five skills named as neighbours are not in the repository.**
  `generative-skill-composition`, `skill-causal-curation`,
  `skill-injection-guardian`, `trajectory-escalation-router` and
  `typed-skill-graph-selection` are referred to by tracked skill files,
  including three of this release's, but their sources have never been
  committed. This predates the release.
- **The `onnxruntime-node` pin.** A fresh install on Linux x64 no longer gets
  `@huggingface/transformers`, because the GPU binary that the pinned 1.20.1
  downloads is gone. Embeddings then use the heuristic fallback. An existing
  install keeps the package. The choice between skipping the GPU download at
  install time and moving the pin has not been made.
- **`cue-anchored-memory` is a write-time rule.** Delivering a memory when its
  cue fires would need a hook; none was built.
- **NASA v1.49.1131 / obs#31:** the next NASA degree (a clone of 1.310,
  Earth-System-Science axis obs#31) is renumbered here and remains the next
  NASA milestone.
- **August-2026 arXiv scan:** the next monthly College campaign.

## Cross-References

- **Predecessor:** v1.49.1129, The June-2026 arXiv College Campaign (dev-line,
  tag `41a2922e6`). This ship repeats that pipeline for the next month with a
  stricter funnel.
- **NASA lineage:** v1.49.1127, TOPEX/Poseidon (NASA degree 1.310, obs#30). The
  reserved NASA obs#31 renumbers from v1.49.1130 to **v1.49.1131**.
- **Review material:** the per-pool review documents, the adjacent-reading list
  (528 papers judged relevant but not concept-worthy) and the pipeline scripts
  are kept in a gitignored funnel directory and are not part of the repository.

## Engine state

- **Predecessor milestone:** v1.49.1129 (tag `v1.49.1129` = `41a2922e6`,
  dev-line).
- **This ship:** v1.49.1130, dev-line engineering release. No NASA degree; the
  NASA degree stays 1.310, and the NASA, MUS, ELC and SPICE gate steps do not
  apply.
- **Counter-cadence:** untouched.
- **Next reserved:** v1.49.1131 (NASA obs#31, renumbered from v1.49.1130).

## File inventory

- **Scope:** 197 files changed, +7,012 / −295, outside the release notes. 161 under
  `.college/departments/` (agent-systems 63, mathematics 26, data-science 25,
  electronics 18, adaptive-systems 11, logic 10, ai-computation 8), 13 under
  `project-claude/skills/`, 2 under `src/scan-arxiv/`, 1 test under
  `src/observation/`, `docs/RELEASE-HISTORY.md`, and 19 for the CI maintenance
  (15 schema files, the type shim, the characterization test, the allocator and
  `package-lock.json`).
- **New College files:** 83, which is 57 concepts, 19 try-sessions and 7 cohort
  tests.
- **Commit shape:** 5 `feat`, 6 `fix`, 2 `test`, 1 `build`, 1 `chore`; 15
  commits from the v1.49.1129 tag, not counting the release-notes and release
  commits.
- **Verification:** `npx tsc --noEmit` clean. `npx vitest run .college`: 167
  files, 3,616 passed, 5 todo (160 files and 3,248 passed before the campaign).
  The College source-boundary audit passes over 1,859 files with 0 violations.
  The whole suite (`npx vitest run`) at `9837640da`, the last code commit: 2,092
  files passed and 8 skipped (2,100); 38,693 tests passed, 80 skipped, 7 todo
  (38,780); 0 failed. CI passed on the same commit in all eight jobs, including
  the Ubuntu, macOS and Windows test legs. A fresh clone with its own `npm ci`
  builds without the optional package and passes the security audit. The
  pre-tag gate runs the full suite again, with the LoaderContext and
  ProcessContext chokepoint audits and the adversarial ship-review attestation.
