# v1.49.1133 — Retrospective

## What went right

- **The pipeline was a rerun with three targeted changes:** embedded triage
  input, a second-opinion pass for every pool, and a hand merge of same-idea
  admissions.
- **Clean triage reads.** Forty agents, one tool call each, no read-checker
  flags. The measurement September left owed is settled.
- **Curation against the real files.** 61 first-pass proposals became 27
  concepts; 37 more came from the second opinion.
- **Deterministic generation.** One generator run wrote all 64 concepts.
- **No concept was withdrawn.** The fact-check corrected 45 of 64 and found
  five P1 errors, all in try-sessions or a description, which were fixed.
- **The staging guard was checked by effect.** A sandbox ran each labelled
  line and recorded what was staged, so the hook was measured against what
  happens and not against how a line looks.

## What went well in process

- **Independent review at each step.** The fact-check, the back-link review,
  two rounds of skill review on a different model, and repeated rounds of hook
  review were each done by a reader who had not written the text.
- **Hook changes waited for the operator, with one exception.** The rewrite,
  its install, the tightening after approval, the version stamp and the
  review fixes were the operator's choices. The fifth review fix
  (`66e299053`) was made without a fresh decision, and the operator kept it
  afterwards. The timeout setting was left alone.
- **A whole-file read after the last skill review** found two ambiguous
  step-1 sentences, which were fixed.
- **Every commit was gated,** with files staged by name, no planning files and
  no co-author trailers.

## What to watch

- **The second-opinion concepts rest on thin judgement.** 37 of the 64 were
  each admitted by one reviewer.
- **543 triage drops and four adjacent papers were read once,** by the smaller
  model tier.
- **First-pass proposals halved** at the same keep rate, cause untested.
- **The skills did not pass their full gate.** The LLM critique was
  rate-limited, and the skills are not published.
- **The hook's tests run only locally,** and a timed-out hook does not block.
- **The hook has known gaps,** recorded by class and never used. Six of
  eight review rounds found a way past it before the push; each was fixed,
  and rounds six and eight found no blocker.
- **Paper claims rest on abstracts.** The paper bodies were not read.
