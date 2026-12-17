import { describe, expect, it, vi } from "vitest";
import { markOffDayCollected, readLatest, shouldCollectOffDay, writeLatest } from "../src/storage/kv";

describe("latest KV data", () => {
  it("stores and reads only the explicitly written latest document", async () => {
    const values = new Map<string, string>();
    const kv = {
      get: vi.fn(async (key: string) => values.get(key) ?? null),
      put: vi.fn(async (key: string, value: string) => { values.set(key, value); }),
    };
    await writeLatest(kv, '{"valid":true}');
    await expect(readLatest(kv)).resolves.toBe('{"valid":true}');
  });

  describe("off-day collection tracking", () => {
    it("marks the date only after the caller confirms collection succeeded", async () => {
      const values = new Map<string, string>();
      const kv = {
        get: vi.fn(async (key: string) => values.get(key) ?? null),
        put: vi.fn(async (key: string, value: string) => { values.set(key, value); }),
      };

      await expect(shouldCollectOffDay(kv, "2026-12-10")).resolves.toBe(true);
      expect(kv.put).not.toHaveBeenCalled();

      await markOffDayCollected(kv, "2026-12-10");
      await expect(shouldCollectOffDay(kv, "2026-12-10")).resolves.toBe(false);
    });
  });
});
