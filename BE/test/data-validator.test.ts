import { describe, expect, it } from "vitest";
import type { DataDocument } from "../../shared/src/types";
import { validateDataDocument } from "../src/validation/data-validator";

function goodDocument(): DataDocument {
  const teams: DataDocument["teams"] = {};
  const matches: DataDocument["matches"] = [];

  for (let teamNumber = 1; teamNumber <= 20; teamNumber += 1) {
    const tla = `T${teamNumber.toString().padStart(2, "0")}`;
    teams[tla] = { id: teamNumber, name: tla, color: "#111111", textColor: "#ffffff", crest: `crests/${tla}.png` };
  }

  const tlAs = Object.keys(teams);
  let matchIndex = 0;
  for (let homeIndex = 0; homeIndex < 20; homeIndex += 1) {
    for (let awayIndex = 0; awayIndex < 20; awayIndex += 1) {
      if (homeIndex === awayIndex) continue;
      const round = (matchIndex % 38) + 1;
      matchIndex += 1;
    matches.push({
      round,
      homeTeam: tlAs[homeIndex],
      awayTeam: tlAs[awayIndex],
      homeGoals: null,
      awayGoals: null,
      status: "SCHEDULED",
      date: "2026-04-12T21:00:00Z",
    });
    }
  }

  return { season: 2026, updatedIn: "2026-12-10T20:00:00Z", teams, matches, standings: [] };
}

describe("data document validation", () => {
  it("accepts a structurally valid document", () => {
    expect(validateDataDocument(goodDocument()).valid).toBe(true);
  });

  it("rejects less than 20 teams", () => {
    const data = goodDocument();
    delete data.teams["T20"];
    const result = validateDataDocument(data);
    expect(result.valid).toBe(false);
    expect(result.reasons).toContain("Exatamente 20 times são obrigatórios (recebidos: 19).");
    expect(result.reasons).toContain("O time T20 aparece em 38 jogos, mas não está cadastrado.");
  });

  it("reports the observed appearance count for a team", () => {
    const data = goodDocument();
    const matchIndex = data.matches.findIndex((match) => match.homeTeam === "T01" || match.awayTeam === "T01");
    data.matches.splice(matchIndex, 1);
    const result = validateDataDocument(data);
    expect(result.reasons).toContain("O time T01 deve aparecer em 38 jogos (recebidos: 37).");
  });

  it("rejects finished matches without both goals", () => {
    const data = goodDocument();
    data.matches[0].status = "FINISHED";
    expect(validateDataDocument(data).valid).toBe(false);
  });

  it("rejects duplicate fixtures", () => {
    const data = goodDocument();
    data.matches[1] = { ...data.matches[0] };
    expect(validateDataDocument(data).valid).toBe(false);
  });
});
