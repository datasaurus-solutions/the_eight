"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

export default function LoginForm() {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    const fd = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fd.get("email"),
          password: fd.get("password"),
        }),
      });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "Login failed.");
      router.push("/admin/dashboard");
      router.refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-shell">
      <div className="admin-card">
        <Link className="logo" href="/" style={{ marginBottom: 28 }}>
          <Image src="/logo.svg" alt="" width={30} height={30} />
          THE<span style={{ color: "var(--acc)" }}>.</span>EI8HT
        </Link>
        <h2 style={{ font: "700 27px var(--head)", marginBottom: 8 }}>
          Admin login
        </h2>
        <p className="sub">Sign in to manage registrations and the promo video.</p>
        <form onSubmit={onSubmit}>
          <div className="f">
            <input
              id="admin-email"
              name="email"
              type="email"
              placeholder=" "
              required
              autoComplete="username"
            />
            <label htmlFor="admin-email">Email</label>
          </div>
          <div className="f">
            <input
              id="admin-password"
              name="password"
              type="password"
              placeholder=" "
              required
              autoComplete="current-password"
            />
            <label htmlFor="admin-password">Password</label>
          </div>
          <button className="go" type="submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
          <div className="msg" role="status">
            {msg}
          </div>
        </form>
      </div>
    </div>
  );
}
