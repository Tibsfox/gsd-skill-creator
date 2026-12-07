import { describe, it, expect, vi } from "vitest";
import { openTerminal } from "./open-terminal";

// i01-desktop-tauri-1: a host with tmux must still get a terminal when the
// tmux path fails, and the failed attempt must not stay in the container.
type H = { dispose: () => Promise<void> };
const handle = (): H => ({ dispose: vi.fn().mockResolvedValue(undefined) });

function deps(over: Partial<Parameters<typeof openTerminal>[2]> = {}) {
  return {
    hasTmux: vi.fn().mockResolvedValue(true),
    createTmux: vi.fn().mockResolvedValue(handle()),
    createRaw: vi.fn().mockResolvedValue(handle()),
    warn: vi.fn(),
    ...over,
  };
}

describe("openTerminal", () => {
  it("uses tmux when it is available and works", async () => {
    const d = deps();
    const el = document.createElement("div");
    const r = await openTerminal(el, "w1", d);
    expect(r.mode).toBe("tmux");
    expect(d.createTmux).toHaveBeenCalledWith(el, "w1");
    expect(d.createRaw).not.toHaveBeenCalled();
  });

  it("uses the raw PTY when tmux is not installed", async () => {
    const d = deps({ hasTmux: vi.fn().mockResolvedValue(false) });
    const r = await openTerminal(document.createElement("div"), "w2", d);
    expect(r.mode).toBe("raw");
    expect(d.createTmux).not.toHaveBeenCalled();
  });

  it("falls back to the raw PTY when the tmux terminal fails, with a cleared container", async () => {
    const el = document.createElement("div");
    const d = deps({
      createTmux: vi.fn().mockImplementation(async (c: HTMLElement) => {
        c.appendChild(document.createElement("canvas")); // xterm opened, then failed
        throw new Error("shell 'tmux' not in pty_open allowlist");
      }),
      createRaw: vi.fn().mockImplementation(async (c: HTMLElement) => {
        expect(c.childElementCount).toBe(0);
        return handle();
      }),
    });
    const r = await openTerminal(el, "w3", d);
    expect(r.mode).toBe("raw");
    expect(d.createRaw).toHaveBeenCalledWith(el, "w3");
    expect(d.warn).toHaveBeenCalled();
  });

  it("falls back when the tmux check itself fails", async () => {
    const d = deps({ hasTmux: vi.fn().mockRejectedValue(new Error("ipc")) });
    const r = await openTerminal(document.createElement("div"), "w4", d);
    expect(r.mode).toBe("raw");
  });

  it("propagates the error when the raw PTY fails too", async () => {
    const d = deps({
      createTmux: vi.fn().mockRejectedValue(new Error("tmux")),
      createRaw: vi.fn().mockRejectedValue(new Error("raw")),
    });
    await expect(openTerminal(document.createElement("div"), "w5", d)).rejects.toThrow("raw");
  });
});
