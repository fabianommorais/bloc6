import { describe, expect, it } from "vitest";
import { normalizeData } from "../src/normalize/data";

describe("football-data normalization", () => {
  it("keeps teams with duplicate TLAs distinct using their API IDs", () => {
    const data = normalizeData(
      2026,
      "2026-12-10T20:00:00Z",
      {
        teams: [
          { id: 20, name: "Team B", tla: "COR", crest: "https://example.test/b.png" },
          { id: 10, name: "Team A", tla: "COR", crest: "https://example.test/a.png" },
        ],
      },
      {
        matches: [{
          matchday: 1,
          utcDate: "2026-04-12T21:00:00Z",
          status: "FINISHED",
          homeTeam: { id: 20, tla: "COR" },
          awayTeam: { id: 10, tla: "COR" },
          score: { fullTime: { home: 2, away: 1 } },
        }],
      },
      {
        standings: [{
          table: [
            { position: 1, team: { id: 20, tla: "COR" }, playedGames: 1, won: 1, draw: 0, lost: 0, points: 3, goalDifference: 1 },
            { position: 2, team: { id: 10, tla: "COR" }, playedGames: 1, won: 0, draw: 0, lost: 1, points: 0, goalDifference: -1 },
          ],
        }],
      },
    );

    expect(Object.keys(data.teams)).toEqual(["COR-20", "COR"]);
    expect(data.matches[0]).toMatchObject({ homeTeam: "COR-20", awayTeam: "COR" });
    expect(data.standings.map((standing) => standing.team)).toEqual(["COR-20", "COR"]);
    expect(data.teams["COR-20"].crest).toBe("/crests/COR-20.png");
  });
});
