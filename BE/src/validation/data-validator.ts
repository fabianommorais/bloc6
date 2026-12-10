import type { DataDocument } from "../../../shared/src/types";

export interface ValidationResult {
  valid: boolean;
  reasons: string[];
}

export function validateDataDocument(data: DataDocument): ValidationResult {
  const reasons: string[] = [];
  const teamCodes = Object.keys(data.teams);

  if (teamCodes.length !== 20) {
    reasons.push(`Exatamente 20 times são obrigatórios (recebidos: ${teamCodes.length}).`);
  }
  if (data.matches.length !== 380) reasons.push("Exatamente 380 jogos são obrigatórios.");

  const appearances = new Map<string, number>();
  for (const match of data.matches) {
    if (!Number.isInteger(match.round) || match.round < 1 || match.round > 38) {
      reasons.push("Todas as rodadas devem estar entre 1 e 38.");
    }
    if (match.status === "FINISHED" && (match.homeGoals === null || match.awayGoals === null)) {
      reasons.push("Jogos FINISHED precisam dos dois gols.");
    }
    appearances.set(match.homeTeam, (appearances.get(match.homeTeam) ?? 0) + 1);
    appearances.set(match.awayTeam, (appearances.get(match.awayTeam) ?? 0) + 1);
  }

  for (const team of teamCodes) {
    const count = appearances.get(team) ?? 0;
    if (count !== 38) {
      reasons.push(`O time ${team} deve aparecer em 38 jogos (recebidos: ${count}).`);
    }
  }

  for (const [team, count] of appearances) {
    if (!Object.prototype.hasOwnProperty.call(data.teams, team)) {
      reasons.push(`O time ${team} aparece em ${count} jogos, mas não está cadastrado.`);
    }
  }

  const fixtures = new Set<string>();
  for (const match of data.matches) {
    const key = `${match.homeTeam}|${match.awayTeam}|${match.round}`;
    if (fixtures.has(key)) reasons.push("Existe jogo repetido para mandante, visitante e rodada.");
    fixtures.add(key);
  }

  return { valid: reasons.length === 0, reasons };
}
