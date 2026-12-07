/**
 * Manifest patching utilities shared by ProposalDryRunner and ResolverOrchestrator.
 *
 * Uses simple text substitution to preserve formatting and comments, except
 * for npm: package.json is edited as JSON, restricted to the dependency
 * sections, and re-serialized. The re-serialized file keeps its indentation
 * (detected from the first indented key), its line-ending style (CRLF or LF),
 * a leading byte-order mark and the presence of a final newline. It does not
 * keep any other layout: inline arrays or objects are expanded one element per
 * line, spacing inside a line is normalized, string escape sequences are
 * re-serialized, duplicate keys are collapsed (last value wins) and
 * integer-like keys move first. A manifest that is not strict
 * JSON (comments, trailing commas) is rejected with an Error naming the
 * manifest.
 * Throws when the target package is not found in the manifest.
 */

import type { ChangeType } from './types.js';
import type { Ecosystem } from '../dependency-auditor/types.js';

/**
 * Escape every regex metacharacter so package names containing `.`, `+`, `*`,
 * `(`, etc. (legal in cargo/conda/gem/pypi) are matched literally rather than
 * as patterns. Without this, a package literally named "lib*" or "foo.bar"
 * either silently mis-matches sibling packages or fails to match at all.
 */
function escapeRegExp(s: string): string {
  return s.replace(/[\\^$.*+?()[\]{}|/-]/g, '\\$&');
}

const NPM_DEP_SECTIONS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
] as const;

/**
 * Apply `mutate` to every npm dependency section that lists `packageName`.
 * Returns the re-serialized manifest and whether any section matched.
 */
function editNpmDependencies(
  content: string,
  packageName: string,
  mutate: (section: Record<string, unknown>) => void,
): { content: string; matched: boolean } {
  const bom = content.startsWith('\uFEFF') ? '\uFEFF' : '';
  const body = content.slice(bom.length);
  let manifest: Record<string, unknown>;
  try {
    manifest = JSON.parse(body) as Record<string, unknown>;
  } catch (err) {
    throw new Error(`npm manifest is not valid JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
  let matched = false;
  for (const key of NPM_DEP_SECTIONS) {
    const section = manifest[key];
    if (section && typeof section === 'object' && !Array.isArray(section)
      && Object.prototype.hasOwnProperty.call(section, packageName)) {
      mutate(section as Record<string, unknown>);
      matched = true;
    }
  }
  if (!matched) return { content, matched };
  const indentMatch = /^([ \t]+)"/m.exec(body);
  const indent = indentMatch ? indentMatch[1] : body.includes('\n') ? 2 : 0;
  const trailing = body.endsWith('\n') ? '\n' : '';
  let out = JSON.stringify(manifest, null, indent) + trailing;
  // JSON.stringify escapes newlines inside strings, so every \n here is layout.
  if (body.includes('\r\n')) out = out.replace(/\n/g, '\r\n');
  return { content: bom + out, matched };
}

export function patchManifest(
  content: string,
  packageName: string,
  proposedVersion: string,
  changeType: ChangeType,
  ecosystem: Ecosystem,
): string {
  if (changeType === 'remove') {
    return removePackageFromManifest(content, packageName, ecosystem);
  }

  const escapedName = escapeRegExp(packageName);

  switch (ecosystem) {
    case 'npm': {
      const { content: patched, matched } = editNpmDependencies(content, packageName, (section) => {
        section[packageName] = proposedVersion;
      });
      if (!matched) {
        throw new Error(`Package '${packageName}' not found in npm manifest`);
      }
      return patched;
    }

    case 'cargo': {
      const re = new RegExp(`(${escapedName}\\s*=\\s*(?:\\{[^}]*version\\s*=\\s*|"))[^"]*("?)`, 'g');
      const patched = content.replace(re, `$1${proposedVersion}$2`);
      if (patched === content) {
        throw new Error(`Package '${packageName}' not found in Cargo.toml`);
      }
      return patched;
    }

    case 'pypi': {
      // PyPI normalization: '-', '_', '.' are interchangeable per PEP 503.
      // Match any single separator at each position by replacing the
      // already-escaped variants with a [-_.] character class.
      const normalized = escapedName.replace(/\\[-_.]/g, '[-_.]');
      // Anchored to line start so a package whose name merely ends with
      // this one (types-requests vs requests) is left alone.
      const re = new RegExp(`^(${normalized})[>=<~!]+[\\d.*]+`, 'gim');
      const patched = content.replace(re, `$1==${proposedVersion}`);
      if (patched === content) {
        throw new Error(`Package '${packageName}' not found in requirements.txt`);
      }
      return patched;
    }

    case 'rubygems': {
      const re = new RegExp(`(gem\\s+['"]${escapedName}['"]\\s*,\\s*['"])[^'"]*(['"])`, 'g');
      const patched = content.replace(re, `$1${proposedVersion}$2`);
      if (patched === content) {
        throw new Error(`Package '${packageName}' not found in Gemfile`);
      }
      return patched;
    }

    case 'conda': {
      const re = new RegExp(`(- ${escapedName}=)[^\\n]*`, 'g');
      const patched = content.replace(re, `$1${proposedVersion}`);
      if (patched === content) {
        throw new Error(`Package '${packageName}' not found in environment.yml`);
      }
      return patched;
    }
  }
}

function removePackageFromManifest(
  content: string,
  packageName: string,
  ecosystem: Ecosystem,
): string {
  const escapedName = escapeRegExp(packageName);

  switch (ecosystem) {
    case 'npm': {
      return editNpmDependencies(content, packageName, (section) => {
        delete section[packageName];
      }).content;
    }
    case 'pypi': {
      const normalized = escapedName.replace(/\\[-_.]/g, '[-_.]');
      // The lookahead stops a prefix match on a longer name
      // (requests vs requests-oauthlib).
      return content.replace(new RegExp(`^${normalized}(?![A-Za-z0-9._-])[^\\n]*\\n?`, 'gim'), '');
    }
    case 'cargo': {
      return content.replace(new RegExp(`^${escapedName}\\s*=.*\\n?`, 'gm'), '');
    }
    case 'rubygems': {
      return content.replace(new RegExp(`^\\s*gem\\s+['"]${escapedName}['"][^\\n]*\\n?`, 'gm'), '');
    }
    case 'conda': {
      return content.replace(new RegExp(`^\\s*-\\s*${escapedName}[^\\n]*\\n?`, 'gm'), '');
    }
  }
}
