import "server-only";
import { barePath } from "./i18n";
import { trafficPeriod, type Share, type Traffic } from "./visitors";

const API = "https://api.vercel.com/v1/query/web-analytics/visits/aggregate";
const WEEK = 7 * 24 * 60 * 60 * 1000;
const CACHE_MS = 60_000;

interface Row {
  timestamp?: string;
  requestPath?: string;
  country?: string;
  referrerHostname?: string;
  deviceType?: string;
  pageviews: number;
  visitors: number;
}
type Dimension = "country" | "referrerHostname" | "deviceType";

// Shared by every open dashboard on this server instance, to stay well inside Vercel's API limits.
let cached: { at: number; traffic: Traffic } | undefined;

async function query(token: string, since: number, until: number, by: "hour" | "requestPath" | Dimension): Promise<Row[]> {
  const params = new URLSearchParams({
    projectId: process.env.VERCEL_ANALYTICS_PROJECT?.trim() || "myway-restaurant",
    since: new Date(since).toISOString(),
    until: new Date(until).toISOString(),
    by,
    // Staff using the dashboard are not visitors
    filter: "requestPath ne '/admin'",
  });
  const team = process.env.VERCEL_ANALYTICS_TEAM?.trim();
  if (team) params.set("slug", team);

  const response = await fetch(`${API}?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`Vercel analytics returned ${response.status}: ${await response.text()}`);
  return ((await response.json()) as { data: Row[] }).data;
}

/** An extra detail, so a failure leaves it out instead of hiding the page views. */
async function shares(token: string, since: number, until: number, by: Dimension): Promise<Share[]> {
  try {
    const rows = await query(token, since, until, by);
    return rows
      .map((row) => ({ name: row[by] ?? "", visitors: row.visitors }))
      .sort((a, b) => b.visitors - a.visitors);
  } catch (error) {
    console.error(`Failed to read visitors by ${by}:`, error);
    return [];
  }
}

/** Views per page, most viewed first. The French and English versions count together. */
function addUp(rows: Row[]) {
  const views = new Map<string, number>();
  for (const { requestPath, pageviews } of rows) {
    // Vercel adds up the pages past its limit in a row called "Others"
    if (!requestPath?.startsWith("/")) continue;
    const path = barePath(requestPath);
    views.set(path, (views.get(path) ?? 0) + pageviews);
  }
  return [...views].map(([path, total]) => ({ path, views: total })).sort((a, b) => b.views - a.views);
}

/** Page views from Vercel Web Analytics, or null when no access token is set. Throws when Vercel fails. */
export async function readTraffic(now = Date.now()): Promise<Traffic | null> {
  const token = process.env.VERCEL_ANALYTICS_TOKEN?.trim();
  if (!token) return null;
  if (cached && now - cached.at < CACHE_MS) return cached.traffic;

  const { since, until } = trafficPeriod(now);
  const [hours, previous, pages, countries, sources, devices] = await Promise.all([
    query(token, since, until, "hour"),
    query(token, since - WEEK, until - WEEK, "hour"),
    query(token, since, until, "requestPath"),
    shares(token, since, until, "country"),
    shares(token, since, until, "referrerHostname"),
    shares(token, since, until, "deviceType"),
  ]);
  const traffic: Traffic = {
    hours: hours.map(({ timestamp, pageviews }) => ({ at: Date.parse(timestamp!), views: pageviews })),
    previousTotal: previous.reduce((total, { pageviews }) => total + pageviews, 0),
    pages: addUp(pages),
    countries,
    sources,
    devices,
  };
  cached = { at: now, traffic };
  return traffic;
}
