import { useEffect, useMemo, useState } from "react";
import { CssBaseline, ThemeProvider, Typography, Button } from "@mui/material";
import type { DataDocument, ObjectivesDocument } from "../../shared/src/types";
import { calculateBlocks, objectivesByBlock, teamSummary } from "../../shared/src/calculation";
import { loadData } from "./services/dataLoader";
import TeamSelect from "./components/TeamSelect";
import TeamSummary from "./components/TeamSummary";
import BlockRange from "./components/BlockRange";
import { appTheme } from "./theme/theme";

export default function App() {
  const [data, setData] = useState<DataDocument | null>(null);
  const [objectives, setObjectives] = useState<ObjectivesDocument | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState(() => window.location.hash.slice(1).toUpperCase() || "PAL");
  const [mode, setMode] = useState<"light" | "dark">(() => window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  useEffect(() => {
    const initialHash = window.location.hash.slice(1).toLowerCase();
    if (!initialHash) {
      window.history.replaceState(null, "", "#pal");
      setSelected("PAL");
    }
    loadData().then((loaded) => {
      setData(loaded.data);
      setObjectives(loaded.objectives);
      const fromHash = window.location.hash.slice(1).toUpperCase();
      if (!Object.prototype.hasOwnProperty.call(loaded.data.teams, fromHash)) {
        window.history.replaceState(null, "", "#pal");
        setSelected("PAL");
      }
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Falha ao carregar."));
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.slice(1).toUpperCase();
      if (!hash || (data && !data.teams[hash])) {
        window.history.replaceState(null, "", "#pal");
        setSelected("PAL");
        return;
      }
      setSelected(hash);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [data]);

  const teamCode = data && data.teams[selected] ? selected : data ? "PAL" : selected;
  const blocks = useMemo(() => {
    if (!data || !objectives) return [];
    const targets = objectivesByBlock(objectives.totals);
    return calculateBlocks(data.matches, targets, teamCode);
  }, [data, objectives, teamCode]);
  const summary = teamSummary(blocks);
  const theme = useMemo(() => appTheme(mode), [mode]);

  const changeTeam = (tla: string) => {
    setSelected(tla);
    window.location.hash = tla.toLowerCase();
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <main className="app">
        <header>
          <Typography variant="h4">Painel do Brasileirão</Typography>
          {data && <TeamSelect teams={data.teams} selected={teamCode} onChange={changeTeam} />}
          <Button onClick={() => setMode((current) => current === "light" ? "dark" : "light")}>Tema</Button>
        </header>

        {error && <Typography role="alert">{error}</Typography>}
        {!data && !error && <Typography role="status">Carregando dados...</Typography>}
        {data && objectives && data.teams[teamCode] && (
          <>
            <TeamSummary team={data.teams[teamCode]} tla={teamCode} summary={summary} />
            {data.matches.filter((match) => match.homeTeam === teamCode || match.awayTeam === teamCode).length === 0
              ? <Typography role="status">Sem dados carregados para este time.</Typography>
              : <BlockRange blocks={blocks} teamCode={teamCode} teams={data.teams} />}
          </>
        )}
        {data && <footer>Atualizado em: {data.updatedIn}</footer>}
      </main>
    </ThemeProvider>
  );
}
