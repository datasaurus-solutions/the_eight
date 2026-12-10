"use client";

import { useEffect } from "react";

export default function Background() {
  useEffect(() => {
    const glow = document.getElementById("glow");
    if (!glow) return;

    const onMove = (e: PointerEvent) => {
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <>
      <div className="bg" id="bg">
        <div className="orb o1" />
        <div className="orb o2" />
      </div>
      <div className="shade" />
      <div id="glow" />
    </>
  );
}
