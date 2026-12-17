import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import MatchRow from "../src/components/MatchRow";
import type { Match, Team } from "../../shared/src/types";

const teams: Record<string, Team> = {
  BOT: { id: 1, name: "Botafogo", color: "#111", textColor: "#fff", crest: "/crests/BOT.png" },
  PAL: { id: 2, name: "Palmeiras", color: "#147a4b", textColor: "#fff", crest: "/crests/PAL.png" },
};

function match(homeGoals: number, awayGoals: number): Match {
  return {
    round: 1,
    homeTeam: "BOT",
    awayTeam: "PAL",
    homeGoals,
    awayGoals,
    status: "FINISHED",
    date: "2026-04-12T21:00:00Z",
  };
}

describe("match result labels", () => {
  it("distinguishes win, draw and loss with text", () => {
    const { rerender } = render(<MatchRow match={match(2, 0)} teamCode="BOT" teams={teams} />);
    expect(screen.getByText("Vitória")).toBeInTheDocument();
    rerender(<MatchRow match={match(1, 1)} teamCode="BOT" teams={teams} />);
    expect(screen.getByText("Empate")).toBeInTheDocument();
    rerender(<MatchRow match={match(0, 2)} teamCode="BOT" teams={teams} />);
    expect(screen.getByText("Derrota")).toBeInTheDocument();
  });
});
