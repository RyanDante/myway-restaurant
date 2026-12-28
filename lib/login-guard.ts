import "server-only";
import { createHmac } from "crypto";
import { isIPv6 } from "net";
import { db } from "./firebase";

export const TRIES_BEFORE_LOCK = 5;
export const LOCK_STEP_MS = 5 * 60 * 1000;
/** Wrong tries are forgotten after a day without another one. */
const FORGET_AFTER_MS = 24 * 60 * 60 * 1000;

interface Attempts {
  failures: number;
  lockedUntil: number;
  lastFailure: number;
}

const NO_ATTEMPTS: Attempts = { failures: 0, lockedUntil: 0, lastFailure: 0 };

export type LoginResult<T> =
  | { status: "ok"; value: T }
  | { status: "wrong"; triesLeft: number; waitMs: number }
  | { status: "locked"; waitMs: number };

/** The fifth wrong try waits 5 minutes, the sixth 10, the seventh 15, and so on. */
export function lockLength(failures: number): number {
  return Math.max(0, failures - TRIES_BEFORE_LOCK + 1) * LOCK_STEP_MS;
}

/** One home connection owns a whole IPv6 block, so changing address inside it must not reset the count. */
export function networkOf(ip: string): string {
  const address = ip.replace(/^::ffff:(?=\d+\.)/i, "");
  if (!isIPv6(address)) return address;
  const [head, tail] = address.toLowerCase().split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const zeros = tail === undefined ? 0 : Math.max(0, 8 - start.length - end.length);
  return [...start, ...Array<string>(zeros).fill("0"), ...end]
    .slice(0, 4)
    .map((group) => parseInt(group, 16).toString(16))
    .join(":");
}

function visitorKey(req: Request): string {
  // Vercel sets x-forwarded-for itself, so visitors cannot fake it there.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  // Keyed, so the saved record does not reveal the address.
  return createHmac("sha256", process.env.FIREBASE_PRIVATE_KEY || "local").update(networkOf(ip)).digest("hex");
}

async function judge<T>(
  saved: Attempts,
  check: () => Promise<T | null>,
): Promise<{ result: LoginResult<T>; next: Attempts | null }> {
  const now = Date.now();
  const attempts = saved.lastFailure > now - FORGET_AFTER_MS ? saved : NO_ATTEMPTS;
  if (saved.lockedUntil > now) {
    return { result: { status: "locked", waitMs: saved.lockedUntil - now }, next: saved };
  }

  const value = await check();
  if (value !== null) return { result: { status: "ok", value }, next: null };

  const failures = attempts.failures + 1;
  const waitMs = lockLength(failures);
  return {
    result: { status: "wrong", triesLeft: Math.max(0, TRIES_BEFORE_LOCK - failures), waitMs },
    next: { failures, lockedUntil: now + waitMs, lastFailure: now },
  };
}

// Only used when Firebase is not set up, as on a development computer.
const localAttempts = new Map<string, Attempts>();

/**
 * Runs the passcode check unless this visitor is locked out, and counts wrong answers.
 * The count is kept in the database, so every server shares it and a restart does not clear it.
 * It throws, and so refuses the login, when the count cannot be read.
 */
export async function guardLogin<T>(
  req: Request,
  check: () => Promise<T | null>,
): Promise<LoginResult<T>> {
  const key = visitorKey(req);

  if (!db) {
    const { result, next } = await judge(localAttempts.get(key) ?? NO_ATTEMPTS, check);
    if (next) localAttempts.set(key, next);
    else localAttempts.delete(key);
    return result;
  }

  const ref = db.collection("loginAttempts").doc(key);
  // A transaction, so guesses sent at the same moment are still counted one by one.
  return db.runTransaction(async (transaction) => {
    const doc = await transaction.get(ref);
    const saved = doc.exists ? (doc.data() as Attempts) : NO_ATTEMPTS;
    const { result, next } = await judge(saved, check);
    if (!next) {
      if (doc.exists) transaction.delete(ref);
    } else if (result.status === "wrong") {
      transaction.set(ref, { ...next });
    }
    return result;
  });
}

function minutes(waitMs: number): string {
  const count = Math.ceil(waitMs / 60_000);
  return count === 1 ? "1 minute" : `${count} minutes`;
}

/** What to tell someone whose passcode was refused. */
export function refusal(result: Exclude<LoginResult<unknown>, { status: "ok" }>, wrong: string) {
  const seconds = Math.ceil(result.waitMs / 1000);
  if (result.status === "locked") {
    return { error: `Too many wrong tries. Try again in ${minutes(result.waitMs)}.`, seconds };
  }
  if (result.waitMs > 0) {
    return { error: `${wrong} Login is locked for ${minutes(result.waitMs)}. Each wrong try after that waits longer.`, seconds };
  }
  return { error: `${wrong} ${result.triesLeft} ${result.triesLeft === 1 ? "try" : "tries"} left.`, seconds };
}
