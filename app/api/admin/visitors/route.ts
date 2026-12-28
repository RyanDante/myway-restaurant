import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/firebase";
import { readTraffic } from "@/lib/traffic";
import { activeSessions, type VisitorData } from "@/lib/visitors";

async function readLive(): Promise<VisitorData["live"]> {
  if (!db) return null;
  const saved = (await db.collection("live").doc("now").get()).data()?.sessions ?? {};
  const sessions = Object.values(activeSessions(saved, Date.now()));
  const pages: Record<string, number> = {};
  for (const { page } of sessions) pages[page] = (pages[page] ?? 0) + 1;
  return { total: sessions.length, pages };
}

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  // Each half is shown on its own, so one failing does not hide the other.
  const [live, traffic] = await Promise.allSettled([readLive(), readTraffic()]);
  if (live.status === "rejected") console.error("Failed to read live visitors:", live.reason);
  if (traffic.status === "rejected") console.error("Failed to read page views:", traffic.reason);

  const views = traffic.status === "fulfilled" ? traffic.value : null;
  const data: VisitorData = {
    live: live.status === "fulfilled" ? live.value : null,
    traffic: views,
    trafficProblem: views ? null : traffic.status === "rejected" ? "failed" : "not-connected",
  };
  return NextResponse.json(data);
}
