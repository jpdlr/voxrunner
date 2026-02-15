import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, describe, expect, it } from "vitest";
import { loadProfiles } from "../src/config";

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("loadProfiles", () => {
  it("loads profiles from file", () => {
    const dir = mkdtempSync(join(tmpdir(), "voxrunner-"));
    tempDirs.push(dir);
    const file = join(dir, "tasks.json");
    writeFileSync(file, JSON.stringify([{ id: "dev", phrases: ["start dev"], command: "npm run dev" }]));

    const profiles = loadProfiles(file);
    expect(profiles).toHaveLength(1);
    expect(profiles[0].id).toBe("dev");
  });

  it("throws for invalid payload", () => {
    const dir = mkdtempSync(join(tmpdir(), "voxrunner-"));
    tempDirs.push(dir);
    const file = join(dir, "tasks.json");
    writeFileSync(file, JSON.stringify({ bad: true }));

    expect(() => loadProfiles(file)).toThrow();
  });
});
