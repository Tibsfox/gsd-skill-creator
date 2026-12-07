# infra/tests

Shell test suites for the scripts under `infra/`, with fixtures in `fixtures/`.

These tests are **manual**: no CI job, vitest project or release gate runs them,
so their current state is not known. Run one from the repository root:

```bash
bash infra/tests/test-alert-rules.sh
```

The live (non-dry-run) path of `infra/scripts/deploy-mods.sh` is covered by the
vitest test `tests/infra/deploy-mods-live.ea2612.test.ts`, which runs in the
root project.
