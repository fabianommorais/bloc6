import type { DataDocument } from "../../shared/src/types";
import { fetchWithRetry } from "./collector/football-data";
import { normalizeData } from "./normalize/data";
import { validateDataDocument } from "./validation/data-validator";
import { markOffDayCollected, readLatest, shouldCollectOffDay, writeLatest } from "./storage/kv";
import { writeRoundHistory } from "./storage/history";
import { downloadAndStoreCrest } from "./storage/r2";

interface Env {
  FOOTBALL_DATA_TOKEN?: string;
  DATA: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string): Promise<void>;
  };
  CRESTS: {
    head(key: string): Promise<unknown | null>;
    put(key: string, value: ArrayBuffer): Promise<void>;
    get(key: string): Promise<unknown | null>;
  };
}

async function collect(env: Env): Promise<DataDocument> {
  if (!env.FOOTBALL_DATA_TOKEN) {
    throw new Error("FOOTBALL_DATA_TOKEN não está configurado.");
  }

  const base = "https://api.football-data.org/v4";
  const season = 2026;
  const [matchesResponse, standingsResponse, teamsResponse] = await Promise.all([
    fetchWithRetry(`${base}/competitions/BSA/matches?season=${season}`, env.FOOTBALL_DATA_TOKEN),
    fetchWithRetry(`${base}/competitions/BSA/standings?season=${season}`, env.FOOTBALL_DATA_TOKEN),
    fetchWithRetry(`${base}/competitions/BSA/teams?season=${season}`, env.FOOTBALL_DATA_TOKEN),
  ]);

  const matchesApi = await matchesResponse.json() as Parameters<typeof normalizeData>[3];
  const standingsApi = await standingsResponse.json() as Parameters<typeof normalizeData>[4];
  const teamsApi = await teamsResponse.json() as Parameters<typeof normalizeData>[2];

  const updatedIn = new Date().toISOString();
  const data = normalizeData(season, updatedIn, teamsApi, matchesApi, standingsApi);
  const validation = validateDataDocument(data);
  if (!validation.valid) {
    throw new Error(`Dados inválidos: ${validation.reasons.join(" ")}`);
  }

  await writeLatest(env.DATA, JSON.stringify(data));
  await writeRoundHistory(env.DATA, data);

  const teamCodesById = new Map(Object.entries(data.teams).map(([code, team]) => [team.id, code]));
  for (const team of teamsApi.teams) {
    const code = teamCodesById.get(team.id);
    if (!code) throw new Error(`O time ${team.tla} (ID ${team.id}) não foi normalizado.`);
    await downloadAndStoreCrest(env.CRESTS as never, code, team.crest);
  }

  return data;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/data.json") {
      const latest = await readLatest(env.DATA);
      if (!latest) {
        return json({
          error: "DADOS_INDISPONIVEIS",
          message: "Os dados atualizados não estão disponíveis.",
        }, 503);
      }
      return json(JSON.parse(latest));
    }

    if (url.pathname.startsWith("/crests/")) {
      const key = url.pathname.slice(1);
      const crest = await env.CRESTS.get(key) as { arrayBuffer(): Promise<ArrayBuffer>; httpMetadata?: unknown } | null;
      if (!crest) return new Response("Escudo não encontrado.", { status: 404 });
      return new Response(await crest.arrayBuffer(), {
        headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" },
      });
    }

    return new Response("Not found", { status: 404 });
  },

  async scheduled(_event: ScheduledEvent, env: Env): Promise<void> {
    if (!env.FOOTBALL_DATA_TOKEN) {
      console.error("FOOTBALL_DATA_TOKEN não está configurado.");
      return;
    }

    const latest = await readLatest(env.DATA);
    let isMatchDay = false;
    if (latest) {
      const data = JSON.parse(latest) as DataDocument;
      const today = new Date().toISOString().slice(0, 10);
      isMatchDay = data.matches.some((match) => match.date.slice(0, 10) === today);
    }

    const dateKey = new Date().toISOString().slice(0, 10);
    if (!isMatchDay && latest && !(await shouldCollectOffDay(env.DATA, dateKey))) return;

    try {
      await collect(env);
      if (!isMatchDay) await markOffDayCollected(env.DATA, dateKey);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`Falha na coleta: ${message}`);
    }
  },
};
