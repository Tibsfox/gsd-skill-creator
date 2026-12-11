# Retrospective — v1.49.1138

## What Worked

- Verdicts keyed by evidence: later dreams showed which findings had been
  judged and re-opened the ones whose evidence changed.
- Each experiment's pass and fail bars were written down before it ran.
- The range was read for private data before the first push, not after.

## What Could Be Better

- The dream-correctness reviewer reached the three newest commits and the
  cited hunks; the older phases were reviewed in the sessions that built
  them, not by this ship's panel.
- A clean-clone test run with a symlinked dependency tree hung before running
  a test, so CI on the pushed branch was the first clean-checkout run.
- The machine was under heavy load from other work for most of the ship,
  which slowed every test run.
- The portability lens of the review did not catch the two POSIX-only test
  assumptions; the Windows leg of CI did.
- The machine restarted while the CI fixes were being made. The ship resumed
  from the session transcript; nothing committed or pushed was lost.
