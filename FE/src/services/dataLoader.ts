import type { DataDocument, ObjectivesDocument } from "../../../shared/src/types";

export async function loadData(): Promise<{ data: DataDocument; objectives: ObjectivesDocument }> {
  const objectivesResponse = await fetch("/objectives.json");
  if (!objectivesResponse.ok) throw new Error("Não foi possível carregar as metas.");
  const objectives = await objectivesResponse.json() as ObjectivesDocument;

  const cachedTimestamp = window.localStorage.getItem("painel-data-updated-in");
  const cachedDocument = window.localStorage.getItem("painel-data-document");
  const version = cachedTimestamp ?? objectives.updatedAt;

  try {
    const dataResponse = await fetch(`/data.json?v=${encodeURIComponent(version)}`);
    if (!dataResponse.ok) throw new Error(`HTTP ${dataResponse.status}`);
    const data = await dataResponse.json() as DataDocument;
    window.localStorage.setItem("painel-data-updated-in", data.updatedIn);
    window.localStorage.setItem("painel-data-document", JSON.stringify(data));
    return { data, objectives };
  } catch {
    if (cachedDocument) {
      return { data: JSON.parse(cachedDocument) as DataDocument, objectives };
    }
    throw new Error(`Não foi possível carregar os dados da temporada. Último dado válido: ${cachedTimestamp ?? "não disponível"}`);
  }
}
