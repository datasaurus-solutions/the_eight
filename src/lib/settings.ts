import { createServiceClient } from "./supabase/server";
import { EVENT_DATE, VENUE } from "./config";

export type EventSettings = {
  event_date: string;
  venue: string;
  updated_at?: string;
};

export async function getEventSettings(): Promise<EventSettings> {
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("event_settings")
      .select("event_date, venue, updated_at")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      if (error) console.error("getEventSettings:", error.message);
      return { event_date: EVENT_DATE, venue: VENUE };
    }

    return {
      event_date: data.event_date || EVENT_DATE,
      venue: data.venue || VENUE,
      updated_at: data.updated_at,
    };
  } catch (err) {
    console.error("getEventSettings:", err);
    return { event_date: EVENT_DATE, venue: VENUE };
  }
}
