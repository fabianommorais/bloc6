import { Card, CardContent, Stack, Typography } from "@mui/material";
import type { Team, TeamSummary as TeamSummaryResult } from "../../../shared/src/types";
import Crest from "./Crest";

export default function TeamSummary({ team, tla, summary }: { team: Team; tla: string; summary: TeamSummaryResult }) {
  return (
    <Card className="team-summary">
      <CardContent>
        <Stack direction="row" spacing={2} alignItems="center">
          <Crest team={team} tla={tla} />
          <div>
            <Typography variant="h5">{team.name}</Typography>
            <Typography>{summary.played} de 38 jogos</Typography>
            <Typography>{summary.points} pontos</Typography>
          </div>
          <Stack direction="row" spacing={2} className="summary-values">
            <Typography>Título: {summary.cumulative?.title ?? "-"}</Typography>
            <Typography>Libertadores: {summary.cumulative?.libertadores ?? "-"}</Typography>
            <Typography>Pré: {summary.cumulative?.preLibertadores ?? "-"}</Typography>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
