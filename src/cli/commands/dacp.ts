function showDacpHelp(): void {
  console.log(`
skill-creator dacp - Manage DACP communication protocol

Usage:
  skill-creator dacp <command> [options]
  skill-creator dp <command> [options]

Commands:
  status, s             Show DACP state (bundles, fidelity, drift)
  set-level, sl         Set fidelity level override for a pattern
  history, h            Show handoff history for a pattern
  analyze, a            Trigger retrospective analysis
  export-templates, et  Export bundle templates
  drift-check, dc       Advisory semantic-channel drift check on a bundle
  catalog               Inventory skill scripts and schemas (list, search)

Examples:
  skill-creator dacp status
  skill-creator dp s --json
  skill-creator dacp set-level "planner->executor:task" 3
  skill-creator dacp history "planner->executor:task" --last 5
  skill-creator dacp analyze
  skill-creator dacp export-templates --format=yaml
  skill-creator dacp drift-check --bundle ./bundle-v2 --baseline ./bundle-v1
  skill-creator dacp catalog list --skills-dir project-claude/skills

Use 'skill-creator dacp <command> --help' for command-specific help.
`);
}

export async function dacpCommand(args: string[]): Promise<number> {
  const subcommand = args[1];
  const subArgs = args.slice(2);

  switch (subcommand) {
    case 'status':
    case 's': {
      const { dacpStatusCommand } = await import('./dacp-status.js');
      return dacpStatusCommand(subArgs);
    }
    case 'set-level':
    case 'sl': {
      const { dacpSetLevelCommand } = await import('./dacp-set-level.js');
      return dacpSetLevelCommand(subArgs);
    }
    case 'history':
    case 'h': {
      const { dacpHistoryCommand } = await import('./dacp-history.js');
      return dacpHistoryCommand(subArgs);
    }
    case 'analyze':
    case 'a': {
      const { dacpAnalyzeCommand } = await import('./dacp-analyze.js');
      return dacpAnalyzeCommand(subArgs);
    }
    case 'export-templates':
    case 'et': {
      const { dacpExportTemplatesCommand } = await import('./dacp-export-templates.js');
      return dacpExportTemplatesCommand(subArgs);
    }
    case 'drift-check':
    case 'dc': {
      const { dacpDriftCheckCommand } = await import('./dacp-drift-check.js');
      return dacpDriftCheckCommand(subArgs);
    }
    case 'catalog': {
      const { dacpCatalogCommand } = await import('./dacp-catalog.js');
      return dacpCatalogCommand(subArgs);
    }
    default:
      // A bare `dacp` invocation prints help and exits 0; an unknown
      // subcommand is a usage error and exits non-zero. (CLI-4)
      if (subcommand !== undefined) {
        console.error(`Unknown dacp subcommand: ${subcommand}`);
      }
      showDacpHelp();
      return subcommand === undefined ? 0 : 1;
  }
}
