import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, realpathSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { realpath } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import { walkProjectFiles } from '../file-walker.js';

// walkProjectFiles returns absolute paths under its OWN async-realpath of root
// (`await realpath(root)` from node:fs/promises). On win32, the sync and async
// realpath can produce different canonical forms (8.3 short-name / casing), so
// relativizing against the sync-realpath `root` leaves a stray prefix. Use the
// SAME async realpath base the walker uses, then normalize the separator to '/'
// (no-op on POSIX where realpathSync and async realpath agree and sep === '/').
async function relPath(root: string, abs: string): Promise<string> {
  const base = await realpath(root);
  return relative(base, abs).split(sep).join('/');
}
import {
  CapturingAuditSink,
  defaultLoaderContext,
  LoaderContextDenied,
  type LoaderContext,
} from '../../../security/loader-context.js';

let root: string;

function touch(rel: string, body = ''): void {
  const abs = join(root, rel);
  mkdirSync(join(abs, '..'), { recursive: true });
  writeFileSync(abs, body);
}

beforeEach(() => {
  // realpath so root matches walkProjectFiles' realpath-normalized output —
  // on macOS tmpdir() is under /var → /private/var (no-op on Linux).
  root = realpathSync(mkdtempSync(join(tmpdir(), 'atlas-walker-')));
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('atlas-indexer walkProjectFiles', () => {
  it('walks regular files and ignores skip-set directories', async () => {
    touch('src/a.ts', 'export const a = 1;');
    touch('src/b.py', '');
    touch('node_modules/pkg/index.js', '');
    touch('.git/HEAD', '');
    touch('dist/bundle.js', '');
    touch('target/debug/x', '');
    touch('__pycache__/x.pyc', '');

    const out = await walkProjectFiles(root);
    const rels = (await Promise.all(out.map((p) => relPath(root, p)))).sort();
    expect(rels).toEqual(['src/a.ts', 'src/b.py']);
  });

  it('respects caller fileFilter', async () => {
    touch('src/keep.ts', '');
    touch('src/drop.ts', '');
    const out = await walkProjectFiles(root, {
      fileFilter: (rel) => !rel.endsWith('drop.ts'),
    });
    const rels = (await Promise.all(out.map((p) => relPath(root, p)))).sort();
    expect(rels).toEqual(['src/keep.ts']);
  });

  it('skips files larger than maxFileBytes', async () => {
    touch('src/big.ts', 'x'.repeat(2048));
    touch('src/small.ts', 'y');
    const out = await walkProjectFiles(root, { maxFileBytes: 100 });
    const rels = await Promise.all(out.map((p) => relPath(root, p)));
    expect(rels).toContain('src/small.ts');
    expect(rels).not.toContain('src/big.ts');
  });

  it('honors maxDepth', async () => {
    touch('a/b/c/d/e/leaf.ts', 'x');
    const shallow = await walkProjectFiles(root, { maxDepth: 2 });
    const deep = await walkProjectFiles(root, { maxDepth: 32 });
    expect(shallow.length).toBe(0);
    expect(deep.length).toBe(1);
  });

  it('returns empty for nonexistent root rather than throwing', async () => {
    const out = await walkProjectFiles(join(root, 'does-not-exist'));
    expect(out).toEqual([]);
  });

  describe('symlinks stay confined under root', () => {
    let outside: string;

    beforeEach(() => {
      outside = realpathSync(mkdtempSync(join(tmpdir(), 'atlas-walker-outside-')));
      writeFileSync(join(outside, 'secret.txt'), 'outside');
    });
    afterEach(() => {
      rmSync(outside, { recursive: true, force: true });
    });

    it.skipIf(process.platform === 'win32')('does not follow a symlinked directory that points outside root', async () => {
      touch('src/a.ts', '');
      symlinkSync(outside, join(root, 'escape'), 'dir');

      const files = await walkProjectFiles(root);

      expect(files.some((f) => f.endsWith('secret.txt'))).toBe(false);
      expect(files.map((f) => f.split(sep).join('/')).some((f) => f.endsWith('/src/a.ts'))).toBe(true);
    });

    it.skipIf(process.platform === 'win32')('does not return a symlinked file that points outside root', async () => {
      symlinkSync(join(outside, 'secret.txt'), join(root, 'link.txt'), 'file');

      const files = await walkProjectFiles(root);

      expect(files).toEqual([]);
    });

    it.skipIf(process.platform === 'win32')('still follows a symlink whose target is inside root', async () => {
      touch('real/inner.ts', '');
      symlinkSync(join(root, 'real', 'inner.ts'), join(root, 'alias.ts'), 'file');

      const rels = await Promise.all((await walkProjectFiles(root)).map((f) => relPath(root, f)));

      expect(rels.sort()).toEqual(['alias.ts', 'real/inner.ts']);
    });
  });

  describe('LoaderContext chokepoint integration (v1.49.889)', () => {
    it('emits exactly one audit record per walkProjectFiles call when ctx is provided', async () => {
      touch('src/a.ts', '');
      touch('src/b.ts', '');
      const sink = new CapturingAuditSink();
      await walkProjectFiles(root, { ctx: defaultLoaderContext(sink) });
      expect(sink.records).toHaveLength(1);
      const rec = sink.records[0];
      expect(rec.source).toBe('atlas-indexer/file-walker');
      expect(rec.op).toBe('read-dir');
      expect(rec.target).toBe(root);
      expect(rec.allowed).toBe(true);
    });

    it('emits one audit record regardless of file/directory count', async () => {
      touch('src/a.ts', '');
      touch('src/b.ts', '');
      touch('src/deep/c.ts', '');
      touch('src/deep/deeper/d.ts', '');
      const sink = new CapturingAuditSink();
      await walkProjectFiles(root, { ctx: defaultLoaderContext(sink) });
      expect(sink.records).toHaveLength(1);
    });

    it('throws LoaderContextDenied when root is not in allowList', async () => {
      const sink = new CapturingAuditSink();
      const restrictedCtx: LoaderContext = {
        allowList: ['/somewhere/that/does/not/match'],
        audit: sink,
      };
      await expect(walkProjectFiles(root, { ctx: restrictedCtx })).rejects.toBeInstanceOf(LoaderContextDenied);
      expect(sink.records).toHaveLength(1);
      expect(sink.records[0].allowed).toBe(false);
    });

    it('legacy permissive mode when ctx is undefined (no audit)', async () => {
      touch('src/a.ts', '');
      const out = await walkProjectFiles(root);
      expect(out.length).toBe(1);
    });

    it('admits root via prefix-pattern (trailing slash) in allowList', async () => {
      touch('src/a.ts', '');
      const sink = new CapturingAuditSink();
      const prefixCtx: LoaderContext = {
        allowList: [`${root}/`],
        audit: sink,
      };
      await walkProjectFiles(root, { ctx: prefixCtx });
      expect(sink.records).toHaveLength(1);
      expect(sink.records[0].allowed).toBe(true);
    });

    it('rejects denial BEFORE attempting realpath (denied path may not exist)', async () => {
      const sink = new CapturingAuditSink();
      const restrictedCtx: LoaderContext = {
        allowList: ['/explicitly/only/this'],
        audit: sink,
      };
      const nonexistent = join(root, 'never-created-dir');
      await expect(walkProjectFiles(nonexistent, { ctx: restrictedCtx })).rejects.toBeInstanceOf(LoaderContextDenied);
    });
  });
});
