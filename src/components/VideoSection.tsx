"use client";

import { useEffect, useRef } from "react";

type Props = {
  registered: boolean;
  videoUrl: string | null;
};

export default function VideoSection({ registered, videoUrl }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const markIn = (el: Element) => el.classList.add("in");

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            markIn(entry.target);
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
  }, [registered, videoUrl]);

  // After login, force-reveal the section and reload the video element.
  useEffect(() => {
    const root = sectionRef.current;
    if (root && registered) {
      root.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
    }

    const video = videoRef.current;
    if (!video) return;

    if (!registered) {
      video.pause();
      const blockPlay = () => {
        video.pause();
      };
      video.addEventListener("play", blockPlay);
      return () => video.removeEventListener("play", blockPlay);
    }

    video.load();
  }, [registered, videoUrl]);

  const hasVideo = Boolean(videoUrl);
  const locked = !registered;
  const empty = !hasVideo;

  let overlayText = "Video coming soon";
  if (hasVideo && locked) overlayText = "Log in to unlock video";

  return (
    <section className="blk center" id="video" ref={sectionRef}>
      <div className="eyebrow rv">Watch</div>
      <h2 className="rv">See what THE EI8HT is all about.</h2>
      <div
        className={`player rv${empty ? " empty" : ""}${locked && hasVideo ? " locked" : ""}`}
      >
        {hasVideo && (
          <video
            ref={videoRef}
            key={`${videoUrl}-${registered ? "open" : "locked"}`}
            controls={registered}
            playsInline
            preload={registered ? "auto" : "metadata"}
            src={videoUrl!}
            controlsList="nodownload"
          />
        )}
        {(empty || locked) && (
          <div className="soon">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <path d="M10 8.5l6 3.5-6 3.5z" />
            </svg>
            <span>{overlayText}</span>
          </div>
        )}
      </div>
      {locked && hasVideo && (
        <p
          className="rv"
          style={{ marginTop: 16, color: "var(--mut)", fontSize: 13 }}
        >
          Register and log in above to play this video.
        </p>
      )}
    </section>
  );
}
