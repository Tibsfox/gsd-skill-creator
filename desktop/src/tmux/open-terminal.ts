/**
 * Open the Terminal window: tmux when it is installed and works, otherwise a
 * raw PTY. Any failure on the tmux path (the check, the session, the PTY
 * spawn) falls back to the raw PTY, so a broken tmux setup never leaves the
 * window with only an error.
 */
export interface OpenTerminalDeps<T> {
  hasTmux: () => Promise<boolean>;
  createTmux: (container: HTMLElement, id: string) => Promise<T>;
  createRaw: (container: HTMLElement, id: string) => Promise<T>;
  warn?: (message: string, err?: unknown) => void;
}

export async function openTerminal<T>(
  container: HTMLElement,
  id: string,
  deps: OpenTerminalDeps<T>,
): Promise<{ handle: T; mode: "tmux" | "raw" }> {
  const warn = deps.warn ?? ((m: string, e?: unknown) => console.warn(m, e));
  let tmuxAvailable = false;
  try {
    tmuxAvailable = await deps.hasTmux();
  } catch (err) {
    warn("[Terminal] tmux check failed, falling back to raw PTY", err);
  }
  if (tmuxAvailable) {
    try {
      return { handle: await deps.createTmux(container, id), mode: "tmux" };
    } catch (err) {
      warn("[Terminal] tmux terminal failed, falling back to raw PTY", err);
      container.replaceChildren();
    }
  } else {
    warn("[Terminal] tmux not available, falling back to raw PTY");
  }
  return { handle: await deps.createRaw(container, id), mode: "raw" };
}
