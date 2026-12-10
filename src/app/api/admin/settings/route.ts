import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { getEventSettings } from "@/lib/settings";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const settings = await getEventSettings();
  return NextResponse.json({ ok: true, settings });
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const eventDate = String(body.eventDate || "").trim();
    const venue = String(body.venue || "").trim();

    if (!eventDate) {
      return NextResponse.json(
        { ok: false, error: "Please set an event date/time." },
        { status: 400 }
      );
    }
    if (!venue) {
      return NextResponse.json(
        { ok: false, error: "Please enter a venue." },
        { status: 400 }
      );
    }

    const parsed = new Date(eventDate);
    if (Number.isNaN(parsed.getTime())) {
      return NextResponse.json(
        { ok: false, error: "Invalid date/time format." },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("event_settings")
      .upsert({
        id: 1,
        event_date: eventDate,
        venue,
        updated_at: new Date().toISOString(),
      })
      .select("event_date, venue, updated_at")
      .single();

    if (error) {
      console.error("settings update:", error);
      return NextResponse.json(
        {
          ok: false,
          error:
            error.message.includes("permission") || error.code === "42501"
              ? "Permission denied. Run supabase/event-settings.sql in Supabase SQL Editor."
              : "Could not save settings.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, settings: data });
  } catch (err) {
    console.error("settings PUT:", err);
    return NextResponse.json(
      { ok: false, error: "Server error." },
      { status: 500 }
    );
  }
}
