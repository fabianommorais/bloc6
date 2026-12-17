import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "../src/App";

const data = {
  season: 2026,
  updatedIn: "2026-12-10T20:00:00Z",
  teams: {
    BOT: { id: 1770, name: "Botafogo", color: "#111111", textColor: "#ffffff", crest: "/crests/BOT.png" },
    PAL: { id: 1767, name: "Palmeiras", color: "#147a4b", textColor: "#ffffff", crest: "/crests/PAL.png" },
  },
  matches: [
    { round: 1, homeTeam: "BOT", awayTeam: "PAL", homeGoals: 2, awayGoals: 1, status: "FINISHED", date: "2026-04-12T21:00:00Z" },
  ],
  standings: [],
};

const objectives = {
  blocks: [[1,6],[7,12],[13,18],[19,24],[25,30],[31,36],[37,38]],
  totals: { title: 75, libertadores: 64, preLibertadores: 57 },
  source: "Imagem de referência",
  updatedAt: "2026-12-10",
};

describe("team campaign", () => {
  it("loads the Botafogo campaign and switches teams", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input.toString();
      return new Response(url.includes("objectives") ? JSON.stringify(objectives) : JSON.stringify(data), { status: 200 });
    }));

    window.location.hash = "#bot";
    render(<App />);

    expect((await screen.findAllByText("Botafogo")).length).toBeGreaterThan(0);
    expect(screen.getByText(/Atualizado em:/)).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText("Selecione o time"), "PAL");
    expect(window.location.hash).toBe("#pal");
  });
});
