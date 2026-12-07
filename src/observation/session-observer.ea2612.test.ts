/**
 * a03-learning-5: the SessionStart cache must describe the session that ends.
 *
 * Spec: Claude Code fires SessionStart with source startup|resume|clear|compact|fork
 * (hooks reference), so a compaction inside a session, or a second session in the
 * same project, fires SessionStart again. The observation recorded at SessionEnd for
 * session A must carry A's own start time and A's first source, not those of the
 * last SessionStart seen in the project. With no start entry for A, the duration is
 * measured from the transcript's first timestamp.
 *
 * Each hook call uses a fresh SessionObserver, because every hook runs as its own
 * process: state may only survive through the patterns directory.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { SessionObserver, type SessionStartData } from './session-observer.js';

// Session length in minutes as recorded by the summary (a data value, not a timing measurement).
const sessionLengthOf = (s: { durationMinutes: number }): number => s.durationMinutes;

const MIN = 60_000;

describe('SessionObserver start cache is per session (a03-learning-5)', () => {
  let testDir: string;
  let patternsDir: string;
  let transcriptPath: string;

  beforeEach(async () => {
    testDir = await mkdtemp(join(tmpdir(), 'so-ea2612-'));
    patternsDir = join(testDir, 'patterns');
    transcriptPath = join(testDir, 'transcript-a.jsonl');
    await mkdir(patternsDir, { recursive: true });
  });

  afterEach(async () => {
    await rm(testDir, { recursive: true, force: true });
  });

  function start(sessionId: string, source: SessionStartData['source'], startTime: number): SessionStartData {
    return {
      sessionId,
      transcriptPath: join(testDir, `transcript-${sessionId}.jsonl`),
      cwd: testDir,
      source,
      model: 'test-model',
      startTime,
    };
  }

  async function writeTranscript(sessionId: string, firstTs: number): Promise<void> {
    const entries = [
      {
        uuid: '1',
        parentUuid: null,
        isSidechain: false,
        sessionId,
        timestamp: new Date(firstTs).toISOString(),
        type: 'user',
        message: { role: 'user', content: 'Hello' },
      },
      {
        uuid: '2',
        parentUuid: '1',
        isSidechain: false,
        sessionId,
        timestamp: new Date(Date.now() - MIN).toISOString(),
        type: 'assistant',
        message: { role: 'assistant', content: 'Hi' },
      },
      {
        uuid: '3',
        parentUuid: '2',
        isSidechain: false,
        sessionId,
        timestamp: new Date().toISOString(),
        type: 'user',
        message: { role: 'user', content: 'Thanks' },
      },
    ];
    await writeFile(transcriptPath, entries.map((e) => JSON.stringify(e)).join('\n') + '\n');
  }

  async function endA() {
    return new SessionObserver(patternsDir).onSessionEnd({
      sessionId: 'session-A',
      transcriptPath,
      cwd: testDir,
      reason: 'other',
    });
  }

  it('a SessionStart for another session does not replace the ending session\'s start', async () => {
    const t0 = Date.now() - 60 * MIN;
    await writeTranscript('session-A', t0);
    await new SessionObserver(patternsDir).onSessionStart(start('session-A', 'startup', t0));
    await new SessionObserver(patternsDir).onSessionStart(start('session-B', 'startup', Date.now() - 10 * MIN));

    const summary = await endA();

    expect(summary).not.toBeNull();
    expect(summary!.sessionId).toBe('session-A');
    expect(summary!.source).toBe('startup');
    expect(summary!.durationMinutes).toBeGreaterThanOrEqual(59);
    expect(sessionLengthOf(summary!)).toBeLessThanOrEqual(61);
  });

  it('a compact SessionStart inside the session keeps the first start time and source', async () => {
    const t0 = Date.now() - 60 * MIN;
    await writeTranscript('session-A', t0);
    await new SessionObserver(patternsDir).onSessionStart(start('session-A', 'startup', t0));
    await new SessionObserver(patternsDir).onSessionStart(start('session-B', 'startup', Date.now() - 10 * MIN));
    await new SessionObserver(patternsDir).onSessionStart(start('session-A', 'compact', Date.now() - 5 * MIN));

    const summary = await endA();

    expect(summary).not.toBeNull();
    expect(summary!.sessionId).toBe('session-A');
    expect(summary!.source).toBe('startup');
    expect(summary!.durationMinutes).toBeGreaterThanOrEqual(59);
    expect(sessionLengthOf(summary!)).toBeLessThanOrEqual(61);
  });

  it('with only another session cached, the duration is measured from the transcript\'s first timestamp', async () => {
    const t0 = Date.now() - 45 * MIN;
    await writeTranscript('session-A', t0);
    await new SessionObserver(patternsDir).onSessionStart(start('session-B', 'compact', Date.now() - 2 * MIN));

    const summary = await endA();

    expect(summary).not.toBeNull();
    expect(summary!.sessionId).toBe('session-A');
    expect(summary!.durationMinutes).toBeGreaterThanOrEqual(44);
    expect(sessionLengthOf(summary!)).toBeLessThanOrEqual(46);
  });

  it('with no start cached at all, the duration is measured from the transcript\'s first timestamp', async () => {
    const t0 = Date.now() - 45 * MIN;
    await writeTranscript('session-A', t0);

    const summary = await endA();

    expect(summary).not.toBeNull();
    expect(summary!.durationMinutes).toBeGreaterThanOrEqual(44);
    expect(sessionLengthOf(summary!)).toBeLessThanOrEqual(46);
  });
});
