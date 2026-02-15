import { describe, expect, it } from "vitest";
import { validateCommand } from "../src/safety";

describe("validateCommand", () => {
  it("allows safe command", () => {
    const result = validateCommand("npm run dev");
    expect(result.ok).toBe(true);
  });

  it("blocks dangerous command", () => {
    const result = validateCommand("rm -rf /");
    expect(result.ok).toBe(false);
  });
});
