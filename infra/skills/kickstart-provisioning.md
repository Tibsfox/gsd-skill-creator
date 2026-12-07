---
name: kickstart-provisioning
description: "Automates CentOS Stream 9 installation via kickstart templates with security hardening and role-based extensions. Use when provisioning VMs, creating kickstart files, or deploying OS images."
metadata:
  extensions:
    gsd-skill-creator:
      triggers:
        intents:
          - "kickstart.*deploy"
          - "provision.*centos"
          - "install.*os"
          - "base.*image"
          - "kickstart.*template"
        files:
          - "infra/scripts/deploy-kickstart.sh"
          - "infra/templates/kickstart/*.template"
        contexts:
          - "os provisioning"
          - "vm installation"
        threshold: 0.7
      token_budget: "1%"
      version: 1
      enabled: true
      plan_origin: "01-infrastructure-foundation"
      phase_origin: "171"
---

# Kickstart Provisioning

## Purpose

Automates CentOS Stream 9 installation using complete kickstart files (not fragile %include fragments). Renders role-based kickstart templates with security hardening, Java 21 packages for Minecraft VMs, and first-boot hooks. The deploy script renders kickstart files but does not serve HTTP -- the operator chooses the serving method.

## Capabilities

- Complete kickstart file rendering (no Anaconda %include dependencies)
- Role-based templates: base, minecraft (adds Java 21 and dedicated system user)
- Security hardening: firewalld, SELinux enforcing, minimal package set
- Minecraft system user with nologin shell at /opt/minecraft
- First-boot hook (50-minecraft-setup.sh) validates Java installation
- Template rendering via the general-purpose render-pxe-menu.sh renderer

## Key Scripts

| Script | Purpose |
|--------|---------|
| `infra/scripts/deploy-kickstart.sh` | Renders kickstart templates for PXE/HTTP serving |

## Dependencies

- PXE boot infrastructure (pxe-boot skill) for network-based installation
- Template files in `infra/templates/kickstart/`
- CentOS Stream 9 installation media (network or local mirror)
- Values file with hostname, network, and role configuration

## Usage Examples

**Render the kickstarts:**
```bash
infra/scripts/deploy-kickstart.sh --local-values infra/local/local-values.yaml --output-dir /var/www/html/kickstart
# Produces: base.ks and minecraft.ks (Java 21 and minecraft user) in the output directory
```

**Dry-run to preview the steps:**
```bash
infra/scripts/deploy-kickstart.sh --local-values infra/local/local-values.yaml --output-dir /var/www/html/kickstart --dry-run
# Shows what would be rendered without writing files
```

**Base and Minecraft roles:**
```bash
# One run renders both base.ks (minimal CentOS with security hardening) and
# minecraft.ks; the script has no per-role or hostname option.
```

## Test Cases

### Test 1: Minecraft role includes Java
- **Input:** Run `deploy-kickstart.sh --local-values infra/local/local-values.yaml --output-dir /tmp/ks`
- **Expected:** Rendered kickstart contains java-21-openjdk package
- **Verify:** `grep -c 'java-21' /tmp/ks/minecraft.ks` returns >= 1

### Test 2: Security hardening present
- **Input:** Render any role kickstart
- **Expected:** Output contains firewalld enabled, SELinux enforcing
- **Verify:** Check rendered output for `firewall --enabled` and `selinux --enforcing`

### Test 3: Minecraft system user creation
- **Input:** Render minecraft role kickstart
- **Expected:** User creation with nologin shell and /opt/minecraft home
- **Verify:** Check for `useradd` or `user` directive with `/sbin/nologin`

## Token Budget Rationale

1% budget is appropriate for deploy-kickstart.sh (~120 lines) which is primarily a template renderer with role-based logic. The kickstart templates themselves are static content that does not need to be loaded into context.
