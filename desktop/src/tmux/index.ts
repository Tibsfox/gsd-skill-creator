// tmux module public API
export { tmuxHasTmux, tmuxListSessions, tmuxEnsureSession } from "./tmux-bridge";
export { createTmuxTerminal } from "./tmux-terminal";
export { openTerminal } from "./open-terminal";
export type { OpenTerminalDeps } from "./open-terminal";
export type { TmuxTerminalHandle } from "./tmux-terminal";
export type { TmuxSessionInfo, TmuxTerminalConfig } from "./types";
export { DEFAULT_SESSION_NAME } from "./types";
