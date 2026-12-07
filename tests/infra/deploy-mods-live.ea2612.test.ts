/**
 * ea2612 / e02-packs-infra-2 — deploy-mods.sh on a live (non-dry-run) run.
 *
 * Spec (the script's own header and usage text): a live run downloads Fabric API
 * and Syncmatica, verifies each SHA-256, configures Syncmatica, writes a mod
 * manifest that records the installed filenames, and walks all seven steps
 * ("[Step 7/7] Verify installation"); exit 0 means "mods deployed".
 *
 * Finding: under `set -euo pipefail`, install_mod "fabric-api" ends in
 *   eval "MOD_${mod_name^^}_FILENAME=${resolved_filename}"
 * which expands to `MOD_FABRIC-API_FILENAME=...`, not an assignment, so bash
 * exits 127 right after the Fabric jar is installed. The same eval also runs
 * shell syntax that arrives in the Modrinth-supplied filename.
 *
 * Harness: a stub `curl` on PATH serves a Modrinth version list and the jar
 * bytes from a temp directory; the server directory is a temp directory; no
 * network, no root. Linux only (bash 4 case-modification and sha256sum).
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const SCRIPT = join(REPO, 'infra/scripts/deploy-mods.sh');

const FABRIC_VERSION = '0.114.0+1.21.4';
const SYNC_VERSION = '1.4.2';
const FABRIC_BYTES = 'stub fabric-api jar bytes\n';
const SYNC_BYTES = 'stub syncmatica jar bytes\n';
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

const hasJq = spawnSync('jq', ['--version']).status === 0;
const runnable = process.platform === 'linux' && hasJq;

const CURL_STUB = `#!/usr/bin/env bash
out=""; url=""
while [ $# -gt 0 ]; do
  case "$1" in
    --version) echo "curl 0.0.0-stub"; exit 0 ;;
    -o) out="$2"; shift 2 ;;
    -H) shift 2 ;;
    -*) shift ;;
    *) url="$1"; shift ;;
  esac
done
case "$url" in
  */project/P7dR8mSH/version*) cat "$STUB_DIR/fabric.json" ;;
  */project/oNMIuGg5/version*) cat "$STUB_DIR/sync.json" ;;
  *fabric-download*) cp "$STUB_DIR/fabric.jar" "$out" ;;
  *sync-download*) cp "$STUB_DIR/sync.jar" "$out" ;;
  *) exit 22 ;;
esac
`;

interface Fixture {
  root: string;
  work: string;
  server: string;
  localValues: string;
  env: NodeJS.ProcessEnv;
}

function versionList(version: string, url: string, filename: string, bytes: string): string {
  return JSON.stringify([
    { version_number: version, files: [{ url, filename, hashes: { sha256: sha256(bytes) } }] },
  ]);
}

function makeFixture(root: string, fabricFilename: string): Fixture {
  const bin = join(root, 'bin');
  const stub = join(root, 'stub');
  const work = join(root, 'work');
  const server = join(root, 'server');
  for (const d of [bin, stub, work, server]) mkdirSync(d, { recursive: true });

  writeFileSync(join(bin, 'curl'), CURL_STUB);
  chmodSync(join(bin, 'curl'), 0o755);
  writeFileSync(join(stub, 'fabric.jar'), FABRIC_BYTES);
  writeFileSync(join(stub, 'sync.jar'), SYNC_BYTES);
  writeFileSync(
    join(stub, 'fabric.json'),
    versionList(FABRIC_VERSION, 'https://cdn.stub.invalid/fabric-download', fabricFilename, FABRIC_BYTES),
  );
  writeFileSync(
    join(stub, 'sync.json'),
    versionList(SYNC_VERSION, 'https://cdn.stub.invalid/sync-download', `syncmatica-${SYNC_VERSION}.jar`, SYNC_BYTES),
  );

  const localValues = join(root, 'mods.local-values');
  writeFileSync(
    localValues,
    [
      'minecraft_version: "1.21.4"',
      `fabric_api_version: "${FABRIC_VERSION}"`,
      `fabric_api_sha256: "${sha256(FABRIC_BYTES)}"`,
      `syncmatica_version: "${SYNC_VERSION}"`,
      `syncmatica_sha256: "${sha256(SYNC_BYTES)}"`,
      'modrinth_base_url: "https://api.stub.invalid/v2"',
      '',
    ].join('\n'),
  );

  return {
    root,
    work,
    server,
    localValues,
    env: { ...process.env, PATH: `${bin}:${process.env.PATH ?? ''}`, STUB_DIR: stub },
  };
}

function runDeploy(fx: Fixture) {
  return spawnSync('bash', [SCRIPT, '--local-values', fx.localValues, '--server-dir', fx.server], {
    cwd: fx.work,
    env: fx.env,
    encoding: 'utf8',
    timeout: 60_000,
  });
}

describe.skipIf(!runnable)('e02-packs-infra-2: deploy-mods.sh live run', () => {
  let root: string;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'ea2612-deploy-mods-'));
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('completes all seven steps and records both jar filenames in the manifest', () => {
    const fabricJar = `fabric-api-${FABRIC_VERSION}.jar`;
    const fx = makeFixture(root, fabricJar);
    const r = runDeploy(fx);
    const log = `${r.stdout}\n${r.stderr}`;

    expect(r.status, log).toBe(0);
    expect(log).toContain('Step 7/7');
    expect(existsSync(join(fx.server, 'mods', fabricJar))).toBe(true);
    expect(existsSync(join(fx.server, 'mods', `syncmatica-${SYNC_VERSION}.jar`))).toBe(true);

    const manifest = readFileSync(join(fx.server, 'mod-manifest.yaml'), 'utf8');
    expect(manifest).toContain(`filename: "${fabricJar}"`);
    expect(manifest).toContain(`filename: "syncmatica-${SYNC_VERSION}.jar"`);
    expect(manifest).not.toMatch(/filename: ""/);
  });

  it('never executes shell syntax carried in the Modrinth-supplied filename', () => {
    // No "/" in the payload, so the quoted mv into mods/ succeeds and the
    // filename reaches the code that records it. The marker path is relative
    // to the script's working directory (the fixture's work dir).
    const fx = makeFixture(root, 'fabric-api-$(touch ea2612-pwned-marker).jar');
    runDeploy(fx);
    expect(existsSync(join(fx.work, 'ea2612-pwned-marker'))).toBe(false);
  });
});
