import { NextResponse } from "next/server";
import { clearRegistrationCookie } from "@/lib/auth";

/** Clears stale registration cookie (e.g. after admin deletes the user). */
export async function POST() {
  await clearRegistrationCookie();
  return NextResponse.json({ ok: true });
}
