import { join } from 'path';
import { writeFile, readFile, mkdir, rename } from 'fs/promises';
import { TranscriptParser } from './transcript-parser.js';
import { PatternSummarizer } from './pattern-summarizer.js';
import { RetentionManager } from './retention-manager.js';
import { runObservationRetentionSweep } from './retention-substrate.js';
import { PatternStore } from '../storage/pattern-store.js';
import { EphemeralStore } from './ephemeral-store.js';
import { PromotionEvaluator } from './promotion-evaluator.js';
import { ObservationSquasher } from './observation-squasher.js';
import { SessionObservation, RetentionConfig } from '../types/observation.js';
import { ObservationRateLimiter, detectAnomalies } from './rate-limiter.js';
import type { RateLimitConfig } from './rate-limiter.js';

export interface SessionStartData {
  sessionId: string;
  transcriptPath: string;
  cwd: string;
  source: 'startup' | 'resume' | 'clear' | 'compact';
  model: string;
  startTime: number;
}

export interface SessionEndData {
  sessionId: string;
  transcriptPath: string;
  cwd: string;
  reason: 'clear' | 'logout' | 'prompt_input_exit' | 'bypass_permissions_disabled' | 'other';
  activeSkills?: string[];  // Skills that were active during the session
}

/** Per-session start map, keyed by session id, inside the patterns dir. */
const SESSION_STARTS_FILE = '.session-starts.json';
/** Upper bound on cached starts (newest kept). */
const MAX_SESSION_STARTS = 100;

export class SessionObserver {
  private parser: TranscriptParser;
  private summarizer: PatternSummarizer;
  private retentionManager: RetentionManager;
  private patternStore: PatternStore;
  private ephemeralStore: EphemeralStore;
  private promotionEvaluator: PromotionEvaluator;
  private squasher: ObservationSquasher;
  private rateLimiter: ObservationRateLimiter;
  private cacheDir: string;
  private observationRetentionDays?: number;
  private observationMaxEntries?: number;
  private mineActiveSkills: boolean;

  constructor(
    patternsDir: string = '.planning/patterns',
    retentionConfig?: Partial<RetentionConfig>,
    rateLimitConfig?: Partial<RateLimitConfig>,
    observationRetentionDays?: number,
    observationMaxEntries?: number,
    mineActiveSkills: boolean = false,
  ) {
    this.parser = new TranscriptParser();
    this.summarizer = new PatternSummarizer();
    this.retentionManager = new RetentionManager(retentionConfig);
    this.patternStore = new PatternStore(patternsDir);
    this.ephemeralStore = new EphemeralStore(patternsDir);
    this.promotionEvaluator = new PromotionEvaluator();
    this.squasher = new ObservationSquasher();
    this.rateLimiter = new ObservationRateLimiter(rateLimitConfig);
    this.cacheDir = patternsDir;
    // When set, the session-end prune is routed through the
    // `observation.retention_days` calibratable-threshold substrate so each
    // sweep also auto-emits a traffic-attributed ObservationRetentionEvent for
    // the bounded-learning calibration loop (#10439 substrate auto-recorder).
    this.observationRetentionDays = observationRetentionDays;
    // When set (v1.49.946), the session-end prune's count cap honors the
    // operator's `observation.max_entries` (config default 1000) instead of the
    // RetentionManager hardcoded default (100). Threaded alongside retention_days
    // from the same config load; undefined falls back to the legacy default cap.
    this.observationMaxEntries = observationMaxEntries;
    // 5.1b: when true, mine activeSkills from the parsed transcript (Skill
    // tool_use blocks) so co-activation detection has real input. When false the
    // recorded observation is byte-identical to pre-5.1b behavior (activeSkills
    // carries only what the caller passed, i.e. []). Gated by the operator's
    // `observation.mine_active_skills` config flag (default true as of 5.1c).
    // This ctor param itself defaults false — a fail-closed fallback for callers
    // that don't thread the config; the session-end hook always passes it.
    this.mineActiveSkills = mineActiveSkills;
  }

  /**
   * Handle SessionStart event - cache session info for later use.
   *
   * SessionStart fires for startup, resume, clear, compact (and fork), and
   * several sessions can share one project. `.session-cache.json` keeps the
   * most recent start (read by the dashboard as the active session); the
   * per-session map in {@link SESSION_STARTS_FILE} keeps each session's own
   * start, so the observation recorded at SessionEnd describes the session
   * that ended. A `compact` start never replaces or creates an entry, so
   * the session keeps its first start time and source.
   */
  async onSessionStart(data: SessionStartData): Promise<void> {
    const cacheFile = join(this.cacheDir, '.session-cache.json');
    await mkdir(this.cacheDir, { recursive: true });
    await writeFile(cacheFile, JSON.stringify(data), 'utf-8');

    const starts = await this.readSessionStarts();
    // A compaction is not a session start: keep the existing entry, and when
    // there is none, leave it to SessionEnd's transcript fallback.
    if (data.source === 'compact') return;
    starts[data.sessionId] = data;
    await this.writeSessionStarts(starts);
  }

  private sessionStartsPath(): string {
    return join(this.cacheDir, SESSION_STARTS_FILE);
  }

  private async readSessionStarts(): Promise<Record<string, SessionStartData>> {
    try {
      const parsed = JSON.parse(await readFile(this.sessionStartsPath(), 'utf-8'));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const out: Record<string, SessionStartData> = {};
        for (const [id, v] of Object.entries(parsed as Record<string, unknown>)) {
          const entry = v as Partial<SessionStartData> | null;
          if (entry && typeof entry === 'object' && typeof entry.startTime === 'number') {
            out[id] = entry as SessionStartData;
          }
        }
        return out;
      }
    } catch {
      // Missing or unreadable map: start empty.
    }
    return {};
  }

  private async writeSessionStarts(starts: Record<string, SessionStartData>): Promise<void> {
    // Bound the map: sessions whose SessionEnd never ran would otherwise accumulate.
    const kept = Object.entries(starts)
      .sort((a, b) => b[1].startTime - a[1].startTime)
      .slice(0, MAX_SESSION_STARTS);
    const target = this.sessionStartsPath();
    const temp = join(
      this.cacheDir,
      `.session-starts-${Date.now()}-${Math.random().toString(36).slice(2)}.tmp`,
    );
    await writeFile(temp, JSON.stringify(Object.fromEntries(kept)), 'utf-8');
    await rename(temp, target);
  }

  /**
   * Handle SessionEnd event - parse, summarize, store, prune
   */
  async onSessionEnd(data: SessionEndData): Promise<SessionObservation | null> {
    // Load this session's own start entry (keyed by session id).
    const starts = await this.readSessionStarts();
    const cachedStart = starts[data.sessionId];

    // Parse transcript
    const entries = await this.parser.parse(data.transcriptPath);

    if (entries.length === 0) {
      return null; // Empty session, nothing to observe
    }

    let startData: SessionStartData;
    if (cachedStart) {
      startData = cachedStart;
    } else {
      // No start recorded for this session: measure from the transcript's
      // earliest timestamp, or assume 1 min ago when it has none.
      let firstTs = Number.POSITIVE_INFINITY;
      for (const e of entries) {
        const t = Date.parse((e as { timestamp?: unknown }).timestamp as string);
        if (Number.isFinite(t) && t < firstTs) firstTs = t;
      }
      startData = {
        sessionId: data.sessionId,
        transcriptPath: data.transcriptPath,
        cwd: data.cwd,
        source: 'startup',
        model: 'unknown',
        startTime: Number.isFinite(firstTs) ? firstTs : Date.now() - 60000,
      };
    }

    // 5.1b: optionally un-starve activeSkills by mining the already-parsed
    // transcript (no second parse). Merge with any skills the caller supplied,
    // de-duplicated and sorted. When mining is off (default) this is exactly
    // `data.activeSkills || []` — byte-identical to pre-5.1b behavior.
    const activeSkills = this.mineActiveSkills
      ? Array.from(
          new Set([...(data.activeSkills ?? []), ...this.parser.extractActiveSkills(entries)]),
        ).sort()
      : data.activeSkills || [];

    // Summarize session
    const summary = this.summarizer.summarize(
      entries,
      data.sessionId,
      startData.startTime,
      Date.now(),
      startData.source,
      data.reason,
      activeSkills
    );

    if (cachedStart) {
      try {
        // Re-read so a start recorded by another session meanwhile survives.
        const current = await this.readSessionStarts();
        delete current[data.sessionId];
        await this.writeSessionStarts(current);
      } catch {
        // Cache cleanup is best-effort; never block the observation.
      }
    }

    // Rate limit check before writing (INT-03)
    const limitResult = this.rateLimiter.checkLimit(data.sessionId);
    if (!limitResult.allowed) {
      return null; // Rate limited, do not write
    }

    // Evaluate current session for promotion
    const result = this.promotionEvaluator.evaluate(summary);

    if (result.promote) {
      summary.tier = 'persistent';
      await this.patternStore.append('sessions', summary as unknown as Record<string, unknown>);
    } else {
      summary.tier = 'ephemeral';
      await this.ephemeralStore.append(summary);
    }

    // Anomaly detection (INT-04)
    const anomalyReport = detectAnomalies([summary]);
    for (const anomaly of anomalyReport.anomalies) {
      console.warn('Observation anomaly:', anomaly.type, anomaly.message);
    }

    // Promote accumulated ephemeral entries
    await this.promoteEphemeralEntries();

    // Prune old patterns. When an `observation.retention_days` value is
    // configured, route the prune through the calibratable-threshold substrate
    // so the sweep is governed by the operator's retention config AND emits a
    // traffic-attributed observation for the calibration loop (the first
    // production caller of runObservationRetentionSweep — #10428 consume /
    // #10439 auto-recorder). Falls back to the legacy maxEntries+maxAgeDays
    // prune when no retention_days is threaded (preserves prior behavior).
    const sessionsFile = join(this.cacheDir, 'sessions.jsonl');
    if (this.observationRetentionDays !== undefined) {
      await runObservationRetentionSweep(
        {
          observation: {
            retention_days: this.observationRetentionDays,
            // v1.49.946: honor `observation.max_entries` for the count cap when
            // threaded; undefined leaves the RetentionManager default (100).
            max_entries: this.observationMaxEntries,
          },
        },
        sessionsFile,
        { eventsPath: join(this.cacheDir, 'observation-retention-events.jsonl') },
      );
    } else {
      await this.retentionManager.prune(sessionsFile);
    }

    return summary;
  }

  /**
   * Evaluate accumulated ephemeral entries for batch promotion.
   * Squashes all entries into a single aggregate, evaluates the aggregate,
   * and promotes to persistent storage if the collective signal is strong enough.
   * Clears the ephemeral buffer regardless of outcome.
   */
  private async promoteEphemeralEntries(): Promise<void> {
    const ephemeralEntries = await this.ephemeralStore.readAll();
    if (ephemeralEntries.length === 0) return;

    // Squash ALL ephemeral entries into a single aggregate
    const squashed = this.squasher.squash(ephemeralEntries);
    if (squashed) {
      // Evaluate the SQUASHED aggregate for promotion
      const result = this.promotionEvaluator.evaluate(squashed);
      if (result.promote) {
        await this.patternStore.append('sessions', squashed as unknown as Record<string, unknown>);
      }
    }

    // Clear ephemeral buffer regardless (promoted or discarded)
    await this.ephemeralStore.clear();
  }
}
