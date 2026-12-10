import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { getPromoVideo } from "@/lib/video";

const BUCKET = "promo-videos";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const video = await getPromoVideo();
  return NextResponse.json({ ok: true, video });
}

export async function DELETE() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = createServiceClient();
    const existing = await getPromoVideo();

    if (!existing) {
      return NextResponse.json({ ok: true });
    }

    await supabase.storage.from(BUCKET).remove([existing.storage_path]);
    const { error } = await supabase
      .from("promo_videos")
      .delete()
      .eq("id", existing.id);

    if (error) {
      console.error("delete video:", error);
      return NextResponse.json(
        { ok: false, error: "Could not delete video." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin video DELETE:", err);
    return NextResponse.json(
      { ok: false, error: "Server error." },
      { status: 500 }
    );
  }
}
