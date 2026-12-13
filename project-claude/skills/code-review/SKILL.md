---
name: code-review
description: Reviews code for bugs, style, security, performance and maintainability, and checks the structure of an edit even when its tests pass. Use when asked to review a pull request or a diff, to assess code quality, or to look over an edit an agent made. Distinct from adversarial-pr-review (spec compliance, scope and import boundaries of a PR before merge) and test-oracle-independence (where the expected values in tests come from). Backed by NITR (arxiv 2603.27745). Triggers on a review request, a diff to assess and an agent-written edit whose tests are green.
version: 1.1.0
format: 2025-10-02
triggers:
  - reviewing PRs or checking code quality
  - looking over an agent-written edit whose tests pass
updated: 2026-12-12
status: ACTIVE
---

# Code Review

## Checklist

**Correctness:** Logic errors, edge cases, off-by-one, resource leaks, race conditions, error handling

**Security:** Input validation, injection (SQL/XSS), auth/authz, secrets exposure, CSRF

**Performance:** N+1 queries, redundant work, memory leaks, blocking I/O, missing indexes

**Maintainability:** Clear naming, single responsibility, DRY, test coverage

**Structure:** Dependency control and responsibility decomposition, checked even when every test passes (see Structure check below)

## Severity

| Level | Action |
|-------|--------|
| CRITICAL | Security/data-loss risk — must fix |
| MAJOR | Bug/performance — should fix |
| MINOR | Code smell — consider fixing |
| STYLE | Formatting — optional |

## Comment Format

```
### [SEVERITY] Brief description
**File:** path:line
**Issue:** What's wrong
**Suggestion:** Proposed fix
```

## Flag These

- `== true/false` → use boolean directly
- `catch(e) {}` → swallowed error
- Magic numbers → named constants
- Deep nesting → early returns
- Commented-out code → delete it

## Structure check

Passing tests show behaviour, not structure. In NITR (arxiv 2603.27745), 64/483 outcomes (13.3%) passed all functional tests yet failed the structural oracle. So never drop or soften a maintainability finding because the suite is green. Run this check on every edit that adds an import or grows a function, class, module or file. The paper found the hardest pressures were architectural rather than local edits, especially dependency control (4.3%) and responsibility decomposition (15.2%), so steps 1 and 2 check those two. Run it on an agent-authored edit too: under the paper's harness, agent-mode configurations raised average performance from 28.2% to 45.0% but did not eliminate these architectural failures.

1. **Dependency control.** List the import edges the diff adds, read-only. `<base>` is the branch the work started from (for a PR, its target branch). For uncommitted work, put `git diff --merge-base <base> -U0` in place of the first command of the pipeline below. It covers the commits since the merge base with `<base>` and the uncommitted changes to tracked files. Use `git diff HEAD -U0` only when no commits sit on top of `<base>`. Also read the new untracked files that `git status --porcelain` lists, since no diff shows them:
   ```bash
   git diff <base>...HEAD -U0 | grep -E '^\+\+\+ |^\+\s*(import|(pub )?use|from|export .* from)\b|^\+\s*\}\s*from\b|^\+.*\b(require|import)\('
   ```
   Each `+++ b/<path>` line names the importing file for the edges listed under it. Where an `import {` line has no target beside it, read the target from the following `} from` line.
   For each new edge, name the importing unit and the imported one, and ask three questions. Does it point against the codebase's layering (for example, library or core code importing CLI, UI or feature code)? Does it reach into another module's internals instead of its exported interface? Does it close a cycle? Any yes is a finding. Flag a crossing of a stated project boundary as well (here, the `src/` and `desktop/` import rules in CLAUDE.md). When this review runs as part of an adversarial-pr-review of a PR, record the crossing under that skill's §2.4 check and its Scope Compliance row "Import boundaries respected" instead, and do not report it twice.
2. **Responsibility decomposition.** For each function, class, module or file the edit grows, write its job in one sentence before the edit and one after. For a unit the edit creates, write one sentence for it. If the after-sentence, or the one sentence for a new unit, needs "and" to join an unrelated job, the new behaviour went into the wrong place. Flag it and name where it belongs (an existing unit that owns that job, or a new one).
3. **Review the sum.** For an edit made over several steps or commits, run steps 1 and 2 on the cumulative `<base>...HEAD` diff (plus any uncommitted work, as in step 1), not commit by commit. An edge or a second job can show only in the sum.
4. **Severity and output.** Report each finding in the comment format above. A structural finding is at least MINOR and is not downgraded because tests pass. It is MAJOR when the edge crosses a stated project boundary or closes a cycle. Where the repository already runs a structural check (a boundary test, a lint rule), run it and cite its output before relying on your own reading. Put the fix in **Suggestion:**; a review reports and does not rewrite the code.

## Confidence / failure model

What the paper measured. NITR embeds controlled probes in small, realistic multi-file codebases, each designed so that success depends primarily on one maintainability dimension. A hidden harness scores each edit with functional tests and a structural oracle for that dimension. It evaluated 23 coding configurations from the GPT, Claude, Gemini and Qwen families, in direct-inference and agent-based settings. The figures above come from that harness and those probes.

What it did not test. The import grep, the three questions per edge, the one-sentence job test, the cumulative-diff rule and the severity mapping are this skill's own procedure. They turn the two dimensions the paper names into review questions. The abstract does not define "dependency control" or "responsibility decomposition", and the abstract reports no test of whether a reviewer, human or agent, catches these failures with a checklist. Each probe targets one dimension; a real diff can touch several at once. The abstract reports only AI coding configurations on probes in small codebases, so applying this check to human-written edits, to full-size repositories and to every edit that adds an import or grows a unit is this skill's own extension. The check is a judgment: it can miss a problem or flag a deliberate design. When the intended layering is unclear, state your assumption in the finding instead of asserting a violation.
