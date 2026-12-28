import { NextResponse } from "next/server";
import { getAdminPasskey, isValidPasskey } from "@/lib/admin-auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { passkey } = body;

    const actualPasskey = getAdminPasskey();
    if (!actualPasskey) {
      console.error("ADMIN_PASSKEY is not set. Admin login is disabled.");
      return NextResponse.json(
        { success: false, error: "Admin access is not configured" },
        { status: 503 },
      );
    }

    if (isValidPasskey(passkey)) {
      return NextResponse.json({ success: true, token: actualPasskey });
    }

    return NextResponse.json({ success: false, error: "Invalid Passcode" }, { status: 401 });
  } catch (error) {
    console.error("Admin login failed:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
