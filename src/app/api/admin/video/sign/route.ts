import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { MAX_VIDEO_BYTES, MAX_VIDEO_LABEL } from "@/lib/config";
import { createServiceClient } from "@/lib/supabase/server";

const BUCKET = "promo-videos";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const fileName = String(body.fileName || "video.mp4");
    const contentType = String(body.contentType || "video/mp4");
    const fileSize = Number(body.fileSize || 0);

    if (!contentType.startsWith("video/")) {
      return NextResponse.json(
        { ok: false, error: "Only video files are allowed." },
        { status: 400 }
      );
    }

    if (fileSize > MAX_VIDEO_BYTES) {
      return NextResponse.json(
        {
          ok: false,
          error: `Video must be under ${MAX_VIDEO_LABEL} (HD quality supported).`,
        },
        { status: 400 }
      );
    }

    const ext = fileName.split(".").pop()?.toLowerCase() || "mp4";
    const storagePath = `promo-${Date.now()}.${ext}`;
    const supabase = createServiceClient();

    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUploadUrl(storagePath);

    if (error || !data) {
      console.error("signed upload:", error);
      return NextResponse.json(
        { ok: false, error: error?.message || "Could not create upload URL." },
        { status: 500 }
      );
    }

    const { data: publicData } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(storagePath);

    return NextResponse.json({
      ok: true,
      path: storagePath,
      token: data.token,
      signedUrl: data.signedUrl,
      publicUrl: publicData.publicUrl,
      contentType,
    });
  } catch (err) {
    console.error("sign upload:", err);
    return NextResponse.json(
      { ok: false, error: "Could not prepare upload." },
      { status: 500 }
    );
  }
}
