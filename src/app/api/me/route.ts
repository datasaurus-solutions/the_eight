import { NextResponse } from "next/server";
import { getRegistrationSession } from "@/lib/auth";
import { getPromoVideo } from "@/lib/video";

export async function GET() {
  const session = await getRegistrationSession();
  const video = await getPromoVideo();

  return NextResponse.json({
    registered: Boolean(session),
    user: session
      ? {
          firstName: session.firstName,
          email: session.email,
        }
      : null,
    video: video
      ? {
          id: video.id,
          title: video.title,
          url: video.public_url,
        }
      : null,
  });
}
