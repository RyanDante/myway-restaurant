import "server-only";
import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

/** The configured admin passcode, or null when none is set. There is no default. */
export function getAdminPasskey(): string | null {
  return process.env.ADMIN_PASSKEY?.trim() || null;
}

/** Compares in constant time. Always false when ADMIN_PASSKEY is not set. */
export function isValidPasskey(candidate: unknown): boolean {
  const expected = getAdminPasskey();
  if (!expected || typeof candidate !== "string") return false;

  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(candidate.trim()), hash(expected));
}

/** Returns an error response if the request is not from an admin, otherwise null. */
export function requireAdmin(req: Request): NextResponse | null {
  if (!getAdminPasskey()) {
    console.error("ADMIN_PASSKEY is not set. Admin access is disabled.");
    return NextResponse.json({ error: "Admin access is not configured" }, { status: 503 });
  }

  const passkey = req.headers.get("Authorization")?.replace("Bearer ", "");
  if (!isValidPasskey(passkey)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}
