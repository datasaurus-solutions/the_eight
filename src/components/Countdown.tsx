"use client";

import { useEffect, useState } from "react";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

type Props = {
  eventDate: string;
};

export default function Countdown({ eventDate }: Props) {
  const [parts, setParts] = useState({ d: "00", h: "00", m: "00", s: "00" });
  const [valid, setValid] = useState(true);

  useEffect(() => {
    const ev = new Date(eventDate);
    if (Number.isNaN(ev.getTime())) {
      setValid(false);
      return;
    }

    const tick = () => {
      const diff = Math.max(0, ev.getTime() - Date.now());
      setParts({
        d: pad(Math.floor(diff / 864e5)),
        h: pad(Math.floor(diff / 36e5) % 24),
        m: pad(Math.floor(diff / 6e4) % 60),
        s: pad(Math.floor(diff / 1e3) % 60),
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [eventDate]);

  if (!valid) return null;

  return (
    <div className="count" aria-label="Countdown to the event">
      <div>
        <b>{parts.d}</b>
        <span>Days</span>
      </div>
      <div>
        <b>{parts.h}</b>
        <span>Hours</span>
      </div>
      <div>
        <b>{parts.m}</b>
        <span>Mins</span>
      </div>
      <div>
        <b>{parts.s}</b>
        <span>Secs</span>
      </div>
    </div>
  );
}
