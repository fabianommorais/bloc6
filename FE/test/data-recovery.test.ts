import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadData } from "../src/services/dataLoader";

describe("data recovery", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("uses the cached valid document when network data fails", async () => {
    window.localStorage.setItem("painel-data-updated-in", "2026-12-10T20:00:00Z");
    window.localStorage.setItem("painel-data-document", JSON.stringify({
      season: 2026,
      updatedIn: "2026-12-10T20:00:00Z",
      teams: {},
      matches: [],
      standings: [],
    }));

    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("objectives")) {
        return new Response(JSON.stringify({
          blocks: [[1,6]],
          totals: { title: 75, libertadores: 64, preLibertadores: 57 },
          source: "Imagem",
          updatedAt: "2026-12-10",
        }), { status: 200 });
      }
      return new Response("indisponível", { status: 503 });
    }));

    const result = await loadData();
    expect(result.data.updatedIn).toBe("2026-12-10T20:00:00Z");
  });
});
