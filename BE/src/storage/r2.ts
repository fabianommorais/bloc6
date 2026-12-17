export interface R2Object {
  arrayBuffer(): Promise<ArrayBuffer>;
}

export interface R2Bucket {
  head(key: string): Promise<R2Object | null>;
  put(key: string, value: ArrayBuffer): Promise<void>;
  get(key: string): Promise<R2Object | null>;
}

export async function downloadAndStoreCrest(
  bucket: R2Bucket,
  tla: string,
  crestUrl: string,
  fetchFunction: typeof fetch = fetch,
): Promise<string | null> {
  const key = `crests/${tla}.png`;

  if (await bucket.head(key)) return key;

  try {
    const response = await fetchFunction(crestUrl);
    if (!response.ok) return null;
    await bucket.put(key, await response.arrayBuffer());
    return key;
  } catch {
    return null;
  }
}
