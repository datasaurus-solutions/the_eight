"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  eventDate: string;
  venue: string;
};

function toLocalInputValue(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function EventSettingsForm({ eventDate, venue }: Props) {
  const router = useRouter();
  const [dateValue, setDateValue] = useState(toLocalInputValue(eventDate));
  const [venueValue, setVenueValue] = useState(venue);
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    setSaving(true);

    try {
      const local = new Date(dateValue);
      if (Number.isNaN(local.getTime())) {
        throw new Error("Please choose a valid date and time.");
      }

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventDate: local.toISOString(),
          venue: venueValue.trim(),
        }),
      });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "Could not save.");

      setStatus({ type: "ok", text: "Event date and venue saved. User site is updated." });
      router.refresh();
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Could not save.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-panel">
      <h2>Event details</h2>
      <p className="hint">
        These values show on the public homepage (date chip, venue chip, and
        countdown).
      </p>

      <form onSubmit={onSubmit}>
        <div className="f">
          <input
            id="event-date"
            type="datetime-local"
            value={dateValue}
            onChange={(e) => setDateValue(e.target.value)}
            required
            style={{ paddingTop: 22, paddingBottom: 8 }}
          />
          <label htmlFor="event-date">Event date &amp; time</label>
        </div>
        <div className="f">
          <input
            id="event-venue"
            placeholder=" "
            value={venueValue}
            onChange={(e) => setVenueValue(e.target.value)}
            required
          />
          <label htmlFor="event-venue">Venue</label>
        </div>
        <div className="admin-actions">
          <button className="cta" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save details"}
          </button>
        </div>
      </form>

      {status && (
        <p className={`admin-status ${status.type === "ok" ? "ok" : "error"}`}>
          {status.text}
        </p>
      )}
    </div>
  );
}
