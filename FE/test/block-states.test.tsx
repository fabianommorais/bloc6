import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Marker from "../src/components/Marker";
import MatchRow from "../src/components/MatchRow";
import type { Match, Team } from "../../shared/src/types";

describe("block states", () => {
  it("omits needle when played is zero", () => {
    render(<Marker points={0} played={0} targets={{ title: 12, libertadores: 10, pre: 9 }} />);
    expect(screen.queryByLabelText(/pontos no bloco/)).not.toBeInTheDocument();
  });

  it("renders the title and extra-block marker scales", () => {
    const { rerender } = render(<Marker points={15} played={6} targets={{ title: 12, libertadores: 10, pre: 9 }} />);
    expect(screen.getByLabelText(/faixa Título/)).toBeInTheDocument();
    rerender(<Marker points={5} played={2} targets={{ title: 3, libertadores: 4, pre: 3 }} />);
    expect(screen.getByLabelText(/5 pontos no bloco/)).toBeInTheDocument();
  });
});

describe("open match", () => {
  it("shows x and no victory/draw/loss chip", () => {
    const match: Match = {
      round: 7,
      homeTeam: "BOT",
      awayTeam: "PAL",
      homeGoals: null,
      awayGoals: null,
      status: "POSTPONED",
      date: "2026-05-12T21:00:00Z",
    };
    const teams: Record<string, Team> = {
      BOT: { id: 1, name: "Botafogo", color: "#111", textColor: "#fff", crest: "/crests/BOT.png" },
      PAL: { id: 2, name: "Palmeiras", color: "#147a4b", textColor: "#fff", crest: "/crests/PAL.png" },
    };
    render(<MatchRow match={match} teamCode="BOT" teams={teams} />);
    expect(screen.getByText("x")).toBeInTheDocument();
    expect(screen.queryByText(/Vitória|Empate|Derrota/)).not.toBeInTheDocument();
  });
});
