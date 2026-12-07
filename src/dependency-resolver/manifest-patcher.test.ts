import { describe, it, expect } from 'vitest';
import { patchManifest } from './manifest-patcher.js';

describe('patchManifest — pypi', () => {
  it('updates only the named package, not one whose name ends with it', () => {
    const content = 'types-requests==2.31.0.6\nrequests==2.31.0\n';
    expect(patchManifest(content, 'requests', '2.32.0', 'update', 'pypi'))
      .toBe('types-requests==2.31.0.6\nrequests==2.32.0\n');
  });

  it('removes only the named package, not one whose name starts with it', () => {
    const content = 'requests==2.31.0\nrequests-oauthlib==1.3.1\n';
    expect(patchManifest(content, 'requests', '', 'remove', 'pypi'))
      .toBe('requests-oauthlib==1.3.1\n');
  });
});

describe('patchManifest — npm', () => {
  it('removing the last dependency leaves valid JSON without it', () => {
    const content = '{"dependencies": {"a": "1.0.0", "b": "2.0.0"}}';
    const out = patchManifest(content, 'b', '', 'remove', 'npm');
    expect(JSON.parse(out)).toEqual({ dependencies: { a: '1.0.0' } });
  });

  it('updates the dependency without touching a script of the same name', () => {
    const content = JSON.stringify(
      { scripts: { start: 'node index.js' }, dependencies: { start: '1.0.0' } },
      null,
      2,
    ) + '\n';
    const out = patchManifest(content, 'start', '2.0.0', 'update', 'npm');
    const parsed = JSON.parse(out);
    expect(parsed.scripts.start).toBe('node index.js');
    expect(parsed.dependencies.start).toBe('2.0.0');
    expect(out.endsWith('\n')).toBe(true);
  });

  it('throws when the package is in no dependency section', () => {
    const content = JSON.stringify({ scripts: { start: 'node index.js' } });
    expect(() => patchManifest(content, 'start', '2.0.0', 'update', 'npm')).toThrow(/not found/);
  });
});

describe('patchManifest — npm formatting', () => {
  it('keeps CRLF line endings', () => {
    const content = '{\r\n  "dependencies": {\r\n    "a": "1.0.0"\r\n  }\r\n}\r\n';
    expect(patchManifest(content, 'a', '2.0.0', 'update', 'npm'))
      .toBe('{\r\n  "dependencies": {\r\n    "a": "2.0.0"\r\n  }\r\n}\r\n');
  });

  it('keeps a leading byte-order mark', () => {
    const content = '\uFEFF{\n  "dependencies": {\n    "a": "1.0.0"\n  }\n}\n';
    expect(patchManifest(content, 'a', '2.0.0', 'update', 'npm'))
      .toBe('\uFEFF{\n  "dependencies": {\n    "a": "2.0.0"\n  }\n}\n');
    expect(patchManifest(content, 'a', '', 'remove', 'npm'))
      .toBe('\uFEFF{\n  "dependencies": {}\n}\n');
  });

  // Characterization: indentation was already carried over before this fix.
  it('keeps tab and four-space indentation', () => {
    expect(patchManifest('{\n\t"dependencies": {\n\t\t"a": "1.0.0"\n\t}\n}\n', 'a', '2.0.0', 'update', 'npm'))
      .toBe('{\n\t"dependencies": {\n\t\t"a": "2.0.0"\n\t}\n}\n');
    expect(patchManifest('{\n    "dependencies": {\n        "a": "1.0.0"\n    }\n}\n', 'a', '2.0.0', 'update', 'npm'))
      .toBe('{\n    "dependencies": {\n        "a": "2.0.0"\n    }\n}\n');
  });

  it('reports a manifest that is not strict JSON as a manifest error, not a SyntaxError', () => {
    const content = '{\n  // pinned\n  "dependencies": {"a": "1.0.0"}\n}\n';
    for (const change of ['update', 'remove'] as const) {
      let caught: unknown;
      try {
        patchManifest(content, 'a', '2.0.0', change, 'npm');
      } catch (err) {
        caught = err;
      }
      expect(caught).toBeInstanceOf(Error);
      expect((caught as Error).name).toBe('Error');
      expect((caught as Error).message).toMatch(/npm manifest/);
    }
  });
});
