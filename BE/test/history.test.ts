import { describe, expect, it } from "vitest";
import type { DataDocument, Match } from "../../shared/src/types";
import { completedRounds, writeRoundHistory } from "../src/storage/history";

function finishedRound(round: number): Match[] {
  return [1, 2].map((game) => ({
    round,
    homeTeam: `H${game}`,
    awayTeam: `A${game}`,
    homeGoals: 1,
    awayGoals: 0,
    status: "FINISHED",
    date: "2026-12-10T21:00:00Z",
  }));
}

describe("round history", () => {
  it("detects only fully finished rounds", () => {
    const data: DataDocument = {
      season: 2026,
      updatedIn: "2026-12-10T21:00:00Z",
      teams: {},
      matches: [...finishedRound(1), { ...finishedRound(2)[0], status: "SCHEDULED", homeGoals: null, awayGoals: null }],
      standings: [],
    };
    expect(completedRounds(data)).toEqual([1]);
  });

  it("does not overwrite an existing snapshot", async () => {
    const values = new Map<string, string>();
    const kv = {
      get: async (key: string) => values.get(key) ?? null,
      put: async (key: string, value: string) => { values.set(key, value); },
    };
    const data: DataDocument = {
      season: 2026,
      updatedIn: "2026-12-10T21:00:00Z",
      teams: {},
      matches: finishedRound(1),
      standings: [],
    };
    await writeRoundHistory(kv, data);
    await writeRoundHistory(kv, data);
    expect([...values.keys()].filter((key) => key.startsWith("history:"))).toHaveLength(1);
  });
});
