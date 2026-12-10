import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import App from "../src/App";

describe("hash recovery", () => {
  it("normalizes absent or invalid hash to #bot", async () => {
    window.location.hash = "";
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("objectives")) {
        return new Response(JSON.stringify({
          blocks: [[1,6],[7,12],[13,18],[19,24],[25,30],[31,36],[37,38]],
          totals: { title: 75, libertadores: 64, preLibertadores: 57 },
          source: "Imagem",
          updatedAt: "2026-12-10",
        }), { status: 200 });
      }
      return new Response(JSON.stringify({
      season: 2026,
      updatedIn: "2026-12-10",
      teams: {
        BOT: { id: 1, name: "Botafogo", color: "#111", textColor: "#fff", crest: "/crests/BOT.png" },
      },
      matches: [],
      standings: [],
      }), { status: 200 });
    }));
    render(<App />);
    await screen.findAllByText("Botafogo");
    expect(window.location.hash).toBe("#bot");

    window.location.hash = "#xxx";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    expect(window.location.hash).toBe("#bot");
  });
});
