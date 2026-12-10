import { describe, expect, it, vi } from "vitest";
import { fetchWithRetry } from "../src/collector/football-data";

describe("football-data fetch", () => {
  it("retries once after 429 with Retry-After", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("limited", { status: 429, headers: { "Retry-After": "0" } }))
      .mockResolvedValueOnce(new Response("{}", { status: 200 }));

    const promise = fetchWithRetry("https://example.test", "secret", fetchMock);
    await vi.runAllTimersAsync();
    await expect(promise).resolves.toBeDefined();
    vi.useRealTimers();
  });
});
