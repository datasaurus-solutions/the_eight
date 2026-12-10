import { createServiceClient } from "./supabase/server";

export type PromoVideo = {
  id: string;
  title: string;
  storage_path: string;
  public_url: string;
  created_at: string;
  updated_at: string;
};

export async function getPromoVideo(): Promise<PromoVideo | null> {
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("promo_videos")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("getPromoVideo:", error.message);
      return null;
    }
    return data as PromoVideo | null;
  } catch (err) {
    console.error("getPromoVideo:", err);
    return null;
  }
}
