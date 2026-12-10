import { Card, CardContent, Divider, Stack, Typography } from "@mui/material";
import type { DerivedBlock, Team } from "../../../shared/src/types";
import Marker from "./Marker";
import MatchRow from "./MatchRow";

export default function Block({ block, teamCode, teams }: { block: DerivedBlock; teamCode: string; teams: Record<string, Team> }) {
  const rows = [
    ["Título", "title", "title"],
    ["Libertadores", "libertadores", "libertadores"],
    ["Pré-Libertadores", "pre", "preLibertadores"],
  ] as const;

  return (
    <Card className="block-card">
      <CardContent>
        <Typography variant="h6">{block.index === 7 ? "Bloco extra" : `Bloco ${block.index}`}</Typography>
        <Divider />
        <div className="matches">
          {block.matches.map((match) => (
            <MatchRow key={`${match.round}-${match.homeTeam}-${match.awayTeam}`} match={match} teamCode={teamCode} teams={teams} />
          ))}
        </div>
        <Marker points={block.points} played={block.played} targets={block.targets} />
        <div className="objective-rows">
          {rows.map(([label, targetKey, goalKey]) => (
            <Stack key={label} className="objective-row">
              <Typography fontWeight={700}>{label}</Typography>
              <Typography>Meta: {block.targets[targetKey]}</Typography>
              <Typography>Saldo: {block.goalDifference?.[goalKey] ?? "-"}</Typography>
              <Typography>Acumulado: {block.cumulative?.[goalKey] ?? "-"}</Typography>
            </Stack>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
