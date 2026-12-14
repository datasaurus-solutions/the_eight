import { NextResponse } from "next/server";
import { getRegistrationSession } from "@/lib/auth";
import { getPromoVideo } from "@/lib/video";

export async function GET() {
  const session = await getRegistrationSession();
  const video = await getPromoVideo();

  if (!video) {
    return NextResponse.json({
      ok: true,
      video: null,
      registered: Boolean(session),
    });
  }

  // Video is public — available to every visitor.
  return NextResponse.json({
    ok: true,
    registered: Boolean(session),
    video: {
      available: true,
      locked: false,
      id: video.id,
      title: video.title,
      url: video.public_url,
    },
  });
}
