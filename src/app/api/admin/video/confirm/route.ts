import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { getPromoVideo } from "@/lib/video";

const BUCKET = "promo-videos";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const storagePath = String(body.storagePath || "");
    const publicUrl = String(body.publicUrl || "");
    const title = String(body.title || "Promo video").trim() || "Promo video";

    if (!storagePath || !publicUrl) {
      return NextResponse.json(
        { ok: false, error: "Missing upload details." },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();
    const existing = await getPromoVideo();

    if (existing) {
      if (existing.storage_path !== storagePath) {
        await supabase.storage.from(BUCKET).remove([existing.storage_path]);
      }

      const { data, error } = await supabase
        .from("promo_videos")
        .update({
          title,
          storage_path: storagePath,
          public_url: publicUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)
        .select("*")
        .single();

      if (error) {
        console.error("confirm update:", error);
        return NextResponse.json(
          { ok: false, error: "Could not update video record." },
          { status: 500 }
        );
      }

      return NextResponse.json({ ok: true, video: data });
    }

    const { data, error } = await supabase
      .from("promo_videos")
      .insert({
        title,
        storage_path: storagePath,
        public_url: publicUrl,
      })
      .select("*")
      .single();

    if (error) {
      console.error("confirm insert:", error);
      return NextResponse.json(
        { ok: false, error: "Could not save video record." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, video: data });
  } catch (err) {
    console.error("confirm video:", err);
    return NextResponse.json(
      { ok: false, error: "Server error." },
      { status: 500 }
    );
  }
}
