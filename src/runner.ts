import { spawn } from "node:child_process";
import type { TaskProfile } from "./types";

export async function runProfile(profile: TaskProfile): Promise<number> {
  return await new Promise((resolve) => {
    const child = spawn(profile.command, {
      cwd: profile.cwd,
      stdio: "inherit",
      shell: true
    });

    child.on("close", (code) => resolve(code ?? 1));
  });
}
