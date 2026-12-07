/**
 * a12-safety-staging-2: FileLock must grant the lock to at most one holder.
 *
 * Spec: ACL-07 (file header) "File-based locks prevent concurrent CLI
 * operations" and the acquire() contract "If lockfile exists and holding PID
 * is alive, returns failure". A lockfile that another acquirer has created
 * with O_EXCL but not yet written is held, not corrupt; and a holder PID that
 * exists but belongs to another user (kill(pid, 0) -> EPERM) is alive.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdtemp, open, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { FileLock, LockError } from './file-lock.js';

async function attempt(lock: FileLock, op: string): Promise<boolean> {
  try {
    const r = await lock.acquire(op);
    if (r.acquired) await r.release();
    return r.acquired;
  } catch (err) {
    // Refusing by throwing LockError is also an acceptable "not granted".
    expect(err).toBeInstanceOf(LockError);
    return false;
  }
}

describe('FileLock single-holder guarantee (a12-safety-staging-2)', () => {
  let dir: string;
  let lockPath: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'ea2612-file-lock-'));
    lockPath = join(dir, '.skill-creator.lock');
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(dir, { recursive: true, force: true });
  });

  it('does not grant the lock while another acquirer has created but not yet written the lockfile', async () => {
    // Acquirer A is between open(lockPath, 'wx') and handle.writeFile(...).
    const handleA = await open(lockPath, 'wx');
    try {
      const granted = await attempt(new FileLock(lockPath), 'second');
      expect(granted).toBe(false);

      // A then completes its write; the file on disk must still be A's lock,
      // i.e. B must not have unlinked it and published its own.
      const payloadA = JSON.stringify({
        pid: process.pid,
        operation: 'first',
        acquiredAt: new Date().toISOString(),
        hostname: 'host-a',
      });
      await handleA.writeFile(payloadA, 'utf-8');
      expect(await readFile(lockPath, 'utf-8')).toBe(payloadA);
    } finally {
      await handleA.close();
    }
  });

  it('treats a holder PID that exists but is not signalable (EPERM) as alive', async () => {
    const foreignPid = 424242;
    await writeFile(
      lockPath,
      JSON.stringify({
        pid: foreignPid,
        operation: 'other-user-op',
        acquiredAt: new Date().toISOString(),
        hostname: 'same-host',
      }),
      'utf-8',
    );

    const realKill = process.kill.bind(process);
    vi.spyOn(process, 'kill').mockImplementation(((pid: number, signal?: string | number) => {
      if (pid === foreignPid) {
        const err = new Error('kill EPERM') as NodeJS.ErrnoException;
        err.code = 'EPERM';
        throw err;
      }
      return realKill(pid, signal as NodeJS.Signals | number | undefined);
    }) as typeof process.kill);

    const result = await new FileLock(lockPath).acquire('mine');

    expect(result.acquired).toBe(false);
    if (result.acquired) await result.release();
    // The other user's lockfile must be left in place.
    const onDisk = JSON.parse(await readFile(lockPath, 'utf-8')) as { pid: number };
    expect(onDisk.pid).toBe(foreignPid);
  });

  it('control: a holder PID that does not exist (ESRCH) is still treated as stale', async () => {
    const deadPid = 434343;
    await writeFile(
      lockPath,
      JSON.stringify({
        pid: deadPid,
        operation: 'crashed-op',
        acquiredAt: new Date(Date.now() - 60_000).toISOString(),
        hostname: 'same-host',
      }),
      'utf-8',
    );

    const realKill = process.kill.bind(process);
    vi.spyOn(process, 'kill').mockImplementation(((pid: number, signal?: string | number) => {
      if (pid === deadPid) {
        const err = new Error('kill ESRCH') as NodeJS.ErrnoException;
        err.code = 'ESRCH';
        throw err;
      }
      return realKill(pid, signal as NodeJS.Signals | number | undefined);
    }) as typeof process.kill);

    const result = await new FileLock(lockPath).acquire('mine');
    expect(result.acquired).toBe(true);
    if (result.acquired) await result.release();
  });
});
