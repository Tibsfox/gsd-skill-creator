---
name: ecosystem-alignment
description: Upstream version checking, agentskills.io spec compliance audit, Claude Code feature gap analysis. Activates on updates, version checks, or alignment work.
version: 1.0.0
type: skill
category: workflow
status: stable
origin: tibsfox
modified: false
first_seen: 2026-03-31
first_path: examples/skills/workflow/ecosystem-alignment/SKILL.md
superseded_by: null
---
# Ecosystem Alignment

Activates when checking upstream compatibility, auditing spec compliance, or aligning with platform updates.

## When to Trigger

- Claude Code version update detected
- User mentions "alignment", "upstream", "spec compliance", "version check"
- New agentskills.io spec changes published
- GSD upstream (@opengsd/gsd-core) version update

## Checklist

### 1. Version Check
```bash
claude --version                                   # Claude Code, installed
npm view @anthropic-ai/claude-code version         # Claude Code, latest
npm view @opengsd/gsd-core version engines.node    # gsd-core, latest and its Node floor
node --version
# gsd-core installs are found by their VERSION file and install manifest, not by npm:
for d in "${CLAUDE_CONFIG_DIR:-$HOME/.claude}" .claude; do
  [ -f "$d/gsd-core/VERSION" ] && echo "$d/gsd-core: $(cat "$d/gsd-core/VERSION")"
  [ -f "$d/get-shit-done/VERSION" ] && echo "$d/get-shit-done (pre-rename layout): $(cat "$d/get-shit-done/VERSION")"
  [ -f "$d/gsd-file-manifest.json" ] && node -e 'const p=require("path").resolve(process.argv[1]);const m=require(p);console.log(p, m.version, m.scope)' "$d/gsd-file-manifest.json"
done
```
`gsd_run` and `gsd-tools` on PATH can point at a different install than the one above; check `which gsd_run gsd-tools`.

### 2. Skill Description Compliance
Two bounds apply, and they are different:
- agentskills.io spec: `description` must be 1-1024 characters. Uploads to claude.ai and the Skills API reject anything else, and reject Claude Code-only frontmatter fields.
- Claude Code listing: `description` plus `when_to_use` is cut at 1,536 characters per entry (setting `skillListingMaxDescChars`), and the whole listing is held to about 1% of the context window, dropping the least-used descriptions first.

Measure the parsed value, not the first line: a folded `description: >` block reads as one character with `sed`.
```bash
node -e '
const fs=require("fs"),yaml=require("js-yaml");
for (const f of process.argv.slice(1)) {
  const m=fs.readFileSync(f,"utf8").match(/^---\n([\s\S]*?)\n---/); if(!m) { console.log("NO FRONTMATTER", f); continue; }
  const fm=yaml.load(m[1])||{}; const d=String(fm.description??""); const w=String(fm.when_to_use??"");
  if (d.length<1||d.length>1024) console.log("SPEC", d.length, f);
  if (d.length+w.length>1536) console.log("LISTING", d.length+w.length, f);
}' .claude/skills/*/SKILL.md
```

### 3. Hook System Audit
- Check all hook files exist (no dead references) and every registered event name is in the current Claude Code hooks reference.
- Verify CJS syntax (not ESM `import` in .js files).
- Test each hook executes without error.
- Policy hooks: a PreToolUse hook that times out or crashes does not block the call unless it sets `onFailure: "block"` (Claude Code 2.1.295 and later).
- Check the hook is not registered twice (project and user settings both run it).

### 4. Feature Gap Analysis
- Read the Claude Code changelog and the docs pages for skills, subagents, hooks, settings and plugins since the last alignment; read the gsd-core CHANGELOG since the last version checked.
- Compare our skill/agent/team patterns against platform capabilities.
- Identify platform features we're not using and our extensions that go beyond the platform.
- Document alignment opportunities.

## Output

Produce an alignment report documenting:
- Current versions (Claude Code, gsd-core and which install is in use, Node)
- Spec compliance status (descriptions within 1-1024; entries within the 1,536 listing cut)
- Hook health (dead refs, ESM issues, unknown event names, fail-open policy hooks, double registration)
- Feature gaps (what we should adopt, what we extend beyond)
- Action items ranked by priority
