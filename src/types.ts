export type TaskProfile = {
  id: string;
  phrases: string[];
  command: string;
  cwd?: string;
};

export type MatchResult = {
  profile: TaskProfile;
  score: number;
};
