/**
 * Tests for the static source reader the CollegeLoader uses in place of
 * running concept and try-session modules. Expected values follow
 * JavaScript's own reading of the same source text.
 */

import { describe, it, expect } from 'vitest';
import {
  objectProps,
  readConceptSource,
  readStringExpr,
  readStringLiteral,
  readTrySessionSource,
  stringConstResolver,
} from './source-reader.js';

/** Read the string expression that starts at the first occurrence of 'marker' + length. */
function readAfter(src: string, marker: string, resolve?: (e: string) => string | undefined) {
  return readStringExpr(src, src.indexOf(marker) + marker.length, resolve);
}

describe('readStringLiteral / readStringExpr', () => {
  it('reads all three quote styles and their escapes as JavaScript does', () => {
    expect(readStringLiteral("'it\\'s'", 0)?.value).toBe("it's");
    expect(readStringLiteral('"say \\"hi\\""', 0)?.value).toBe('say "hi"');
    expect(readStringLiteral("'a\\nb\\tc\\\\d'", 0)?.value).toBe('a\nb\tc\\d');
    expect(readStringLiteral("'\\u00e9\\x41\\u{1F600}'", 0)?.value).toBe('éA\u{1F600}');
    expect(readStringLiteral('`line one\nline two`', 0)?.value).toBe('line one\nline two');
  });

  it('keeps braces, slashes and the other quote kinds inside a string as text', () => {
    expect(readStringLiteral("'{ // not a comment } \"x\" `y`'", 0)?.value).toBe(
      '{ // not a comment } "x" `y`',
    );
  });

  it('rejects an unterminated or multi-line quoted string', () => {
    expect(readStringLiteral("'abc", 0)).toBeUndefined();
    expect(readStringLiteral("'ab\ncd'", 0)).toBeUndefined();
    expect(readStringLiteral('abc', 0)).toBeUndefined();
  });

  it('joins + concatenation across lines and comments', () => {
    const src = "x: 'one ' +\n  // a comment with 'quotes'\n  \"two \" + /* block */ `three`,";
    const read = readAfter(src, 'x: ');
    expect(read?.value).toBe('one two three');
    expect(src.slice(read!.end)).toBe(',');
  });

  it('gives up on concatenation with a non-string operand', () => {
    expect(readAfter("x: 'a' + name,", 'x: ')).toBeUndefined();
  });

  it('resolves template substitutions through the resolver, braces and all', () => {
    const src = 'x: `see ${SOURCE} and ${fn({ a: 1 })} end`';
    const resolve = (e: string) => (e === 'SOURCE' ? 'Smith 2020' : undefined);
    const read = readAfter(src, 'x: ', resolve);
    expect(read?.value).toBe('see Smith 2020 and  end');
    expect(read?.approximate).toBe(true);
    expect(readAfter('x: `${SOURCE}`', 'x: ', resolve)).toEqual({
      value: 'Smith 2020',
      end: 'x: `${SOURCE}`'.length,
    });
  });

  it('reads a template with substitutions as undefined when there is no resolver', () => {
    expect(readAfter('x: `a ${b} c`', 'x: ')).toBeUndefined();
    expect(readAfter('x: `no substitutions`', 'x: ')?.value).toBe('no substitutions');
  });
});

describe('stringConstResolver', () => {
  it('resolves top-level string constants, concatenated or exported, and nothing else', () => {
    const src = [
      "const A = 'alpha';",
      "export const B: string = 'be' + 'ta';",
      'const C = makeText();',
      'const D = 42;',
    ].join('\n');
    const resolve = stringConstResolver(src);
    expect(resolve('A')).toBe('alpha');
    expect(resolve('B')).toBe('beta');
    expect(resolve('C')).toBeUndefined();
    expect(resolve('D')).toBeUndefined();
    expect(resolve('A + B')).toBeUndefined();
  });
});

describe('objectProps', () => {
  it('maps top-level keys only, including quoted and shorthand keys', () => {
    const src = "{ id: 'x', 'quoted-key': 1, steps, nested: { inner: '}' }, after: 2 }";
    const props = objectProps(src, 0);
    expect([...props.keys()]).toEqual(['id', 'quoted-key', 'steps', 'nested', 'after']);
    expect(src.slice(props.get('id')!, props.get('id')! + 3)).toBe("'x'");
    expect(src.slice(props.get('steps')!, props.get('steps')! + 5)).toBe('steps');
    expect(src[props.get('after')!]).toBe('2');
  });
});

const conceptModule = [
  "import type { RosettaConcept } from '../../rosetta-core/types.js';",
  "const SOURCE = 'Smith (2020)';",
  '// id: \'commented-out\'',
  "export const helper = { id: 'not-the-concept', relationships: [] };",
  'export const ratios: RosettaConcept = {',
  "  id: 'math-ratios',",
  '  name: "Ratios & Rates",',
  "  domain: 'mathematics',",
  "  description: 'A ratio compares two quantities. ' +",
  '    `After ${SOURCE}.`,',
  '  panels: new Map([',
  "    ['python', { panelId: 'python', explanation: 'Use fractions.Fraction.', code: 'Fraction(3, 4)' }],",
  "    ['natural', { panelId: 'natural', explanation: 'Three to four.' }],",
  '  ]),',
  '  relationships: [',
  "    { type: 'dependency', targetId: 'math-fractions', description: 'A ratio is a fraction' },",
  "    { type: 'analogy', targetId: 'cook-ratios', description: \"Baker's ratios\" },",
  '  ],',
  '  complexPlanePosition: { real: 0.5, imaginary: 0.2, magnitude: Math.sqrt(0.29), angle: Math.atan2(0.2, 0.5) },',
  '};',
].join('\n');

describe('readConceptSource', () => {
  it('reads the RosettaConcept export, not an earlier object with an id', () => {
    const c = readConceptSource(conceptModule);
    expect(c).not.toBeNull();
    expect(c!.id).toBe('math-ratios');
    expect(c!.name).toBe('Ratios & Rates');
    expect(c!.domain).toBe('mathematics');
    expect(c!.description).toBe('A ratio compares two quantities. After Smith (2020).');
    expect(c!.approximateFields).toEqual([]);
  });

  it('reads panels and relationships in order', () => {
    const c = readConceptSource(conceptModule)!;
    expect([...c.panels.entries()]).toEqual([
      ['python', { panelId: 'python', explanation: 'Use fractions.Fraction.', code: 'Fraction(3, 4)' }],
      ['natural', { panelId: 'natural', explanation: 'Three to four.' }],
    ]);
    expect(c.relationships).toEqual([
      { type: 'dependency', targetId: 'math-fractions', description: 'A ratio is a fraction' },
      { type: 'analogy', targetId: 'cook-ratios', description: "Baker's ratios" },
    ]);
  });

  it('marks a description that interpolates a runtime value as approximate', () => {
    const src = [
      'export const c: RosettaConcept = {',
      "  id: 'mb-x',",
      "  name: 'X',",
      "  domain: 'mind-body',",
      '  description: `Taught by ${credit(lineage)} for years.`,',
      '  panels: new Map(),',
      '  relationships: [],',
      '};',
    ].join('\n');
    const c = readConceptSource(src)!;
    expect(c.description).toBe('Taught by  for years.');
    expect(c.approximateFields).toEqual(['description']);
  });

  it('falls back to the first exported object with an id and panels or relationships', () => {
    const src = "export const plain = { id: 'p-1', name: 'P', panels: new Map(), relationships: [] };";
    expect(readConceptSource(src)?.id).toBe('p-1');
  });

  it('returns null when no exported concept object has an id', () => {
    expect(readConceptSource('export const x = { name: "no id", panels: new Map() };')).toBeNull();
    expect(readConceptSource('const hidden = { id: "a", panels: new Map() };')).toBeNull();
  });
});

describe('readTrySessionSource', () => {
  it('reads every exported session with an id and steps', () => {
    const src = [
      "import type { TrySessionDefinition } from '../../../college/try-session-runner.js';",
      'export const first: TrySessionDefinition = {',
      "  id: 'dept-first',",
      "  title: 'First Steps',",
      '  estimatedMinutes: 15,',
      '  steps: [',
      "    { instruction: 'a', expectedOutcome: 'b', conceptsExplored: [] },",
      "    { instruction: 'c', expectedOutcome: 'd', conceptsExplored: ['x'] },",
      '  ],',
      '};',
      "export const meta = { id: 'not-a-session' };",
      'const steps = [];',
      "export const second = { id: 'dept-second', title: 'Second', steps };",
    ].join('\n');
    expect(readTrySessionSource(src)).toEqual([
      { id: 'dept-first', title: 'First Steps', estimatedMinutes: 15, stepCount: 2 },
      { id: 'dept-second', title: 'Second', estimatedMinutes: undefined, stepCount: undefined },
    ]);
  });
});
