import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearTracksCache, tracksHandler } from "../functions/tracks.js";

function createMockContext() {
  return {
    warn: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  };
}

function makeItunesResult(overrides = {}) {
  return {
    trackId: 6815569646,
    trackName: "Rollercoaster",
    artistName: "IV OF SPADES",
    collectionName: "Rollercoaster - Single",
    artworkUrl100: "https://is1-ssl.mzstatic.com/image/thumb/100x100bb.jpg",
    previewUrl: "https://audio-ssl.itunes.apple.com/sample.m4a",
    ...overrides,
  };
}

describe("Tracks Azure Function Handler", () => {
  beforeEach(() => {
    clearTracksCache();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("batches itunesId lookups, upgrades artwork, preserves order, and attaches notes", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [
          makeItunesResult({
            trackId: 6804744599,
            trackName: "I’m gonna TOESA (feat. Kian84)",
            artistName: "SOYEON",
          }),
          makeItunesResult({
            trackId: 6815569646,
            trackName: "Rollercoaster",
            artistName: "IV OF SPADES",
          }),
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const config = [
      { itunesId: "6815569646", note: "" },
      {
        itunesId: "6804744599",
        note: "No, I'm not actually quitting my job.",
      },
    ];

    const res = await tracksHandler({}, createMockContext(), { config });

    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain(
      "https://itunes.apple.com/lookup?id=6815569646,6804744599",
    );
    expect(res.jsonBody.tracks).toEqual([
      {
        id: "6815569646",
        title: "Rollercoaster",
        artist: "IV OF SPADES",
        album: "Rollercoaster - Single",
        artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/300x300bb.jpg",
        previewUrl: "https://audio-ssl.itunes.apple.com/sample.m4a",
        durationSec: 30,
        note: "",
      },
      {
        id: "6804744599",
        title: "I’m gonna TOESA (feat. Kian84)",
        artist: "SOYEON",
        album: "Rollercoaster - Single",
        artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/300x300bb.jpg",
        previewUrl: "https://audio-ssl.itunes.apple.com/sample.m4a",
        durationSec: 30,
        note: "No, I'm not actually quitting my job.",
      },
    ]);
  });

  it("supports query-only entries via iTunes search fallback and skips entries without previewUrl", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [
            makeItunesResult({
              trackId: 1828393595,
              trackName: "0+0",
              artistName: "HANRORO",
            }),
          ],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [makeItunesResult({ trackId: 999, previewUrl: "" })],
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    const config = [
      { query: "0+0 Hanroro", note: "Looping this" },
      { query: "Missing Preview Track" },
    ];

    const res = await tracksHandler({}, createMockContext(), { config });

    expect(res.status).toBe(200);
    expect(res.jsonBody.tracks).toHaveLength(1);
    expect(res.jsonBody.tracks[0]).toMatchObject({
      id: "1828393595",
      title: "0+0",
      artist: "HANRORO",
      note: "Looping this",
    });
  });

  it("returns cached tracks within TTL without re-fetching upstream", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ results: [makeItunesResult()] }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const config = [{ itunesId: "6815569646" }];
    const first = await tracksHandler({}, createMockContext(), { config });
    const second = await tracksHandler({}, createMockContext(), { config });

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns 502 when upstream fails and zero tracks resolve", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("Network timeout"));
    vi.stubGlobal("fetch", fetchMock);

    const config = [{ itunesId: "6815569646" }];
    const context = createMockContext();
    const res = await tracksHandler({}, context, { config });

    expect(res.status).toBe(502);
    expect(res.jsonBody).toEqual({ error: "Unable to load track previews" });
    expect(context.error).toHaveBeenCalled();
  });

  it("logs a warning when an individual track fallback lookup rejects", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [
            makeItunesResult({
              trackId: 1828393595,
              trackName: "0+0",
              artistName: "HANRORO",
            }),
          ],
        }),
      })
      .mockRejectedValueOnce(new Error("Search fallback failed"));
    vi.stubGlobal("fetch", fetchMock);

    const config = [
      { query: "0+0 Hanroro", note: "Looping this" },
      { query: "Failing Track" },
    ];
    const context = createMockContext();
    const res = await tracksHandler({}, context, { config });

    expect(res.status).toBe(200);
    expect(res.jsonBody.tracks).toHaveLength(1);
    expect(context.warn).toHaveBeenCalledWith(
      expect.stringContaining("Track resolution failed"),
      expect.any(Error),
    );
  });

  it("returns 200 with empty array when playlist config is empty", async () => {
    const res = await tracksHandler({}, createMockContext(), { config: [] });

    expect(res.status).toBe(200);
    expect(res.jsonBody).toEqual({ tracks: [] });
  });

  it("loads starter tracks from tracks.json when no config override is provided", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [
          makeItunesResult({
            trackId: 6815569646,
            trackName: "Rollercoaster",
            artistName: "IV OF SPADES",
          }),
          makeItunesResult({
            trackId: 1828393595,
            trackName: "0+0",
            artistName: "HANRORO",
          }),
          makeItunesResult({
            trackId: 1456103133,
            trackName: "For Lovers Who Hesitate",
            artistName: "JANNABI",
          }),
          makeItunesResult({
            trackId: 6804744599,
            trackName: "I'm gonna TOESA",
            artistName: "SOYEON",
          }),
          makeItunesResult({
            trackId: 1538286503,
            trackName: "Pastel Rain",
            artistName: "Sangatsu no Phantasia",
          }),
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const res = await tracksHandler({}, createMockContext());

    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res.jsonBody.tracks).toHaveLength(5);
    expect(res.jsonBody.tracks[3].note).toBe(
      "No, I'm not actually quitting my job.",
    );
  });
});
