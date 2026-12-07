/**
 * ea2612 finding i01-desktop-tauri-2: the intelligence IPC client must reach
 * the Tauri command path inside the GSD-OS shell.
 *
 * Spec: src-tauri/tauri.conf.json sets "withGlobalTauri": false, so Tauri v2
 * does NOT inject window.__TAURI__; it injects only window.__TAURI_INTERNALS__
 * (whose invoke(cmd, args, options) is what @tauri-apps/api/core's invoke()
 * calls). In that environment invoke() must go through the Tauri path and must
 * never fall back to fetch('/api/intelligence/invoke'), which only the browser
 * dashboard server (scripts/serve-dashboard.mjs) answers.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { intelligenceIpc, setIpcEgressContext } from '../ipc.js';

type G = Record<string, unknown>;

describe('intelligence ipc under Tauri v2 with withGlobalTauri=false (ea2612)', () => {
  const internalsInvoke = vi.fn();
  const fetchSpy = vi.fn();

  beforeEach(() => {
    setIpcEgressContext(undefined);
    internalsInvoke.mockReset();
    fetchSpy.mockReset();
    fetchSpy.mockRejectedValue(new Error('fetch must not be used inside the Tauri shell'));
    // Exactly what the shell provides: __TAURI_INTERNALS__, no __TAURI__.
    delete (globalThis as G).__TAURI__;
    (globalThis as G).__TAURI_INTERNALS__ = {
      invoke: internalsInvoke,
      transformCallback: vi.fn(() => 1),
      unregisterCallback: vi.fn(),
      convertFileSrc: vi.fn((p: string) => p),
    };
    // In the webview, window === globalThis.
    vi.stubGlobal('window', globalThis);
    vi.stubGlobal('fetch', fetchSpy);
  });

  afterEach(() => {
    delete (globalThis as G).__TAURI_INTERNALS__;
    delete (globalThis as G).__TAURI__;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    setIpcEgressContext(undefined);
  });

  it('routes an intelligence_* command through __TAURI_INTERNALS__.invoke, not fetch', async () => {
    const projects = [{ id: 'p1' }];
    internalsInvoke.mockResolvedValue(projects);

    const result = await intelligenceIpc.listProjects('recent');

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(internalsInvoke).toHaveBeenCalledTimes(1);
    expect(internalsInvoke.mock.calls[0][0]).toBe('intelligence_list_projects');
    expect(internalsInvoke.mock.calls[0][1]).toEqual({ sort: 'recent' });
    expect(result).toEqual(projects);
  });

  it('routes an atlas_* command through __TAURI_INTERNALS__.invoke, not fetch', async () => {
    internalsInvoke.mockResolvedValue(null);

    await intelligenceIpc.getSymbol('sym-1' as never);

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(internalsInvoke).toHaveBeenCalledTimes(1);
    expect(internalsInvoke.mock.calls[0][0]).toBe('atlas_get_symbol');
    expect(internalsInvoke.mock.calls[0][1]).toEqual({ id: 'sym-1' });
  });
});
