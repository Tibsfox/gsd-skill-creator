---
name: kp-content-validation
description: "Validates knowledge pack content against runtime schemas: .skillmeta against KnowledgePackSchema, modules against ModulesFileSchema, activities against PackActivitySchema. Reports per-file status for the optional vision, assessment and resource files. Use when validating pack content after generation."
metadata:
  extensions:
    gsd-skill-creator:
      triggers:
        intents:
          - "pack.*validat"
          - "schema.*check"
          - "pack.*verify"
          - "cross.*pack.*ref"
        files:
          - "src/knowledge/content-validator.ts"
          - "src/knowledge/__tests__/content-validator.test.ts"
        contexts:
          - "pack content validation"
          - "schema verification"
        threshold: 0.7
      token_budget: "1.0%"
      version: 1
      enabled: true
      plan_origin: "244-chipset-agent-definitions"
      phase_origin: "244"
---

# Content Validation

## Purpose

Validates generated pack content against the runtime schemas defined in src/knowledge/types.ts. This is the quality gate skill used by the KP-05 validator agent after each batch of packs is generated. It catches schema violations in .skillmeta, modules and activities, and a missing .skillmeta, before content reaches the review stage. Cross-pack references and learning outcome codes are not checked by the validator.

## Capabilities

What `validatePackContent` checks today:

- .skillmeta is present (the only required file) and passes KnowledgePackSchema via parseSkillmeta
- `*-modules.yaml`, when present, parses as YAML and passes ModulesFileSchema
- `*-activities.json`, when present, passes PackActivitySchema (per-entry) via loadActivities
- `*-vision.md`, `*-assessment.md` and `*-resources.md`, when present, are read and run through their lenient markdown parsers; a readable file is reported valid (no section, rubric-level or link checks)
- A missing optional file is reported as `exists: false, valid: null`, not as an error

Not implemented in the validator (check these separately, e.g. with registry.ts and dependency-resolver.ts): cross-pack pack_id references, learning outcome code uniqueness, link resolution, and batch validation across several packs. There is no CLI verb; call the function from code.

## Key Modules

| Module | Purpose |
|--------|---------|
| `src/knowledge/content-validator.ts` | Pack content validation engine |
| `src/knowledge/skillmeta-parser.ts` | .skillmeta YAML parsing with Zod validation |
| `src/knowledge/registry.ts` | Pack registry for cross-reference checking |
| `src/knowledge/dependency-resolver.ts` | Prerequisite chain validation with cycle detection |
| `src/knowledge/prerequisite-validator.ts` | Entry requirement checking |

## Usage Examples

**Validate a single pack:**
```typescript
import { validatePackContent } from './content-validator.js';

const report = await validatePackContent('/abs/path/to/src/knowledge/packs/math');
// report.packId: string | null (from .skillmeta)
// report.valid: boolean (false if .skillmeta is missing/invalid or any present file fails)
// report.errors: string[] (empty if valid)
// report.fileStatuses: { file, exists, valid: boolean | null, errors: string[] }[]
```

**Validate a batch:**
```
After Phase 245 completes, call validatePackContent once per generated pack directory
(e.g. packs/math, packs/science, packs/technology, packs/engineering, packs/physics).
Cross-pack references are not checked by the validator; resolve them against the registry separately.
```

## Dependencies

- Pack runtime API (src/knowledge/) -- all parsers and validators
- Registry with previously registered packs for cross-reference resolution

## Token Budget Rationale

1.0% budget reflects the validation module references and schema knowledge needed for comprehensive checking. The validator operates on the runtime API, not on raw content, keeping context requirements moderate.
