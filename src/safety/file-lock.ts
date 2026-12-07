/**
 * File-based mutual exclusion for CLI operations.
 *
 * Prevents concurrent CLI operations from corrupting shared state by using
 * lockfiles with PID tracking and stale lock detection. The lockfile is
 * written to a private temp file first and published with link(), which fails
 * if the lockfile exists, so a lockfile is never visible before its payload.
 *
 * Implements ACL-07: File-based locks prevent concurrent CLI operations.
 */

import { z } from 'zod';
import { open, readFile, unlink, mkdir, link, rename, stat, writeFile } from 'fs/promises';
import { dirname } from 'path';
import { hostname } from 'os';
import { randomUUID } from 'crypto';

/**
 * An empty or unparsable lockfile younger than this is taken to be mid-write
 * by another acquirer (held), not corrupt.
 */
const UNREADABLE_LOCK_GRACE_MS = 2000;

// ============================================================================
// Zod Schemas
// ============================================================================

const LockInfoSchema = z.object({
  pid: z.number(),
  operation: z.string(),
  acquiredAt: z.string(),
  hostname: z.string(),
}).passthrough();

// ============================================================================
// TypeScript Types
// ============================================================================

export interface LockInfo {
  pid: number;
  operation: string;
  acquiredAt: string;
  hostname: string;
}

export type LockAcquireResult =
  | { acquired: true; release: () => Promise<void> }
  | { acquired: false; holder: LockInfo; message: string };

/**
 * Custom error for lock-related failures.
 */
export class LockError extends Error {
  override name = 'LockError' as const;

  constructor(message: string) {
    super(message);
  }
}

// ============================================================================
// FileLock
// ============================================================================

/**
 * File-based mutual exclusion for CLI operations.
 *
 * Publishes the lockfile atomically (temp file + link, no replace). Detects and
 * cleans up stale locks from crashed processes by checking if the holding PID
 * is alive.
 */
export class FileLock {
  private readonly lockPath: string;
  private released = false;

  constructor(lockPath: string = '.claude/.skill-creator.lock') {
    this.lockPath = lockPath;
  }

  /**
   * Attempt to acquire the lock for the given operation.
   *
   * If lockfile exists and holding PID is dead, removes stale lock and retries.
   * If lockfile exists and holding PID is alive, returns failure with clear message.
   * An empty or unparsable lockfile younger than a short grace period is treated
   * as held (another acquirer is still writing it).
   *
   * Uses link() (fails if the lockfile exists) for atomic check-and-create.
   */
  async acquire(operation: string): Promise<LockAcquireResult> {
    return this.tryAcquire(operation, true);
  }

  /**
   * Release the lock. Removes lockfile from disk.
   *
   * Idempotent: no-op if already released or lockfile doesn't exist.
   * Only releases if current PID matches lock holder.
   */
  async release(): Promise<void> {
    if (this.released) return;

    try {
      // Verify we own the lock before releasing
      const info = await this.getLockInfo();
      if (info && info.pid === process.pid) {
        await unlink(this.lockPath);
      }
      this.released = true;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
        // Already removed
        this.released = true;
        return;
      }
      throw err;
    }
  }

  /**
   * Check if the lock is currently held by an alive process.
   *
   * Returns false if no lockfile exists or if the holding PID is dead (stale).
   */
  async isLocked(): Promise<boolean> {
    const info = await this.getLockInfo();
    if (!info) return false;

    return this.isPidAlive(info.pid);
  }

  /**
   * Read and parse the lockfile.
   *
   * @returns Parsed LockInfo, or null if no lockfile or corrupt content.
   */
  async getLockInfo(): Promise<LockInfo | null> {
    let content: string;
    try {
      content = await readFile(this.lockPath, 'utf-8');
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw err;
    }

    try {
      const parsed = JSON.parse(content);
      const result = LockInfoSchema.safeParse(parsed);
      if (!result.success) return null;
      return result.data as LockInfo;
    } catch {
      // Corrupt lockfile
      return null;
    }
  }

  /**
   * Internal: attempt to acquire with optional stale lock retry.
   */
  private async tryAcquire(operation: string, allowRetry: boolean): Promise<LockAcquireResult> {
    // Ensure parent directory exists
    await mkdir(dirname(this.lockPath), { recursive: true });

    const lockInfo: LockInfo = {
      pid: process.pid,
      operation,
      acquiredAt: new Date().toISOString(),
      hostname: hostname(),
    };

    let created = false;
    try {
      await this.publish(JSON.stringify(lockInfo));
      created = true;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'EEXIST') {
        throw err;
      }
    }

    if (created) {
      this.released = false;

      // Create a release function that captures the lock path
      const lockPath = this.lockPath;
      const release = async () => {
        try {
          const content = await readFile(lockPath, 'utf-8');
          const info = JSON.parse(content) as LockInfo;
          if (info.pid === process.pid) {
            await unlink(lockPath);
          }
        } catch (err) {
          if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
            throw err;
          }
        }
      };

      return { acquired: true, release };
    }

    // Lockfile exists -- read it and check if holder is alive
    const raw = await this.readRaw();
    if (raw === null) {
      // Vanished between create and read -- retry
      if (allowRetry) return this.tryAcquire(operation, false);
      throw new LockError('Unable to read existing lockfile');
    }

    const existingInfo = parseLockInfo(raw);
    if (!existingInfo) {
      // Empty or unparsable. A young one is another acquirer mid-write: held.
      const ageMs = await this.lockAgeMs();
      if (ageMs !== null && ageMs < UNREADABLE_LOCK_GRACE_MS) {
        const holder: LockInfo = {
          pid: -1,
          operation: 'unknown (lockfile not yet readable)',
          acquiredAt: new Date(Date.now() - ageMs).toISOString(),
          hostname: '',
        };
        return {
          acquired: false,
          holder,
          message: 'Lockfile exists but is not yet readable (another skill-creator instance is acquiring it).',
        };
      }
      // Corrupt lockfile -- remove and retry
      if (allowRetry) {
        await this.removeIfUnchanged(raw);
        return this.tryAcquire(operation, false);
      }
      throw new LockError('Unable to read existing lockfile');
    }

    // Check if holding PID is alive
    if (!this.isPidAlive(existingInfo.pid)) {
      // Stale lock -- remove and retry
      if (allowRetry) {
        await this.removeIfUnchanged(raw);
        return this.tryAcquire(operation, false);
      }
      throw new LockError('Stale lock detected but retry exhausted');
    }

    // Lock is held by alive process
    return {
      acquired: false,
      holder: existingInfo,
      message: `Lock held by PID ${existingInfo.pid} (operation: ${existingInfo.operation}, acquired: ${existingInfo.acquiredAt}). Another skill-creator instance is running.`,
    };
  }

  /**
   * Create the lockfile with its full payload, failing with EEXIST if it
   * already exists. The payload goes to a private temp file that is then
   * hard-linked into place, so the lockfile is never visible empty. On a
   * filesystem without hard links, falls back to O_EXCL create + write.
   */
  private async publish(payload: string): Promise<void> {
    const tmpPath = `${this.lockPath}.${process.pid}.${randomUUID()}.tmp`;
    await writeFile(tmpPath, payload, { encoding: 'utf-8', flag: 'wx' });
    try {
      await link(tmpPath, this.lockPath);
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code === 'EEXIST') throw err;
      if (code !== 'EPERM' && code !== 'ENOTSUP' && code !== 'EOPNOTSUPP' && code !== 'ENOSYS') throw err;
      // No hard links here: O_CREAT | O_EXCL, then write.
      const handle = await open(this.lockPath, 'wx');
      try {
        await handle.writeFile(payload, 'utf-8');
      } finally {
        await handle.close();
      }
    } finally {
      try { await unlink(tmpPath); } catch { /* ignore */ }
    }
  }

  /** Raw lockfile content, or null if it does not exist. */
  private async readRaw(): Promise<string | null> {
    try {
      return await readFile(this.lockPath, 'utf-8');
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw err;
    }
  }

  /** Milliseconds since the lockfile was last modified, or null if it is gone. */
  private async lockAgeMs(): Promise<number | null> {
    try {
      const s = await stat(this.lockPath);
      return Math.max(0, Date.now() - s.mtimeMs);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw err;
    }
  }

  /**
   * Remove a stale or corrupt lockfile only if it is still the one that was
   * judged (content `expected`). The file is renamed aside first, so a fresh
   * lock published by another acquirer in the meantime is not deleted by
   * name; if the moved file is not the judged one, it is linked back.
   */
  private async removeIfUnchanged(expected: string): Promise<void> {
    const aside = `${this.lockPath}.${process.pid}.${randomUUID()}.stale`;
    try {
      await rename(this.lockPath, aside);
    } catch {
      return; // already gone (or not ours to move): the retry decides
    }
    let moved: string | null = null;
    try { moved = await readFile(aside, 'utf-8'); } catch { /* ignore */ }
    if (moved !== expected) {
      // Someone else's lock: put it back unless the slot was taken again.
      try { await link(aside, this.lockPath); } catch { /* ignore */ }
    }
    try { await unlink(aside); } catch { /* ignore */ }
  }

  /**
   * Check if a PID is alive using process.kill(pid, 0).
   *
   * Signal 0 checks existence without sending a signal.
   * EPERM means the process exists but belongs to another user (alive);
   * ESRCH, or any other error, means it is not a live holder.
   */
  private isPidAlive(pid: number): boolean {
    try {
      process.kill(pid, 0);
      return true;
    } catch (err) {
      return (err as NodeJS.ErrnoException).code === 'EPERM';
    }
  }
}

/** Parse lockfile content; null when empty, not JSON, or not a LockInfo. */
function parseLockInfo(content: string): LockInfo | null {
  try {
    const result = LockInfoSchema.safeParse(JSON.parse(content));
    return result.success ? (result.data as LockInfo) : null;
  } catch {
    return null;
  }
}
