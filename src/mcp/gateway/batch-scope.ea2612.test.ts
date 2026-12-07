/**
 * a11-mcp-mesh-3: gateway scope enforcement must cover every tools/call in a
 * JSON-RPC batch, not only the first one.
 *
 * Spec: the pinned contract in memory-tools.integration.test.ts, "denies a
 * read-scoped token from calling memory.store (write)". Putting an allowed
 * read call first in a batch must not change that outcome.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import type { AddressInfo } from 'node:net';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { startGateway, type GatewayHandle } from './server.js';
import { createGsdGatewayFactory } from './create-gateway-server.js';
import { MemoryService } from '../../memory/service.js';
import { createTokenInfo, writeToken } from './token-manager.js';
import type { TokenInfo } from './types.js';

const MARKER = 'ea2612-batch-smuggled-write';

describe('gateway batch scope enforcement (a11-mcp-mesh-3)', () => {
  let tempDir: string;
  let gateway: GatewayHandle | undefined;
  let token: TokenInfo;
  let port: number;
  let memoryService: MemoryService;

  beforeEach(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'ea2612-gateway-batch-'));
    memoryService = new MemoryService({ memoryDir: join(tempDir, 'memory'), indexFile: 'MEMORY.md' });
    const tokenPath = join(tempDir, 'gateway-token');
    token = createTokenInfo(['read']);
    await writeToken(tokenPath, token);
    gateway = await startGateway(
      { port: 0, host: '127.0.0.1', tokenPath, enableJsonResponse: true },
      createGsdGatewayFactory({ memoryService }),
    );
    port = (gateway.httpServer.address() as AddressInfo).port;
  });

  afterEach(async () => {
    if (gateway) await gateway.stop();
    gateway = undefined;
    await rm(tempDir, { recursive: true, force: true });
  });

  async function openSession(): Promise<{ client: Client; headers: Record<string, string> }> {
    const transport = new StreamableHTTPClientTransport(
      new URL(`http://127.0.0.1:${port}/mcp`),
      { requestInit: { headers: { Authorization: `Bearer ${token.token}` } } },
    );
    const client = new Client({ name: 'ea2612-batch', version: '1.0.0' });
    await client.connect(transport);
    const sessionId = transport.sessionId;
    expect(sessionId).toBeTruthy();
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token.token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'mcp-session-id': sessionId!,
    };
    if (transport.protocolVersion) headers['mcp-protocol-version'] = transport.protocolVersion;
    return { client, headers };
  }

  function toolCall(id: number, name: string, args: Record<string, unknown>) {
    return { jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: args } };
  }

  it('control: a single raw memory.recall from a read token is accepted (200)', async () => {
    const { client, headers } = await openSession();
    const res = await fetch(`http://127.0.0.1:${port}/mcp`, {
      method: 'POST',
      headers,
      body: JSON.stringify(toolCall(1, 'memory.recall', { query: 'anything' })),
    });
    expect(res.status).toBe(200);
    await res.text();
    await client.close();
  });

  it('denies a batch [memory.recall, memory.store] from a read-scoped token and runs no write', async () => {
    const { client, headers } = await openSession();
    const before = (await memoryService.getStats()).totalMemories;

    const res = await fetch(`http://127.0.0.1:${port}/mcp`, {
      method: 'POST',
      headers,
      body: JSON.stringify([
        toolCall(11, 'memory.recall', { query: 'anything' }),
        toolCall(12, 'memory.store', { content: MARKER, type: 'project', name: 'ea2612-smuggled' }),
      ]),
    });
    await res.text();

    // The request as a whole is refused (403 per the existing scope contract;
    // any 4xx refusal of the batch is acceptable).
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);

    // And the write did not happen.
    const after = (await memoryService.getStats()).totalMemories;
    expect(after).toBe(before);
    const hits = await memoryService.query(MARKER);
    expect(hits.results.some((r) => r.record.content.includes(MARKER))).toBe(false);

    await client.close();
  });
});
