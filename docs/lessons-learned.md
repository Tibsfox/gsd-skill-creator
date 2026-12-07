# GSD Skill Creator -- Lessons Learned

Living document indexing lessons learned across milestones. Each milestone's lessons follow NASA LLIS format adapted for the GSD ecosystem. Detailed lessons live in per-version release notes directories.

| Field | Value |
|-------|-------|
| Project | GSD Skill Creator |
| LLIS Category | Systems Engineering / Software Development |
| Last Updated | 2026-12-06 |
| Classification | Unclassified / Open |

---

## Early Milestones with a Standalone Lessons File

| Version | Name | Lessons |
|---------|------|---------|
| v1.40 | sc:learn Dogfood Mission | [LESSONS-LEARNED.md](release-notes/v1.40/LESSONS-LEARNED.md) |
| v1.39 | GSD-OS Bootstrap & READY Prompt | [LESSONS-LEARNED.md](release-notes/v1.39/LESSONS-LEARNED.md) |
| v1.33 | GSD OpenStack Cloud Platform | [LESSONS-LEARNED.md](release-notes/v1.33/LESSONS-LEARNED.md) |

The table above is a sample. Eighteen releases between v1.33 and v1.49.14 kept their lessons in a standalone `docs/release-notes/<version>/LESSONS-LEARNED.md` (`git ls-files 'docs/release-notes/*/LESSONS-LEARNED.md'` lists them). Nearly every release now records its lessons in `docs/release-notes/<version>/chapter/04-lessons.md`. The **Lessons** column of the [Release History](RELEASE-HISTORY.md) counts them per release, and its `[l]` link opens each chapter; that table is the current index.
