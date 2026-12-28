import "server-only";
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";

const scryptAsync = promisify<string, string, number, Buffer>(scrypt);
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
export const SESSION_COOKIE = "myway_admin";

interface Credential {
  salt: string;
  hash: Buffer;
}

const hashPasscode = (passcode: string, salt: string) => scryptAsync(passcode.trim(), salt, 32);

let envCredential: Promise<Credential> | undefined;

const passcodeDoc = () => db?.collection("settings").doc("admin");

/**
 * The passcode set in the dashboard, or ADMIN_PASSKEY until one is set. Null when there is neither.
 * Throws if the database cannot be read, so a replaced ADMIN_PASSKEY never works again by accident.
 * To recover a forgotten passcode, delete settings/admin in Firestore and use ADMIN_PASSKEY.
 */
async function getCredential(): Promise<Credential | null> {
  const saved = (await passcodeDoc()?.get())?.data();
  if (saved) return { salt: saved.salt, hash: Buffer.from(saved.hash, "hex") };

  const fromEnv = process.env.ADMIN_PASSKEY?.trim();
  if (!fromEnv) return null;
  const salt = "myway-admin-env";
  envCredential ??= hashPasscode(fromEnv, salt).then((hash) => ({ salt, hash }));
  return envCredential;
}

// Signed with the passcode's hash, so changing the passcode logs every device out.
const sign = (expires: string, credential: Credential) =>
  createHmac("sha256", credential.hash).update(`admin-session:${expires}`).digest();

function createSession(credential: Credential): string {
  const expires = String(Date.now() + SESSION_MS);
  return `${expires}.${sign(expires, credential).toString("base64url")}`;
}

function isValidSession(token: string, credential: Credential): boolean {
  const [expires, signature = ""] = token.split(".");
  if (!(Number(expires) > Date.now())) return false;
  const given = Buffer.from(signature, "base64url");
  const expected = sign(expires, credential);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function matches(passcode: string, credential: Credential): Promise<boolean> {
  return timingSafeEqual(await hashPasscode(passcode, credential.salt), credential.hash);
}

/** Returns a session token, or null for a wrong passcode. Throws when no passcode is set. */
export async function logIn(passcode: string): Promise<string | null> {
  const credential = await getCredential();
  if (!credential) throw new Error("No admin passcode is set");
  return (await matches(passcode, credential)) ? createSession(credential) : null;
}

/** Saves a new passcode and returns a new session, or null when the current passcode is wrong. */
export async function changePasscode(current: string, next: string): Promise<string | null> {
  const doc = passcodeDoc();
  const credential = await getCredential();
  if (!doc || !credential) throw new Error("The passcode cannot be saved");
  if (!(await matches(current, credential))) return null;

  const salt = randomBytes(16).toString("hex");
  const hash = await hashPasscode(next, salt);
  // Only the salted hash is stored; the passcode itself cannot be read back.
  await doc.set({ salt, hash: hash.toString("hex"), updatedAt: new Date().toISOString() });
  return createSession({ salt, hash });
}

/**
 * Keeps the login in a cookie that scripts cannot read, that travels only over HTTPS
 * and that other websites cannot make the browser send.
 */
export function setSession(response: NextResponse, token: string): NextResponse {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: token ? SESSION_MS / 1000 : 0,
  });
  return response;
}

/** For pages. A login that cannot be checked counts as logged out. */
export async function isLoggedIn(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return false;
  try {
    const credential = await getCredential();
    return credential !== null && isValidSession(token, credential);
  } catch (error) {
    console.error("Could not read the admin passcode:", error);
    return false;
  }
}

function sessionToken(req: Request): string {
  const cookie = req.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  return cookie ? decodeURIComponent(cookie.slice(SESSION_COOKIE.length + 1)) : "";
}

/** Returns an error response if the request is not from an admin, otherwise null. */
export async function requireAdmin(req: Request): Promise<NextResponse | null> {
  let credential: Credential | null;
  try {
    credential = await getCredential();
  } catch (error) {
    console.error("Could not read the admin passcode:", error);
    return NextResponse.json(
      { error: "Could not check your login. Please try again." },
      { status: 500 },
    );
  }
  if (!credential) {
    console.error("ADMIN_PASSKEY is not set. Admin access is disabled.");
    return NextResponse.json({ error: "Admin access is not configured" }, { status: 503 });
  }

  if (!isValidSession(sessionToken(req), credential)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}
