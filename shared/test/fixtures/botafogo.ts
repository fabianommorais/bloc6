import type { Match } from "../../src/types";

export function botafogoAcceptanceMatches(): Match[] {
  const matches: Match[] = [];
  for (let round = 1; round <= 6; round += 1) {
    matches.push({
      round,
      homeTeam: "BOT",
      awayTeam: `T${round}`,
      homeGoals: round === 6 ? 0 : 1,
      awayGoals: round === 6 ? 1 : 0,
      status: "FINISHED",
      date: "2026-04-12T21:00:00Z",
    });
  }
  for (let round = 7; round <= 12; round += 1) {
    matches.push({
      round,
      homeTeam: "BOT",
      awayTeam: `T${round}`,
      homeGoals: round === 12 ? 0 : 2,
      awayGoals: round === 12 ? 1 : 0,
      status: "FINISHED",
      date: "2026-05-12T21:00:00Z",
    });
  }
  for (let round = 13; round <= 18; round += 1) {
    matches.push({
      round,
      homeTeam: "BOT",
      awayTeam: `T${round}`,
      homeGoals: round <= 16 ? 2 : 1,
      awayGoals: round <= 16 ? 0 : 1,
      status: "FINISHED",
      date: "2026-06-12T21:00:00Z",
    });
  }
  return matches;
}
