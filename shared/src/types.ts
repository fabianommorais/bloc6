export type ObjectiveKey = "title" | "libertadores" | "preLibertadores";
export type MatchResult = "W" | "D" | "L";

export interface Team {
  id: number;
  name: string;
  color: string;
  textColor: string;
  crest: string;
}

export interface Match {
  round: number;
  homeTeam: string;
  awayTeam: string;
  homeGoals: number | null;
  awayGoals: number | null;
  status: string;
  date: string;
}

export interface Standing {
  position: number;
  team: string;
  points: number;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  goalDifference: number;
}

export interface DataDocument {
  season: number;
  updatedIn: string;
  teams: Record<string, Team>;
  matches: Match[];
  standings: Standing[];
}

export interface ObjectivesTotals {
  title: number;
  libertadores: number;
  preLibertadores: number;
}

export interface ObjectivesDocument {
  blocks: [number, number][];
  totals: ObjectivesTotals;
  source: string;
  updatedAt: string;
}

export type BlockTargets = Record<"title" | "libertadores" | "pre", number>;

export interface DerivedBlock {
  index: number;
  matches: Match[];
  played: number;
  points: number;
  targets: BlockTargets;
  goalDifference: Record<ObjectiveKey, number> | null;
  cumulative: Record<ObjectiveKey, number> | null;
}

export interface TeamSummary {
  points: number;
  played: number;
  cumulative: Record<ObjectiveKey, number> | null;
}
