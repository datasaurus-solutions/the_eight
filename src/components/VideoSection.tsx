"use client";

import { useEffect, useRef } from "react";

type Props = {
  videoUrl: string | null;
};

export default function VideoSection({ videoUrl }: Props) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    root.querySelectorAll(".rv").forEach((el, i) => {
      (el as HTMLElement).style.transitionDelay = `${(i % 4) * 0.12}s`;
      io.observe(el);
    });

    return () => io.disconnect();
  }, [videoUrl]);

  const hasVideo = Boolean(videoUrl);
  const empty = !hasVideo;

  return (
    <section className="blk center" id="video" ref={sectionRef}>
      <div className="eyebrow rv">Watch</div>
      <h2 className="rv">See what THE EI8HT is all about.</h2>
      <div className={`player rv${empty ? " empty" : ""}`}>
        {hasVideo && (
          <video
            key={videoUrl!}
            controls
            playsInline
            preload="metadata"
            src={videoUrl!}
            controlsList="nodownload"
          />
        )}
        {empty && (
          <div className="soon">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <path d="M10 8.5l6 3.5-6 3.5z" />
            </svg>
            <span>Video coming soon</span>
          </div>
        )}
      </div>
    </section>
  );
}
