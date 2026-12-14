"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function SiteNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav id="nav" className={`site-nav${scrolled ? " s" : ""}`}>
      <Link className="logo" href="/#top" aria-label="THE EI8HT">
        THE<span style={{ color: "var(--acc)" }}>.</span>EI8HT
      </Link>
      <p className="nav-tagline">Men at work to build a prosperous community</p>
      <a className="cta" href="#video">
        Watch the Video
      </a>
    </nav>
  );
}
