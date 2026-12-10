export interface KvNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

export async function writeLatest(kv: KvNamespace, json: string): Promise<void> {
  await kv.put("data:latest", json);
}

export async function readLatest(kv: KvNamespace): Promise<string | null> {
  return kv.get("data:latest");
}

export async function shouldCollectOffDay(kv: KvNamespace, dateKey: string): Promise<boolean> {
  const previous = await kv.get("collection:off-day");
  return previous !== dateKey;
}

export async function markOffDayCollected(kv: KvNamespace, dateKey: string): Promise<void> {
  await kv.put("collection:off-day", dateKey);
}
