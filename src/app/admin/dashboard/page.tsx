import { redirect } from "next/navigation";
import DashboardClient from "@/components/admin/DashboardClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { getEventSettings } from "@/lib/settings";
import { getPromoVideo } from "@/lib/video";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin");
  }

  let users: Array<{
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    created_at: string;
  }> = [];

  try {
    const supabase = createServiceClient();
    const { data } = await supabase
      .from("registrations")
      .select("id, first_name, last_name, email, phone, created_at")
      .order("created_at", { ascending: false });
    users = data || [];
  } catch (err) {
    console.error("dashboard users:", err);
  }

  const video = await getPromoVideo();
  const settings = await getEventSettings();

  return (
    <DashboardClient
      users={users}
      video={
        video
          ? {
              id: video.id,
              title: video.title,
              public_url: video.public_url,
              updated_at: video.updated_at,
            }
          : null
      }
      eventDate={settings.event_date}
      venue={settings.venue}
    />
  );
}
