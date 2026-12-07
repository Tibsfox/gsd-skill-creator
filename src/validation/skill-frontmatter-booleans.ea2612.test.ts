// === ea2612 c05-changelog-impact-3: lenient frontmatter booleans ===
//
// Spec: the Claude Code skills reference ("Frontmatter reference") says
// "Boolean fields accept yes, no, on, off, 1, and 0 in any letter case, in
// addition to true and false" (changelog 2.1.218). A SKILL.md that Claude Code
// loads must not be rejected by skill-creator's schemas. Values are emitted as
// real booleans.

import { describe, it, expect } from 'vitest';
import matter from 'gray-matter';
import { SkillInputSchema, SkillMetadataSchema } from './skill-validation.js';

const BOOLEAN_FIELDS = ['disable-model-invocation', 'user-invocable'] as const;

// [frontmatter value as it arrives after YAML parsing, expected boolean]
const ACCEPTED: Array<[string | number | boolean, boolean]> = [
  ['yes', true],
  ['Yes', true],
  ['YES', true],
  ['no', false],
  ['No', false],
  ['on', true],
  ['ON', true],
  ['off', false],
  ['Off', false],
  ['1', true],
  ['0', false],
  [1, true],
  [0, false],
  [true, true],
  [false, false],
];

const SCHEMAS = [
  ['SkillMetadataSchema', SkillMetadataSchema],
  ['SkillInputSchema', SkillInputSchema],
] as const;

describe('skill frontmatter booleans accept the Claude Code spellings', () => {
  for (const [schemaName, schema] of SCHEMAS) {
    for (const field of BOOLEAN_FIELDS) {
      it.each(ACCEPTED)(`${schemaName} ${field}: %j parses to %s`, (raw, expected) => {
        const r = schema.safeParse({ name: 'a', description: 'd', [field]: raw });
        expect(r.success).toBe(true);
        if (r.success) {
          expect((r.data as Record<string, unknown>)[field]).toBe(expected);
        }
      });

      it(`${schemaName} ${field}: still rejects a non-boolean word`, () => {
        const r = schema.safeParse({ name: 'a', description: 'd', [field]: 'maybe' });
        expect(r.success).toBe(false);
      });
    }
  }

  it('the finding case: user-invocable "no" succeeds with value false', () => {
    const r = SkillMetadataSchema.safeParse({ name: 'a', description: 'd', 'user-invocable': 'no' });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data['user-invocable']).toBe(false);
  });

  it('a SKILL.md with "disable-model-invocation: yes" read through gray-matter validates as true', () => {
    const md = [
      '---',
      'name: lenient-bools',
      'description: Use when checking lenient frontmatter booleans.',
      'disable-model-invocation: yes',
      'user-invocable: Off',
      '---',
      '',
      'Body.',
      '',
    ].join('\n');
    const parsed = matter(md);
    const r = SkillMetadataSchema.safeParse(parsed.data);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data['disable-model-invocation']).toBe(true);
      expect(r.data['user-invocable']).toBe(false);
    }
  });
});
