/**
 * ea2612 / a08-intelligence-1 — browser-mode IPC bridge must not run commands
 * for cross-site or non-JSON POSTs, and must not dispatch inherited
 * Object.prototype members as commands.
 *
 * Spec:
 *   - Same-origin policy / CORS: a cross-site form or fetch with Content-Type
 *     text/plain is a "simple request" that reaches the server with no
 *     preflight, so the server itself must refuse it. The dashboard client
 *     (src/intelligence/ipc.ts) always sends Content-Type: application/json
 *     from the dashboard's own origin; anything else is rejected (415 for the
 *     wrong media type, 403 for a foreign Origin) and has no effect.
 *   - The command table is a closed catalog: a name that is not one of its own
 *     commands (e.g. "constructor") is an unknown command → 404.
 * A same-origin JSON request still works (positive control).
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createIntelligenceBridge } from '../dashboard-bridge.js';
import { KBStore } from '../kb/store.js';
import type { ProjectId } from '../types.js';

interface MockResponse {
  status: number | null;
  body: string;
  writeHead(s: number, h?: Record<string, string>): MockResponse;
  end(b?: string): MockResponse;
}

function makeRes(): MockResponse {
  const res: MockResponse = {
    status: null,
    body: '',
    writeHead(s) {
      res.status = s;
      return res;
    },
    end(b) {
      res.body = b ?? '';
      return res;
    },
  };
  return res;
}

type BridgeRequest = { method: string; url: string; headers: Record<string, string> };

const HOST = '127.0.0.1:3030';
const SAME_ORIGIN = 'http://' + HOST;

function request(headers: Record<string, string>): BridgeRequest {
  return { method: 'POST', url: '/api/intelligence/invoke', headers: { host: HOST, ...headers } };
}

let tmpDir: string;
let kb: KBStore;
let bridge: ReturnType<typeof createIntelligenceBridge>;

async function invoke(req: BridgeRequest, payload: unknown): Promise<MockResponse> {
  const res = makeRes();
  await bridge.handle(req, res, JSON.stringify(payload));
  return res;
}

function registerPayload(id: string) {
  return {
    cmd: 'intelligence_register_project',
    args: {
      project: {
        id,
        name: 'Injected',
        path: join(tmpDir, 'injected-' + id),
        branch: 'dev',
        kind: 'code',
        priority: 'med',
        last_activity_at: new Date().toISOString(),
      },
    },
  };
}

describe('a08-intelligence-1: dashboard bridge request gating', () => {
  beforeEach(async () => {
    tmpDir = mkdtempSync(join(tmpdir(), 'ea2612-bridge-'));
    kb = new KBStore({ registryPath: join(tmpDir, 'registry.db') });
    await kb.ensureRegistry();
    bridge = createIntelligenceBridge(tmpDir, { kb });
  });

  afterEach(() => {
    try { bridge.close(); } catch { /* ignore */ }
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it('positive control: a same-origin application/json request is served', async () => {
    const res = await invoke(
      request({ origin: SAME_ORIGIN, 'content-type': 'application/json' }),
      { cmd: 'intelligence_list_projects', args: {} },
    );
    expect(res.status).toBe(200);
  });

  it('rejects a text/plain POST (no-preflight cross-site form) and runs nothing', async () => {
    const id = 'P-ea2612-plain';
    const res = await invoke(request({ 'content-type': 'text/plain' }), registerPayload(id));
    expect([403, 415]).toContain(res.status);
    expect(await kb.getProject(id as ProjectId)).toBeNull();
    expect(existsSync(join(tmpDir, 'injected-' + id))).toBe(false);
  });

  it('rejects a JSON POST from a foreign Origin with 403 and runs nothing', async () => {
    const id = 'P-ea2612-foreign';
    const res = await invoke(
      request({ origin: 'https://attacker.example', 'content-type': 'application/json' }),
      registerPayload(id),
    );
    expect(res.status).toBe(403);
    expect(await kb.getProject(id as ProjectId)).toBeNull();
    expect(existsSync(join(tmpDir, 'injected-' + id))).toBe(false);
  });

  it('treats an inherited Object.prototype member ("constructor") as an unknown command (404)', async () => {
    const res = await invoke(
      request({ origin: SAME_ORIGIN, 'content-type': 'application/json' }),
      { cmd: 'constructor', args: {} },
    );
    expect(res.status).toBe(404);
  });
});
