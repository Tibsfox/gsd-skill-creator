/**
 * Sweep-aware memory dates.
 *
 * A memory's date is its frontmatter `modified`, else its file mtime. A bulk
 * metadata pass (adding one frontmatter key to 150 files, say) re-stamps every
 * file it touches, and the dream then reads those memories as freshly written:
 * the timeline counts them as new writes, perishability resets their decay and
 * they count as recent for idea momentum. Three stations of the 2026-12-10
 * dream sessions found exactly this after the 12-10 03:39Z backfill (153
 * decayed task-specific memories reported as 10).
 *
 * A sweep is at least SWEEP_MIN_SIZE memories, all present in the previous
 * snapshot, whose new dates fall within SWEEP_WINDOW_MS of each other. A
 * memory's effective date is its latest date that is not a sweep stamp. Only
 * the history the saved records hold can be used, so a sweep older than the
 * first record cannot be undone (it is still reported). A real edit made inside
 * a sweep's window used to be indistinguishable from the sweep and was carried
 * back too (on 2026-12-10, 9 of the 152 swept memories had real content
 * changes). Records since engine 2026-12-10.10 hold a body digest per memory:
 * when both snapshots have one and they differ, the body was edited, so that
 * memory keeps its new date. Without digests on both sides the old rule
 * applies.
 *
 * Saved records hold the carried-back dates, so only forward moves count and a
 * sweep whose stamps were already seen is not reported again.
 *
 * Pure: no IO, no clock.
 *
 * @module dream/clock
 */

/** CHOSEN: a sweep re-stamps at least this many existing memories. */
export const SWEEP_MIN_SIZE = 10;
/** CHOSEN: within this window (the 12-10 backfill stamped 152 files inside one minute). */
export const SWEEP_WINDOW_MS = 5 * 60_000;

export interface DatedMemory { id: string; modifiedMs: number; /** Digest of the body (verdicts.ts bodyHashOf), when known. */ bodyHash?: string }
export interface Snapshot { now: number; memories: readonly DatedMemory[] }

export interface SweepReport {
  /** Each sweep found: when it started and how many memories it re-stamped. */
  sweeps: { at: number; size: number }[];
  /** Memory id -> effective date, only for memories whose date changed. */
  adjusted: Map<string, number>;
  /** Memories re-stamped inside a sweep window whose body digest changed: real edits, dates kept. */
  editedInSweep: number;
}

/**
 * Effective dates for `current` given earlier snapshots (dream records),
 * oldest first or in any order.
 */
export function sweepAwareDates(current: readonly DatedMemory[], earlier: readonly Snapshot[], opts: { minSize?: number; windowMs?: number } = {}): SweepReport {
  const minSize = opts.minSize ?? SWEEP_MIN_SIZE;
  const windowMs = opts.windowMs ?? SWEEP_WINDOW_MS;
  const snaps: Array<Map<string, number>> = [...earlier]
    .filter((s) => s.memories.length > 0)
    .sort((a, b) => a.now - b.now)
    .map((s) => new Map(s.memories.filter((m) => Number.isFinite(m.modifiedMs) && m.modifiedMs > 0).map((m) => [m.id, m.modifiedMs] as const)));
  snaps.push(new Map(current.map((m) => [m.id, m.modifiedMs] as const)));
  // Body digests per snapshot, same order as snaps (a snapshot dropped above for being empty has none to give).
  const hashes: Array<Map<string, string>> = [...earlier]
    .filter((s) => s.memories.length > 0)
    .sort((a, b) => a.now - b.now)
    .map((s) => new Map(s.memories.flatMap((m) => (m.bodyHash ? [[m.id, m.bodyHash] as const] : []))));
  hashes.push(new Map(current.flatMap((m) => (m.bodyHash ? [[m.id, m.bodyHash] as const] : []))));
  let editedInSweep = 0;
  const sweepStamp = new Set<string>(); // id + '@' + ms
  const sweeps: SweepReport['sweeps'] = [];
  for (let i = 1; i < snaps.length; i++) {
    const prev = snaps[i - 1]!, next = snaps[i]!;
    // Forward moves only: a saved record holds the dates this module already carried back, so
    // the next snapshot shows those memories moving back and then forward to the same stamps.
    const prevHash = hashes[i - 1]!, nextHash = hashes[i]!;
    const bodyEdited = (id: string) => { const a = prevHash.get(id), b = nextHash.get(id); return a !== undefined && b !== undefined && a !== b; };
    const moved = [...next.entries()].filter(([id, ms]) => prev.has(id) && ms > prev.get(id)!).map(([id, ms]) => ({ id, ms, edited: bodyEdited(id) })).sort((a, b) => a.ms - b.ms);
    let group: { id: string; ms: number; edited: boolean }[] = [];
    const flush = () => {
      // Memories stamped in the same window that did not move between these two snapshots. A
      // body edit recognised by an earlier dream keeps its new date in the saved record, so it
      // no longer moves; it still belongs to the sweep, or a sweep of exactly minSize would
      // drop below the size on the next dream and its other members would read as fresh.
      let still = 0;
      if (group.length > 0) {
        const lo = group[0]!.ms, hi = lo + windowMs;
        for (const [id, ms] of next) if (prev.get(id) === ms && ms >= lo && ms <= hi) still++;
      }
      if (group.length + still >= minSize) {
        // A sweep seen again (its stamps re-appear after a saved record held carried-back dates) is reported once.
        const fresh = group.filter((g) => !sweepStamp.has(g.id + '@' + g.ms)).length;
        if (fresh + still >= minSize) sweeps.push({ at: group[0]!.ms, size: group.length + still });
        // A memory whose body changed counts towards the size of the sweep (it was stamped
        // in the same window) but keeps its date: its content is new.
        for (const g of group) { if (g.edited) { if (fresh >= minSize) editedInSweep++; } else sweepStamp.add(g.id + '@' + g.ms); }
      }
      group = [];
    };
    for (const m of moved) { if (group.length && m.ms - group[0]!.ms > windowMs) flush(); group.push(m); }
    flush();
  }
  const adjusted = new Map<string, number>();
  for (const m of current) {
    if (!sweepStamp.has(m.id + '@' + m.modifiedMs)) continue;
    // Walk back through the snapshots to the latest date that is not a sweep stamp.
    for (let i = snaps.length - 2; i >= 0; i--) {
      const ms = snaps[i]!.get(m.id);
      if (ms === undefined) break;
      if (!sweepStamp.has(m.id + '@' + ms)) { if (ms !== m.modifiedMs) adjusted.set(m.id, ms); break; }
    }
  }
  return { sweeps, adjusted, editedInSweep };
}
