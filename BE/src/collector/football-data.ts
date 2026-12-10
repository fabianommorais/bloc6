export type FetchFunction = (input: string, init?: RequestInit) => Promise<Response>;

export async function fetchWithRetry(
  url: string,
  token: string,
  fetchFunction: FetchFunction = fetch,
  maxAttempts = 3,
): Promise<Response> {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const response = await fetchFunction(url, {
      headers: {
        "X-Auth-Token": token,
        Accept: "application/json",
      },
    });

    if (response.status !== 429 || attempt === maxAttempts) {
      if (!response.ok) {
        throw new Error(`Football-data.org request failed: ${response.status} ${response.statusText}`);
      }
      return response;
    }

    const retryAfter = response.headers.get("Retry-After");
    const seconds = retryAfter ? Number.parseInt(retryAfter, 10) : 2 ** attempt;
    await new Promise((resolve) => setTimeout(resolve, (Number.isFinite(seconds) ? seconds : 2 ** attempt) * 1000));
  }

  throw new Error("Football-data.org request exhausted retries");
}
