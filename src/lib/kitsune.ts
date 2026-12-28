import "server-only";

/**
 * Kitsune's public service list, read on the server with an admin token.
 * The token never leaves this file.
 */

export type PublicService = {
  name: string;
  /** Null when its owner wrote none, or Kitsune does not send it yet. */
  description: string | null;
  url: string;
  status: "online" | "offline" | null;
};

export type ServiceList =
  | { ok: true; services: PublicService[] }
  | { ok: false };

const TIMEOUT_MS = 4000;
const MAX_PAGES = 10;
/** How long an answer is used without asking again. */
const FRESH_MS = 60 * 1000;
/** How long the last good answer stands in for one that failed. */
const KEEP_MS = 5 * 60 * 1000;

let lastGood: { services: PublicService[]; at: number } | null = null;

function parseService(value: unknown): PublicService | null {
  if (typeof value !== "object" || value === null) return null;
  const { name, description, url, status } = value as Record<string, unknown>;
  if (typeof name !== "string" || typeof url !== "string") return null;
  try {
    if (new URL(url).protocol !== "https:") return null;
  } catch {
    return null;
  }
  return {
    name,
    description:
      typeof description === "string" ? description.trim() || null : null,
    url,
    status: status === "online" || status === "offline" ? status : null,
  };
}

async function fetchAll(base: string, token: string): Promise<PublicService[]> {
  const deadline = AbortSignal.timeout(TIMEOUT_MS);
  const services: PublicService[] = [];
  let cursor: string | null = null;

  for (let page = 0; page < MAX_PAGES; page++) {
    const url = new URL("/api/admin/v1/public-services", base);
    url.searchParams.set("limit", "100");
    if (cursor) url.searchParams.set("cursor", cursor);
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      signal: deadline,
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`Kitsune answered ${response.status}`);

    const body = (await response.json()) as {
      services?: unknown;
      nextCursor?: unknown;
    };
    if (!Array.isArray(body.services)) throw new Error("Unexpected answer");
    for (const each of body.services) {
      const service = parseService(each);
      if (service) services.push(service);
    }
    if (typeof body.nextCursor !== "string") break;
    cursor = body.nextCursor;
  }
  return services;
}

/** One request at a time, however many visitors wait for it. */
let refreshing: Promise<ServiceList> | null = null;

function refresh(base: string, token: string): Promise<ServiceList> {
  refreshing ??= fetchAll(base, token)
    .then((services): ServiceList => {
      lastGood = { services, at: Date.now() };
      return { ok: true, services };
    })
    .catch((error: unknown): ServiceList => {
      // The message only: it holds a status or a timeout, never the token.
      console.error(
        "Could not read Kitsune's public service list:",
        error instanceof Error ? error.message : "unknown error",
      );
      return lastGood && Date.now() - lastGood.at < KEEP_MS
        ? { ok: true, services: lastGood.services }
        : { ok: false };
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/**
 * Never throws. An answer is used for a minute. After that, visitors get the
 * old one at once while a new one is fetched, so only the first visitor after
 * a start waits for Kitsune. When Kitsune is slow, down or refuses the token,
 * the last good answer stands in for a few minutes, and then `{ ok: false }`.
 */
export async function listPublicServices(): Promise<ServiceList> {
  const token = process.env.PANEL_TOKEN;
  const base = process.env.PANEL_URL || "https://kitsune.pawnode.co";
  if (!token) return { ok: false };

  const age = lastGood ? Date.now() - lastGood.at : Infinity;
  if (lastGood && age < FRESH_MS) {
    return { ok: true, services: lastGood.services };
  }
  const next = refresh(base, token);
  if (lastGood && age < KEEP_MS) {
    return { ok: true, services: lastGood.services };
  }
  return next;
}
