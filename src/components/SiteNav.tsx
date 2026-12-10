"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  showRegisterCta?: boolean;
};

export default function SiteNav({ showRegisterCta = true }: Props) {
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
        <Image src="/logo.svg" alt="" width={30} height={30} priority />
        THE<span style={{ color: "var(--acc)" }}>.</span>EI8HT
      </Link>
      {showRegisterCta ? (
        <a className="cta" href="#register">
          Register
        </a>
      ) : (
        <a className="cta" href="#video">
          Watch
        </a>
      )}
    </nav>
  );
}
