#!/usr/bin/env node
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { resolve } from "node:path";
import { DEFAULT_CONFIG_FILE, loadProfiles } from "./config";
import { matchTranscript } from "./matcher";
import { runProfile } from "./runner";
import { validateCommand } from "./safety";

function usage() {
  console.log(`voxrunner

Usage:
  voxrunner list [--file <path>]
  voxrunner match "<transcript>" [--file <path>]
  voxrunner run "<transcript>" [--yes] [--file <path>]`);
}

function parseOption(flag: string, args: string[]): string | null {
  const index = args.indexOf(flag);
  if (index === -1) return null;
  return args[index + 1] ?? null;
}

function hasFlag(flag: string, args: string[]): boolean {
  return args.includes(flag);
}

async function confirm(prompt: string): Promise<boolean> {
  const rl = createInterface({ input, output });
  const answer = (await rl.question(`${prompt} [y/N] `)).trim().toLowerCase();
  rl.close();
  return answer === "y" || answer === "yes";
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === "-h" || command === "--help") {
    usage();
    return;
  }

  const file = resolve(parseOption("--file", args) ?? DEFAULT_CONFIG_FILE);
  const profiles = loadProfiles(file);

  if (command === "list") {
    for (const profile of profiles) {
      console.log(`${profile.id}: ${profile.command}`);
    }
    return;
  }

  const transcript = args[1];
  if (!transcript) {
    throw new Error("Transcript is required.");
  }

  const match = matchTranscript(transcript, profiles);
  if (!match) {
    throw new Error("No matching task profile found for transcript.");
  }

  const validation = validateCommand(match.profile.command);
  if (!validation.ok) {
    throw new Error(`Blocked by safety policy: ${validation.reason}`);
  }

  if (command === "match") {
    console.log(`Matched: ${match.profile.id} (${Math.round(match.score * 100)}%)`);
    console.log(`Command: ${match.profile.command}`);
    return;
  }

  if (command !== "run") {
    throw new Error(`Unknown command: ${command}`);
  }

  const approved = hasFlag("--yes", args)
    ? true
    : await confirm(`Run '${match.profile.id}' => ${match.profile.command}?`);

  if (!approved) {
    console.log("Cancelled.");
    return;
  }

  const code = await runProfile(match.profile);
  process.exit(code);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
