import { describe, expect, it } from "vitest";
import { calculateBlocks, matchsResult, objectivesByBlock, teamSummary } from "../src/calculation";
import type { Match, ObjectivesDocument } from "../src/types";

const objectives: ObjectivesDocument = {
  blocks: [[1,6],[7,12],[13,18],[19,24],[25,30],[31,36],[37,38]],
  totals: { title: 75, libertadores: 64, preLibertadores: 57 },
  source: "Imagem de referência",
  updatedAt: "2026-12-10",
};

function match(round: number, homeTeam: string, awayTeam: string, homeGoals: number | null, awayGoals: number | null, status = "FINISHED"): Match {
  return { round, homeTeam, awayTeam, homeGoals, awayGoals, status, date: "2026-04-12T21:00:00Z" };
}

describe("objective block targets", () => {
  it("derives title, libertadores and pre-libertadores targets", () => {
    expect(objectivesByBlock(objectives.totals)).toEqual([
      { title: 12, libertadores: 10, preLibertadores: 9 },
      { title: 12, libertadores: 10, preLibertadores: 9 },
      { title: 12, libertadores: 10, preLibertadores: 9 },
      { title: 12, libertadores: 10, preLibertadores: 9 },
      { title: 12, libertadores: 10, preLibertadores: 9 },
      { title: 12, libertadores: 10, preLibertadores: 9 },
      { title: 3, libertadores: 4, preLibertadores: 3 },
    ]);
  });
});

describe("match result", () => {
  it("returns win, draw and loss at home and away", () => {
    expect(matchsResult(match(1, "BOT", "SAO", 2, 1), "BOT")).toBe("W");
    expect(matchsResult(match(1, "SAO", "BOT", 1, 2), "BOT")).toBe("W");
    expect(matchsResult(match(2, "BOT", "PAL", 1, 1), "BOT")).toBe("D");
    expect(matchsResult(match(2, "PAL", "BOT", 2, 1), "BOT")).toBe("L");
  });

  it("keeps postponed matches open and scores no points", () => {
    expect(matchsResult(match(7, "BOT", "FLA", null, null, "POSTPONED"), "BOT")).toBeNull();
  });
});

describe("Botafogo acceptance table", () => {
  it("matches the first five blocks exactly", () => {
    const matches: Match[] = [];

    for (let round = 1; round <= 6; round += 1) {
      matches.push(round === 6
        ? match(round, "BOT", `T${round}`, 0, 1)
        : match(round, "BOT", `T${round}`, 1, 0));
    }
    matches.push(
      match(7, "BOT", "T7", 2, 1),
      match(8, "BOT", "T8", 2, 0),
      match(9, "BOT", "T9", 2, 0),
      match(10, "BOT", "T10", 2, 0),
      match(11, "BOT", "T11", 2, 0),
      match(12, "BOT", "T12", 0, 1),
    );
    for (let round = 13; round <= 18; round += 1) {
      if (round <= 16) matches.push(match(round, "BOT", `T${round}`, 2, 0));
      else matches.push(match(round, "BOT", `T${round}`, 1, 1));
    }
    matches.push(
      match(19, "BOT", "T19", 2, 1),
      match(20, "BOT", "T20", 0, 1),
      match(21, "BOT", "T21", 0, 1),
      match(22, "BOT", "T22", 1, 1),
      match(23, "BOT", "T23", 0, 1),
      match(24, "BOT", "T24", 2, 1),
    );
    matches.push(
      match(25, "BOT", "T25", 2, 1),
      match(26, "BOT", "T26", 1, 1),
      match(27, "BOT", "T27", 2, 0),
      match(28, "BOT", "T28", null, null, "POSTPONED"),
      match(29, "BOT", "T29", null, null, "SCHEDULED"),
      match(30, "BOT", "T30", null, null, "SCHEDULED"),
    );

    const blocks = calculateBlocks(matches, objectivesByBlock(objectives.totals), "BOT");

    expect(blocks.slice(0, 5).map((block) => block.points)).toEqual([15, 15, 14, 7, 7]);
    expect(blocks.slice(0, 5).map((block) => block.goalDifference?.title)).toEqual([3, 3, 2, -5, -5]);
    expect(blocks.slice(0, 5).map((block) => block.cumulative?.title)).toEqual([3, 6, 8, 3, -2]);
    expect(blocks.slice(0, 5).map((block) => block.goalDifference?.libertadores)).toEqual([5, 5, 4, -3, -3]);
    expect(blocks.slice(0, 5).map((block) => block.cumulative?.libertadores)).toEqual([5, 10, 14, 11, 8]);
    expect(blocks.slice(0, 5).map((block) => block.goalDifference?.preLibertadores)).toEqual([6, 6, 5, -2, -2]);
    expect(blocks.slice(0, 5).map((block) => block.cumulative?.preLibertadores)).toEqual([6, 12, 17, 15, 13]);

    const summary = teamSummary(blocks);
    expect(summary.played).toBe(27);
  });

  it("returns null differences for a block with no finished matches", () => {
    const blocks = calculateBlocks([match(31, "BOT", "PAL", null, null, "SCHEDULED")], objectivesByBlock(objectives.totals), "BOT");
    expect(blocks[5].played).toBe(0);
    expect(blocks[5].goalDifference).toBeNull();
    expect(blocks[5].cumulative).toBeNull();
  });
});
