import { NextResponse } from "next/server";
import { setRegistrationCookie, validateLogin } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = validateLogin({
      email: body.email,
      password: body.password,
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }

    const { email, password } = result.data;
    const supabase = createServiceClient();

    // password_hash is only used server-side for verification — never returned.
    const { data: row, error } = await supabase
      .from("registrations")
      .select("id, first_name, email, password_hash")
      .eq("email", email)
      .maybeSingle();

    if (error) {
      console.error("login lookup:", error);
      return NextResponse.json(
        { ok: false, error: "Server error. Please try again." },
        { status: 500 }
      );
    }

    if (!row) {
      return NextResponse.json(
        { ok: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, row.password_hash);
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await setRegistrationCookie({
      id: row.id,
      email: row.email,
      firstName: row.first_name,
    });

    return NextResponse.json({
      ok: true,
      firstName: row.first_name,
      email: row.email,
    });
  } catch (err) {
    console.error("login:", err);
    const message =
      err instanceof Error && err.message.includes("Missing")
        ? err.message
        : "Server error. Please try again.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
