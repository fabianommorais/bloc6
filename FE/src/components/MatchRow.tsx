import { Chip, Stack, Typography } from "@mui/material";
import type { Match, Team } from "../../../shared/src/types";
import { matchsResult } from "../../../shared/src/calculation";
import Crest from "./Crest";

export default function MatchRow({ match, teamCode, teams }: { match: Match; teamCode: string; teams: Record<string, Team> }) {
  const result = matchsResult(match, teamCode);
  const open = result === null;
  const label = result === "W" ? "Vitória" : result === "D" ? "Empate" : result === "L" ? "Derrota" : "Em aberto";
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" className="match-row">
      <Typography className="round">R{match.round}</Typography>
      <Crest team={teams[match.homeTeam]} tla={match.homeTeam} />
      <Typography className="score">{open ? "x" : `${match.homeGoals} - ${match.awayGoals}`}</Typography>
      <Crest team={teams[match.awayTeam]} tla={match.awayTeam} />
      {!open && <Chip size="small" label={label} color={result === "W" ? "success" : result === "D" ? "warning" : "default"} />}
    </Stack>
  );
}
