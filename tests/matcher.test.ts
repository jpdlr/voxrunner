import { describe, expect, it } from "vitest";
import { matchTranscript } from "../src/matcher";

const profiles = [
  { id: "dev", phrases: ["start dev server", "run local api"], command: "npm run dev" },
  { id: "tests", phrases: ["run test suite", "execute tests"], command: "npm test" }
];

describe("matchTranscript", () => {
  it("matches transcript to strongest profile", () => {
    const match = matchTranscript("please start the dev server", profiles);
    expect(match?.profile.id).toBe("dev");
    expect(match?.score).toBeGreaterThan(0);
  });

  it("returns null for empty transcript", () => {
    const match = matchTranscript("", profiles);
    expect(match).toBeNull();
  });
});
