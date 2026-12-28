import { NextResponse } from "next/server";
import { changePasscode, requireAdmin, setSession } from "@/lib/admin-auth";
import { guardLogin, refusal } from "@/lib/login-guard";
import { passcodeSchema } from "@/lib/validations";

export async function PUT(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const parsed = passcodeSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    // Counted like a login, so an unlocked phone cannot be used to guess the passcode.
    const result = await guardLogin(req, () => changePasscode(parsed.data.current, parsed.data.next));
    if (result.status === "ok") {
      return setSession(NextResponse.json({ success: true }), result.value);
    }
    const { error, seconds } = refusal(result, "The current passcode is not right.");
    return NextResponse.json({ error }, { status: seconds > 0 ? 429 : 400 });
  } catch (error) {
    console.error("Failed to change the admin passcode:", error);
    return NextResponse.json(
      { error: "Could not change the passcode. Please try again." },
      { status: 500 },
    );
  }
}
