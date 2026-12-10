import HomeClient from "@/components/HomeClient";
import { getRegistrationState } from "@/lib/auth";
import { getEventSettings } from "@/lib/settings";
import { getPromoVideo } from "@/lib/video";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { session, staleCookie } = await getRegistrationState();
  const video = await getPromoVideo();
  const settings = await getEventSettings();

  return (
    <HomeClient
      eventDate={settings.event_date}
      venue={settings.venue}
      registered={Boolean(session)}
      firstName={session?.firstName ?? null}
      email={session?.email ?? null}
      videoUrl={video?.public_url ?? null}
      clearStaleCookie={staleCookie}
    />
  );
}
