import type { DataDocument } from "../../../shared/src/types";
import type { KvNamespace } from "./kv";

export function completedRounds(data: DataDocument): number[] {
  const completed: number[] = [];
  for (let round = 1; round <= 38; round += 1) {
    const matches = data.matches.filter((match) => match.round === round);
    if (matches.length > 0 && matches.every((match) => match.status === "FINISHED")) {
      completed.push(round);
    }
  }
  return completed;
}

export async function writeRoundHistory(kv: KvNamespace, data: DataDocument): Promise<number[]> {
  const stored: number[] = [];
  for (const round of completedRounds(data)) {
    const key = `history:round-${round.toString().padStart(2, "0")}`;
    if (await kv.get(key)) continue;
    await kv.put(key, JSON.stringify(data));
    stored.push(round);
  }
  return stored;
}
