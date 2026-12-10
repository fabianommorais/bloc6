import type { DataDocument, Standing, Team, Match } from "../../../shared/src/types";

interface ApiTeam {
  id: number;
  name: string;
  tla: string;
  crest: string;
}

interface ApiMatch {
  matchday: number | null;
  utcDate: string;
  status: string;
  homeTeam: { id: number; tla: string };
  awayTeam: { id: number; tla: string };
  score: { fullTime: { home: number | null; away: number | null } };
}

interface ApiStandingRow {
  position: number;
  team: { id: number; tla: string };
  playedGames: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalDifference: number;
}

function teamCodesById(apiTeams: { teams: ApiTeam[] }): Map<number, string> {
  const teamsByTla = new Map<string, ApiTeam[]>();
  for (const team of apiTeams.teams) {
    const tla = team.tla.toUpperCase();
    teamsByTla.set(tla, [...(teamsByTla.get(tla) ?? []), team]);
  }

  const codes = new Map<number, string>();
  for (const [tla, teams] of teamsByTla) {
    teams.sort((left, right) => left.id - right.id);
    teams.forEach((team, index) => {
      codes.set(team.id, index === 0 ? tla : `${tla}-${team.id}`);
    });
  }
  return codes;
}

function codeForTeam(team: { id: number; tla: string }, codesById: Map<number, string>): string {
  const code = codesById.get(team.id);
  if (!code) throw new Error(`O time ${team.tla} (ID ${team.id}) não está na lista da temporada.`);
  return code;
}

export function normalizeTeams(apiTeams: { teams: ApiTeam[] }, codesById: Map<number, string>): Record<string, Team> {
  const teams: Record<string, Team> = {};
  for (const team of apiTeams.teams) {
    const code = codeForTeam(team, codesById);
    teams[code] = {
      id: team.id,
      name: team.name,
      color: "#6b7280",
      textColor: "#ffffff",
      crest: `/crests/${code}.png`,
    };
  }
  return teams;
}

export function normalizeMatches(apiMatches: { matches: ApiMatch[] }, codesById: Map<number, string>): Match[] {
  return apiMatches.matches
    .filter((match) => match.matchday !== null)
    .map((match) => ({
      round: match.matchday as number,
      homeTeam: codeForTeam(match.homeTeam, codesById),
      awayTeam: codeForTeam(match.awayTeam, codesById),
      homeGoals: match.status === "FINISHED" ? match.score.fullTime.home : null,
      awayGoals: match.status === "FINISHED" ? match.score.fullTime.away : null,
      status: match.status,
      date: match.utcDate,
    }))
    .sort((left, right) => left.round - right.round);
}

export function normalizeStandings(
  apiStandings: { standings: Array<{ table: ApiStandingRow[] }> },
  codesById: Map<number, string>,
): Standing[] {
  const table = apiStandings.standings.find((standing) => standing.table)?.table ?? [];
  return table.map((row) => ({
    position: row.position,
    team: codeForTeam(row.team, codesById),
    points: row.points,
    matches: row.playedGames,
    wins: row.won,
    draws: row.draw,
    losses: row.lost,
    goalDifference: row.goalDifference,
  }));
}

export function normalizeData(
  season: number,
  updatedIn: string,
  apiTeams: { teams: ApiTeam[] },
  apiMatches: { matches: ApiMatch[] },
  apiStandings: { standings: Array<{ table: ApiStandingRow[] }> },
): DataDocument {
  const codesById = teamCodesById(apiTeams);
  return {
    season,
    updatedIn,
    teams: normalizeTeams(apiTeams, codesById),
    matches: normalizeMatches(apiMatches, codesById),
    standings: normalizeStandings(apiStandings, codesById),
  };
}
