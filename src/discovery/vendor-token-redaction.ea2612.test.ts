/**
 * ea2612 / a06-integration-6 — redactSecrets must remove vendor tokens that
 * reach drafted skill bodies through session-parser.
 *
 * Spec: the token formats the vendors document —
 *   - Anthropic API keys: `sk-ant-` prefix (e.g. sk-ant-api03-…), body of
 *     letters, digits, '-' and '_'.
 *   - GitHub fine-grained personal access tokens: `github_pat_` prefix.
 *   - RFC 6750 bearer tokens: `Authorization: Bearer <opaque token>` — the
 *     token is opaque and need not be a dotted JWT.
 *   - Header / YAML-style assignments (`x-api-key: …`, `api_key: …`) carry
 *     the same secret as the `=` form the module already handles.
 * Only the absence of the raw secret is asserted; replacement labels are free.
 * Fixtures are assembled at runtime so no literal token sits in the source.
 */
import { describe, it, expect } from 'vitest';
import { redactSecrets } from './discovery-safety.js';

const BODY = 'Ab3-dE5_fG7hJ9kL2mN4pQ6rS8tU0vW1xY3zA5bC7dE9fG';

function expectFullyRedacted(input: string, secret: string): void {
  const out = redactSecrets(input);
  expect(out).not.toContain(secret);
  // Partial redaction (only a prefix or only the tail) must not pass either.
  expect(out).not.toContain(secret.slice(0, 20));
  expect(out).not.toContain(secret.slice(-16));
}

describe('a06-integration-6: vendor token redaction', () => {
  it('redacts a bare Anthropic API key in prose', () => {
    const key = 'sk-' + 'ant-api03-' + BODY;
    expectFullyRedacted('my key is ' + key + ' please use it', key);
  });

  it('redacts a GitHub fine-grained personal access token', () => {
    const token = 'github' + '_pat_' + '11ABCDEFG0123456789abc' + '_' + 'Zx9Yw8Vu7Ts6Rq5Po4Nm3Lk2Ji1Hg0FeDcBa9876543210zyxwvutsrqponmlk';
    expectFullyRedacted('export GH=' + token, token);
    expectFullyRedacted('token is ' + token, token);
  });

  it('redacts an opaque (non-JWT) bearer token', () => {
    const token = '0123456789abcdef'.repeat(2);
    expectFullyRedacted('Authorization: Bearer ' + token, token);
  });

  it('redacts an Anthropic key given as an x-api-key header', () => {
    const key = 'sk-' + 'ant-api03-' + BODY;
    expectFullyRedacted('curl -H "x-api-key: ' + key + '" https://api.example.invalid', key);
  });

  it('redacts an api_key given with a colon separator', () => {
    const value = 'Q7w8E9r0T1y2U3i4';
    expectFullyRedacted('api_key: ' + value, value);
  });

  it('still leaves ordinary prose alone', () => {
    const text = 'The bearer of this letter is a friend; the key is under the mat.';
    expect(redactSecrets(text)).toBe(text);
  });
});
