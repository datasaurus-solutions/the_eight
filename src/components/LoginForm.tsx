"use client";

import { FormEvent, useState } from "react";
import { isValidEmail } from "@/lib/emailValidation";

type Props = {
  initialEmail?: string;
  notice?: string;
  onLoggedIn: (info: { firstName: string; email: string }) => void;
  onNeedRegister?: () => void;
};

export default function LoginForm({
  initialEmail = "",
  notice = "",
  onLoggedIn,
  onNeedRegister,
}: Props) {
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  function checkEmail(value: string) {
    const ok = isValidEmail(value);
    setBad((prev) => ({ ...prev, email: !ok }));
    return ok;
  }

  function checkPassword(value: string) {
    const ok = value.length > 0;
    setBad((prev) => ({ ...prev, password: !ok }));
    return ok;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const email = String(fd.get("email") || "");
    const password = String(fd.get("password") || "");

    const ok = checkEmail(email) && checkPassword(password);
    if (!ok) return;

    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "Login failed.");

      onLoggedIn({
        firstName: out.firstName || "",
        email: out.email || email.trim(),
      });
    } catch (err) {
      setMsg(
        err instanceof Error
          ? err.message
          : "We couldn’t log you in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" id="register">
      <div className="head">
        <h2>Log in</h2>
        <p className="sub">
          {notice || "Use your email and password to continue."}
        </p>
      </div>
      <form onSubmit={onSubmit} noValidate>
        <div className={`f${bad.email ? " bad" : ""}`}>
          <input
            id="login-email"
            name="email"
            type="email"
            placeholder=" "
            autoComplete="email"
            defaultValue={initialEmail}
            onBlur={(e) => checkEmail(e.target.value)}
          />
          <label htmlFor="login-email">Email address</label>
          <div className="err">
            Use a valid email with a real domain (e.g. name@gmail.com).
          </div>
        </div>
        <div className={`f${bad.password ? " bad" : ""}`}>
          <input
            id="login-password"
            name="password"
            type="password"
            placeholder=" "
            autoComplete="current-password"
            onBlur={(e) => checkPassword(e.target.value)}
          />
          <label htmlFor="login-password">Password</label>
          <div className="err">Please enter your password.</div>
        </div>
        <button className="go" type="submit" disabled={loading}>
          {loading ? "Signing in…" : "Log in"}
        </button>
        <div className="msg" role="status">
          {msg}
        </div>
      </form>
      {onNeedRegister && (
        <p className="auth-switch">
          Need an account?{" "}
          <button type="button" className="auth-link" onClick={onNeedRegister}>
            Register
          </button>
        </p>
      )}
    </div>
  );
}
