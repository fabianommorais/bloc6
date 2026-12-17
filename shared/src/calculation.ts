import type {
  DerivedBlock,
  Match,
  ObjectivesTotals,
  ObjectiveKey,
  TeamSummary,
} from "./types";

const BLOCK_RANGES: [number, number][] = [
  [1, 6],
  [7, 12],
  [13, 18],
  [19, 24],
  [25, 30],
  [31, 36],
  [37, 38],
];

export function objectivesByBlock(totals: ObjectivesTotals): Record<"title" | "libertadores" | "preLibertadores", number>[] {
  const regular: Record<"title" | "libertadores" | "preLibertadores", number>[] = [];
  for (let index = 0; index < 6; index += 1) {
    regular.push({
      title: Math.round(totals.title * 6 / 38),
      libertadores: Math.round(totals.libertadores * 6 / 38),
      preLibertadores: Math.round(totals.preLibertadores * 6 / 38),
    });
  }
  regular.push({
    title: totals.title - 6 * Math.round(totals.title * 6 / 38),
    libertadores: totals.libertadores - 6 * Math.round(totals.libertadores * 6 / 38),
    preLibertadores: totals.preLibertadores - 6 * Math.round(totals.preLibertadores * 6 / 38),
  });
  return regular;
}

export function matchsResult(match: Match, team: string): "W" | "D" | "L" | null {
  if (match.status !== "FINISHED" || match.homeGoals === null || match.awayGoals === null) {
    return null;
  }

  if (match.homeTeam !== team && match.awayTeam !== team) {
    return null;
  }

  const teamGoals = match.homeTeam === team ? match.homeGoals : match.awayGoals;
  const opponentGoals = match.homeTeam === team ? match.awayGoals : match.homeGoals;
  if (teamGoals > opponentGoals) return "W";
  if (teamGoals === opponentGoals) return "D";
  return "L";
}

export function calculateBlocks(
  teamMatches: Match[],
  objectives: Record<"title" | "libertadores" | "preLibertadores", number>[],
  team: string,
): DerivedBlock[] {
  const orderedMatches = [...teamMatches]
    .filter((match) => match.homeTeam === team || match.awayTeam === team)
    .sort((left, right) => left.round - right.round);

  let cumulative: Record<ObjectiveKey, number> = {
    title: 0,
    libertadores: 0,
    preLibertadores: 0,
  };

  return BLOCK_RANGES.map(([start, end], blockIndex) => {
    const matches = orderedMatches.filter((match) => match.round >= start && match.round <= end);
    const playedMatches = matches.filter((match) => matchsResult(match, team) !== null);
    const points = playedMatches.reduce((total, match) => {
      const result = matchsResult(match, team);
      if (result === "W") return total + 3;
      if (result === "D") return total + 1;
      return total;
    }, 0);

    const objective = objectives[blockIndex];
    if (playedMatches.length === 0) {
      return {
        index: blockIndex + 1,
        matches,
        played: 0,
        points: 0,
        targets: {
          title: objective.title,
          libertadores: objective.libertadores,
          pre: objective.preLibertadores,
        },
        goalDifference: null,
        cumulative: null,
      };
    }

    const goalDifference: Record<ObjectiveKey, number> = {
      title: points - objective.title,
      libertadores: points - objective.libertadores,
      preLibertadores: points - objective.preLibertadores,
    };
    cumulative = {
      title: cumulative.title + goalDifference.title,
      libertadores: cumulative.libertadores + goalDifference.libertadores,
      preLibertadores: cumulative.preLibertadores + goalDifference.preLibertadores,
    };

    return {
      index: blockIndex + 1,
      matches,
      played: playedMatches.length,
      points,
      targets: {
        title: objective.title,
        libertadores: objective.libertadores,
        pre: objective.preLibertadores,
      },
      goalDifference,
      cumulative: { ...cumulative },
    };
  });
}

export function teamSummary(blocks: DerivedBlock[]): TeamSummary {
  const points = blocks.reduce((total, block) => total + block.points, 0);
  const played = blocks.reduce((total, block) => total + block.played, 0);
  const last = [...blocks].reverse().find((block) => block.cumulative !== null);
  return {
    points,
    played,
    cumulative: last?.cumulative ?? null,
  };
}
