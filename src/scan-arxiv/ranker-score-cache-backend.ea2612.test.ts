// === ea2612 a14-citations-college-code-1: score cache must not cross backends ===
//
// Spec (finding a14-citations-college-code-1 and the scan-arxiv CLI contract in
// src/cli/commands/arxiv.ts): `--rank` opts into the LLM judge, the default run
// is embedding-only, and `--no-cache` lets the operator force fresh scores
// (ranker.ts tells the operator to "re-run with --no-cache"). So:
//   - an LLM-judge run must not be served the cosine scores an earlier
//     embedding-only run wrote into the same score cache (and the reverse);
//   - a cached score written under another scorer version is a miss;
//   - `scan-arxiv --no-cache` must reach createRanker as noCache: true.
//
// All file system work happens in a fresh os.tmpdir() directory. The embedder
// and judge are deterministic in-process fakes; nothing reaches the network.

import { describe, it, expect, vi, afterEach } from 'vitest';
import { mkdtemp, rm, readdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('./ranker.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./ranker.js')>();
  return { ...actual, createRanker: vi.fn(actual.createRanker) };
});
vi.mock('./fetcher.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./fetcher.js')>();
  return {
    ...actual,
    createFetcher: vi.fn(() => ({ fetchMonth: async () => [] })),
  };
});

import { createRanker, type JudgeFn, type TextEmbedder } from './ranker.js';
import type { ArxivPaper } from './types.js';
import { AGENT_ORCHESTRATION_ANCHOR } from './prompts/agent-orchestration.js';
import { SKILL_DESIGN_ANCHOR } from './prompts/skill-design.js';
import { CODE_GEN_ANCHOR } from './prompts/code-gen.js';
import { MEMORY_RETRIEVAL_ANCHOR } from './prompts/memory-retrieval.js';
import { main as scanArxivMain } from '../commands/scan-arxiv.js';

const PAPER: ArxivPaper = {
  arxivId: '2611.99901',
  title: 'Coordinating multi-agent orchestration with shared skill libraries',
  authors: ['A. Author'],
  abstract:
    'We study orchestration of multiple cooperating agents that share a skill library.',
  categories: ['cs.AI'],
  publishedAt: '2026-11-02T00:00:00Z',
  updatedAt: '2026-11-02T00:00:00Z',
  pdfUrl: 'https://arxiv.org/pdf/2611.99901',
  absUrl: 'https://arxiv.org/abs/2611.99901',
};

const JUDGE_RATIONALE = 'Judge: the paper studies multi-agent orchestration over shared skills.';

/** Anchors map to unit axes 0..3; the paper points along axis 0 (passes pre-rank). */
const embedder: TextEmbedder = async (text: string) => {
  const v = new Array(16).fill(0);
  if (text === AGENT_ORCHESTRATION_ANCHOR) { v[0] = 1; return v; }
  if (text === SKILL_DESIGN_ANCHOR) { v[1] = 1; return v; }
  if (text === CODE_GEN_ANCHOR) { v[2] = 1; return v; }
  if (text === MEMORY_RETRIEVAL_ANCHOR) { v[3] = 1; return v; }
  v[0] = 1;
  return v;
};

function makeJudgeSpy() {
  return vi.fn<JudgeFn>(async () => ({
    subscores: {
      'agent-orchestration': 0.9,
      'skill-design': 0.6,
      'code-gen': 0.1,
      'memory-retrieval': 0.2,
    },
    rationale: JUDGE_RATIONALE,
  }));
}

const tmpDirs: string[] = [];
async function freshDirs(): Promise<{ cacheDir: string; embeddingCacheDir: string }> {
  const root = await mkdtemp(join(tmpdir(), 'ea2612-score-cache-'));
  tmpDirs.push(root);
  return { cacheDir: join(root, 'scores'), embeddingCacheDir: join(root, 'embeddings') };
}

afterEach(async () => {
  vi.mocked(createRanker).mockClear();
  while (tmpDirs.length > 0) {
    const d = tmpDirs.pop()!;
    await rm(d, { recursive: true, force: true });
  }
});

describe('scan-arxiv score cache is per backend and per scorer version', () => {
  it('an LLM-judge run after an embedding-only run on the same cacheDir calls the judge', async () => {
    const dirs = await freshDirs();

    const embeddingOnly = createRanker({ judgeBackend: 'embedding-only', embedder, ...dirs });
    const first = await embeddingOnly.rankBatch([PAPER]);
    expect(first.get(PAPER.arxivId)?.rationale).toMatch(/^Embedding-only/);

    const judge = makeJudgeSpy();
    const llm = createRanker({ judge, embedder, ...dirs });
    const second = await llm.rankBatch([PAPER]);

    expect(judge).toHaveBeenCalledTimes(1);
    expect(second.get(PAPER.arxivId)?.rationale).toBe(JUDGE_RATIONALE);
  });

  it('an embedding-only run after an LLM-judge run on the same cacheDir does not return the judge score', async () => {
    const dirs = await freshDirs();

    const judge = makeJudgeSpy();
    await createRanker({ judge, embedder, ...dirs }).rankBatch([PAPER]);
    expect(judge).toHaveBeenCalledTimes(1);

    const embeddingOnly = createRanker({ judgeBackend: 'embedding-only', embedder, ...dirs });
    const out = await embeddingOnly.rankBatch([PAPER]);
    expect(out.get(PAPER.arxivId)?.rationale).toMatch(/^Embedding-only/);
  });

  it('a cached score written under another scorerVersion is treated as a miss', async () => {
    const dirs = await freshDirs();

    const judge = makeJudgeSpy();
    await createRanker({ judge, embedder, ...dirs }).rankBatch([PAPER]);
    expect(judge).toHaveBeenCalledTimes(1);

    // Age every cached score record on disk to an older scorer version,
    // whatever file naming the cache uses.
    const files = (await readdir(dirs.cacheDir)).filter((f) => f.endsWith('.json'));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      const fp = join(dirs.cacheDir, f);
      const rec = JSON.parse(await readFile(fp, 'utf8')) as Record<string, unknown>;
      rec.scorerVersion = 'v0.0.0-stale';
      await writeFile(fp, JSON.stringify(rec, null, 2), 'utf8');
    }

    // A new ranker (fresh in-memory layer) must re-judge the paper.
    await createRanker({ judge, embedder, ...dirs }).rankBatch([PAPER]);
    expect(judge).toHaveBeenCalledTimes(2);
  });
});

describe('scan-arxiv --no-cache reaches the score cache', () => {
  it('passes noCache: true into createRanker when --no-cache is given', async () => {
    const out = await mkdtemp(join(tmpdir(), 'ea2612-scan-out-'));
    tmpDirs.push(out);
    const fakeBridge = vi.fn(async () => ({
      queueJsonPath: join(out, 'queue.json'),
      reportMdPath: join(out, 'report.md'),
      shellScriptPath: join(out, 'run-ingestion.sh'),
      seenIdsPath: join(out, 'seen-ids.json'),
    }));
    // Stub the ranker for this case so no default cache directory is touched;
    // only the options main() passes in are under test here.
    vi.mocked(createRanker).mockImplementationOnce(() => ({
      rankBatch: async () => new Map(),
    }));
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      const code = await scanArxivMain(
        ['--month', '2026-11', '--no-cache', '--judge-backend', 'embedding-only', '--output-dir', out],
        fakeBridge as never,
      );
      expect(code).toBe(0);
    } finally {
      logSpy.mockRestore();
    }
    expect(vi.mocked(createRanker)).toHaveBeenCalledTimes(1);
    expect(vi.mocked(createRanker).mock.calls[0][0]).toMatchObject({ noCache: true });
  });
});
