import { existsSync, readFileSync } from "node:fs";
import type { TaskProfile } from "./types";

export const DEFAULT_CONFIG_FILE = "voxrunner.tasks.json";

function isTaskProfile(value: unknown): value is TaskProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Partial<TaskProfile>;
  return (
    typeof profile.id === "string" &&
    Array.isArray(profile.phrases) &&
    profile.phrases.every((phrase) => typeof phrase === "string") &&
    typeof profile.command === "string" &&
    (typeof profile.cwd === "undefined" || typeof profile.cwd === "string")
  );
}

export function loadProfiles(path: string): TaskProfile[] {
  if (!existsSync(path)) {
    throw new Error(`Config file not found: ${path}`);
  }

  const raw = readFileSync(path, "utf8");
  const parsed = JSON.parse(raw) as unknown;
  if (!Array.isArray(parsed)) {
    throw new Error("Config must be an array of task profiles.");
  }

  const profiles = parsed.filter(isTaskProfile);
  if (profiles.length === 0) {
    throw new Error("No valid task profiles found.");
  }

  return profiles;
}
