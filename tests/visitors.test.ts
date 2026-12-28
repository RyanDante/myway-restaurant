import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFakeDb } from "./fake-db";

const holder = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("@/lib/firebase", () => ({
  get db() {
    return holder.db;
  },
}));
vi.mock("@/lib/admin-auth", () => ({ requireAdmin: async () => null }));

const ID = "3f1c2b7e-6f0a-4b1d-9c55-0a1b2c3d4e5f";
const OTHER = "9b2d4c1a-1e3f-4a5b-8c7d-6e5f4a3b2c1d";
const db = createFakeDb();
let live: typeof import("@/app/api/live/route");
let admin: typeof import("@/app/api/admin/visitors/route");

beforeEach(async () => {
  // Fresh copies, so the page view cache and limits do not carry over
  vi.resetModules();
  live = await import("@/app/api/live/route");
  admin = await import("@/app/api/admin/visitors/route");
  db.reset();
  holder.db = db;
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("VERCEL_ANALYTICS_TOKEN", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
  // Monday 28 December 2026, 11:30 in Buea
  vi.useFakeTimers({ now: new Date("2026-12-28T10:30:00Z"), toFake: ["Date"] });
});

const ping = (body: unknown) =>
  live.POST(new Request("http://localhost/api/live", { method: "POST", body: JSON.stringify(body) }));
const read = async () => (await admin.GET(new Request("http://localhost/api/admin/visitors"))).json();

describe("live visitors", () => {
  it("counts each open page once and moves it when the visitor changes page", async () => {
    await ping({ id: ID, page: "/" });
    await ping({ id: OTHER, page: "/menu" });
    await ping({ id: ID, page: "/menu" });
    expect((await read()).live).toEqual({ total: 2, pages: { "/menu": 2 } });
  });

  it("forgets visitors who stop reporting", async () => {
    await ping({ id: ID, page: "/" });
    vi.setSystemTime(Date.now() + 91_000);
    expect((await read()).live.total).toBe(0);
  });

  it("refuses unknown pages and ignores previews", async () => {
    expect((await ping({ id: ID, page: "/<script>" })).status).toBe(400);
    vi.stubEnv("VERCEL_ENV", "preview");
    await ping({ id: ID, page: "/" });
    expect(db.rows("live").size).toBe(0);
  });

  it("stops saving once an address reports too often", async () => {
    vi.spyOn(db, "runTransaction").mockResolvedValue(undefined as never);
    let last = 0;
    for (let i = 0; i <= 600; i++) last = (await ping({ id: ID, page: "/" })).status;
    expect(last).toBe(429);
    vi.mocked(db.runTransaction).mockRestore();
  });
});

describe("page views", () => {
  it("says when Vercel is not connected, and still gives the live count", async () => {
    expect(await read()).toMatchObject({ live: { total: 0 }, traffic: null, trafficProblem: "not-connected" });
  });

  it("asks for at most 168 hours, leaves out the admin page, and drops the Others row", async () => {
    vi.stubEnv("VERCEL_ANALYTICS_TOKEN", "secret");
    const asked: URL[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      asked.push(new URL(url));
      const data = url.includes("by=hour")
        ? [{ timestamp: "2026-12-28T10:00:00.000Z", pageviews: 3 }]
        : url.includes("by=country")
          ? [{ country: "US", pageviews: 9, visitors: 2 }, { country: "CM", pageviews: 4, visitors: 3 }]
          : url.includes("by=deviceType")
            ? null
        : [{ requestPath: "/menu", pageviews: 2 }, { requestPath: "/", pageviews: 9 }, { requestPath: "Others", pageviews: 5 }];
      return Response.json({ data });
    });
    const body = await read();
    expect(body.traffic.pages).toEqual([{ path: "/", views: 9 }, { path: "/menu", views: 2 }]);
    expect(body.traffic.previousTotal).toBe(3);
    expect(body.traffic.countries).toEqual([{ name: "CM", visitors: 3 }, { name: "US", visitors: 2 }]);
    // One broken detail is left out and the rest still shows
    expect(body.traffic.devices).toEqual([]);
    for (const { searchParams } of asked) {
      expect(Date.parse(searchParams.get("until")!) - Date.parse(searchParams.get("since")!)).toBeLessThanOrEqual(168 * 3_600_000);
      expect(searchParams.get("filter")).toBe("requestPath ne '/admin'");
    }
    // Starts at midnight in Buea, six days ago
    expect(asked[0].searchParams.get("since")).toBe("2026-12-21T23:00:00.000Z");

    await read();
    expect(asked).toHaveLength(6);
    expect(JSON.stringify(body)).not.toContain("secret");
    vi.unstubAllGlobals();
  });

  it("reports a failure without hiding the live count", async () => {
    vi.stubEnv("VERCEL_ANALYTICS_TOKEN", "expired");
    vi.stubGlobal("fetch", async () => new Response("no", { status: 403 }));
    expect(await read()).toMatchObject({ live: { total: 0 }, traffic: null, trafficProblem: "failed" });
    vi.unstubAllGlobals();
  });
});

describe("bars", () => {
  it("adds hours up into days at the restaurant, not in UTC", async () => {
    const { weekBars, percentChange } = await import("@/lib/visitors");
    const hours = ["2026-12-27T22:00:00Z", "2026-12-27T23:00:00Z", "2026-12-28T10:00:00Z"].map((time) => ({ at: Date.parse(time), views: 2 }));
    expect(weekBars(hours).map(({ views }) => views)).toEqual([2, 4]);
    expect(percentChange(117, 18)).toBe(550);
    expect(percentChange(5, 0)).toBeNull();
  });
});
