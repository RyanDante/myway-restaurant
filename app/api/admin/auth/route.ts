import { NextResponse } from "next/server";
import { logIn, setSession } from "@/lib/admin-auth";
import { guardLogin, refusal } from "@/lib/login-guard";

/** Log in. */
export async function POST(req: Request) {
  try {
    const { passkey } = await req.json();
    if (typeof passkey !== "string" || !passkey.trim() || passkey.length > 200) {
      return NextResponse.json({ error: "Enter the passcode." }, { status: 400 });
    }

    const result = await guardLogin(req, () => logIn(passkey));
    if (result.status === "ok") {
      return setSession(NextResponse.json({ success: true }), result.value);
    }
    const { error, seconds } = refusal(result, "That passcode is not right.");
    return NextResponse.json(
      { error, retryAfter: seconds },
      seconds > 0 ? { status: 429, headers: { "Retry-After": String(seconds) } } : { status: 401 },
    );
  } catch (error) {
    console.error("Admin login failed:", error);
    return NextResponse.json(
      { error: "Login is not available right now. Please try again." },
      { status: 503 },
    );
  }
}

/** Log out. */
export async function DELETE() {
  return setSession(NextResponse.json({ success: true }), "");
}
