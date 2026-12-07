# gource-visualizer tests

These shell and bats tests are **manual**: no CI job, vitest project or release
gate runs them, so their current state is not known.

- `bash skills/gource-visualizer/tests/run-all.sh` runs the main scripts. It
  creates its fixture repositories under `/tmp` and removes them afterwards.
- `tests/bats/*.bats` need `bats`.
