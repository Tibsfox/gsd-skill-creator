# Retrospective — v1.49.1139

## What Worked

- Five College rounds, each committed and each starting from the open list
  of the last, kept a 1,509-file change reviewable.
- Fact-checking with saved quotes and URLs, then checking every edit against
  the saved facts, caught errors that a second reading from memory would have
  repeated.
- One reviewer per lens found what the authors' own tests missed: a migrate
  that counted every verdict twice, and a College test that read almost none
  of the lists it was meant to check.
- Sending the fix commits back to the reviewers who raised the findings
  caught two defects the fixes introduced.

## What Could Be Better

- The scans and the self-improvement campaign sat unpushed for days, so this
  release's range is large and its content review had to sample.
- Some fact-check fixes on the website went beyond the College; the site is
  not in git, so those corrections live only in backups and on the server.
- The working tree held the operator's uncommitted dream-studio work through
  the gate runs, so CI on the pushed tip was the only fully clean check.
