import type { MatchResult, TaskProfile } from "./types";

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1);
}

function phraseScore(transcriptTerms: string[], phrase: string): number {
  const phraseTerms = tokenize(phrase);
  if (phraseTerms.length === 0) return 0;

  let score = 0;
  for (const term of phraseTerms) {
    if (transcriptTerms.includes(term)) {
      score += 1;
    }
  }

  return score / phraseTerms.length;
}

export function matchTranscript(transcript: string, profiles: TaskProfile[]): MatchResult | null {
  const terms = tokenize(transcript);
  if (terms.length === 0) return null;

  let best: MatchResult | null = null;
  for (const profile of profiles) {
    const score = Math.max(...profile.phrases.map((phrase) => phraseScore(terms, phrase)), 0);
    if (score <= 0) continue;
    if (!best || score > best.score) {
      best = { profile, score };
    }
  }

  return best;
}
