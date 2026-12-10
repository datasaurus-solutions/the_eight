import { NextResponse } from "next/server";
import { createAdminToken, setAdminCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "";

    if (!adminEmail || !adminPassword) {
      return NextResponse.json(
        {
          ok: false,
          error: "Admin credentials are not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local.",
        },
        { status: 500 }
      );
    }

    if (email !== adminEmail || password !== adminPassword) {
      return NextResponse.json(
        { ok: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = await createAdminToken(email);
    await setAdminCookie(token);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin login:", err);
    return NextResponse.json(
      { ok: false, error: "Login failed. Check ADMIN_SESSION_SECRET in .env.local." },
      { status: 500 }
    );
  }
}
