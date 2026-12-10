import { describe, expect, it, vi } from "vitest";
import { downloadAndStoreCrest } from "../src/storage/r2";

describe("crest storage", () => {
  it("does not download an existing crest", async () => {
    const fetchMock = vi.fn();
    const bucket = {
      head: vi.fn(async () => ({ arrayBuffer: async () => new ArrayBuffer(0) })),
      put: vi.fn(),
      get: vi.fn(),
    };
    await expect(downloadAndStoreCrest(bucket, "BOT", "https://example.test/BOT.png", fetchMock)).resolves.toBe("crests/BOT.png");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not fail collection when a crest download fails", async () => {
    const bucket = {
      head: vi.fn(async () => null),
      put: vi.fn(),
      get: vi.fn(),
    };
    await expect(downloadAndStoreCrest(bucket, "BOT", "https://example.test/BOT.png", vi.fn(async () => new Response("not found", { status: 404 })))).resolves.toBeNull();
  });

  it("stores a normalized crest path using png", async () => {
    const put = vi.fn();
    const bucket = {
      head: vi.fn(async () => null),
      put,
      get: vi.fn(),
    };
    await downloadAndStoreCrest(bucket, "BOT", "https://example.test/BOT.jpg", vi.fn(async () => new Response(new Uint8Array([1]), { status: 200 })));
    expect(put).toHaveBeenCalledWith("crests/BOT.png", expect.any(ArrayBuffer));
  });
});
