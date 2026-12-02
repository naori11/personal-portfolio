import { readFile } from "node:fs/promises";
import { app } from "@azure/functions";
import * as Sentry from "@sentry/node";

if (!Sentry.getClient() && process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    tracesSampleRate: 1.0,
  });
}

const CACHE_TTL_MS = 15 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 5000;
const TRACKS_CONFIG_URL = new URL("../data/tracks.json", import.meta.url);

let tracksCache = null;

/** Clears the module-level tracks TTL cache (primarily for unit tests). */
export function clearTracksCache() {
  tracksCache = null;
}

/** Upgrades iTunes 100x100 artwork URLs to 300x300bb resolution. */
function upgradeArtworkUrl(url) {
  if (typeof url !== "string" || !url) return "";
  return url.replace(/100x100bb/i, "300x300bb");
}

/** Normalizes an iTunes track item and playlist config entry into the API shape. */
function normalizeTrack(item, entry) {
  if (!item || typeof item.previewUrl !== "string" || !item.previewUrl) {
    return null;
  }

  return {
    id: String(item.trackId ?? entry.itunesId ?? ""),
    title: item.trackName || entry.title || "Untitled",
    artist: item.artistName || entry.artist || "Unknown Artist",
    album: item.collectionName || "",
    artworkUrl: upgradeArtworkUrl(item.artworkUrl100),
    previewUrl: item.previewUrl,
    durationSec: 30,
    note: typeof entry.note === "string" ? entry.note : "",
  };
}

/** Fetches JSON from an upstream endpoint with an abort timeout. */
async function fetchJson(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`iTunes API responded with ${response.status}`);
  }
  return response.json();
}

/** Loads the playlist configuration from an override array or tracks.json. */
async function loadTrackConfig(overrideConfig) {
  if (Array.isArray(overrideConfig)) {
    return overrideConfig;
  }
  const raw = await readFile(TRACKS_CONFIG_URL, "utf8");
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

/** Resolves configured tracks via batched iTunes lookup and search fallback. */
async function resolveTracks(config, context) {
  const ids = config
    .map((entry) => (entry?.itunesId ? String(entry.itunesId).trim() : ""))
    .filter(Boolean);

  const byId = new Map();
  if (ids.length > 0) {
    // Encode each ID individually so commas remain unencoded for iTunes batch lookup
    const encodedIds = ids.map((id) => encodeURIComponent(id)).join(",");
    const lookupUrl = `https://itunes.apple.com/lookup?id=${encodedIds}`;
    const lookupData = await fetchJson(lookupUrl);
    for (const result of lookupData?.results ?? []) {
      if (result?.trackId) {
        byId.set(String(result.trackId), result);
      }
    }
  }

  const resolved = await Promise.allSettled(
    config.map(async (entry) => {
      if (!entry || typeof entry !== "object") return null;

      const idKey = entry.itunesId ? String(entry.itunesId).trim() : "";
      if (idKey && byId.has(idKey)) {
        return normalizeTrack(byId.get(idKey), entry);
      }

      const fallbackQuery =
        entry.query ||
        [entry.title, entry.artist].filter(Boolean).join(" ").trim();
      if (!fallbackQuery) return null;

      const searchUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(fallbackQuery)}&entity=song&limit=1`;
      const searchData = await fetchJson(searchUrl);
      return normalizeTrack(searchData?.results?.[0], entry);
    }),
  );

  for (const item of resolved) {
    if (item.status === "rejected") {
      context?.warn?.("Track resolution failed:", item.reason);
    }
  }

  return resolved
    .filter((item) => item.status === "fulfilled" && item.value !== null)
    .map((item) => item.value);
}

/** Azure Functions HTTP handler returning resolved iTunes track previews. */
export async function tracksHandler(
  _request,
  context = { warn: () => {}, error: () => {} },
  options = {},
) {
  try {
    const config = await loadTrackConfig(options.config);
    if (config.length === 0) {
      return {
        status: 200,
        headers: { "Cache-Control": "public, max-age=300" },
        jsonBody: { tracks: [] },
      };
    }

    const cacheKey = JSON.stringify(config);
    const now = Date.now();
    if (
      tracksCache &&
      tracksCache.key === cacheKey &&
      tracksCache.expiresAt > now
    ) {
      return {
        status: 200,
        headers: { "Cache-Control": "public, max-age=300" },
        jsonBody: { tracks: tracksCache.tracks },
      };
    }

    const tracks = await resolveTracks(config, context);
    if (tracks.length === 0) {
      context.error?.("No playable tracks resolved from iTunes API.");
      return {
        status: 502,
        jsonBody: { error: "Unable to load track previews" },
      };
    }

    tracksCache = {
      key: cacheKey,
      tracks,
      expiresAt: now + CACHE_TTL_MS,
    };

    return {
      status: 200,
      headers: { "Cache-Control": "public, max-age=300" },
      jsonBody: { tracks },
    };
  } catch (error) {
    Sentry.captureException(error);
    context.error?.("Tracks fetch error:", error);
    return {
      status: 502,
      jsonBody: { error: "Unable to load track previews" },
    };
  }
}

app.http("tracks", {
  methods: ["GET"],
  authLevel: "anonymous",
  handler: tracksHandler,
});
