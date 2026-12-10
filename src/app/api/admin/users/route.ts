import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("registrations")
      .select("id, first_name, last_name, email, phone, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("admin users:", error);
      return NextResponse.json(
        { ok: false, error: "Could not load users." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, users: data || [] });
  } catch (err) {
    console.error("admin users:", err);
    return NextResponse.json(
      { ok: false, error: "Server error." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get("id") || "";

    if (!id) {
      const body = await request.json().catch(() => ({}));
      id = String(body.id || "");
    }

    if (!id) {
      return NextResponse.json(
        { ok: false, error: "Missing user id." },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();
    const { error } = await supabase.from("registrations").delete().eq("id", id);

    if (error) {
      console.error("admin delete user:", error);
      return NextResponse.json(
        { ok: false, error: "Could not delete user." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin delete user:", err);
    return NextResponse.json(
      { ok: false, error: "Server error." },
      { status: 500 }
    );
  }
}
