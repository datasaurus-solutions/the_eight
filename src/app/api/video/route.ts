import { NextResponse } from "next/server";
import { getRegistrationSession } from "@/lib/auth";
import { getPromoVideo } from "@/lib/video";

export async function GET() {
  const session = await getRegistrationSession();
  const video = await getPromoVideo();

  if (!video) {
    return NextResponse.json({ ok: true, video: null, registered: Boolean(session) });
  }

  // Only registered users get a playable URL
  if (!session) {
    return NextResponse.json({
      ok: true,
      registered: false,
      video: { available: true, locked: true },
    });
  }

  return NextResponse.json({
    ok: true,
    registered: true,
    video: {
      available: true,
      locked: false,
      id: video.id,
      title: video.title,
      url: video.public_url,
    },
  });
}
