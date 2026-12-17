"use client";

import { FormEvent, useState } from "react";
import {
  emailValidationMessage,
  isValidEmail,
} from "@/lib/emailValidation";

type Props = {
  onRegistered: (info: { firstName: string; email: string }) => void;
  onNeedLogin?: (email?: string) => void;
};

const rules = {
  first: (v: string) => v.trim().length > 1,
  last: (v: string) => v.trim().length > 1,
  email: (v: string) => isValidEmail(v),
  phone: (v: string) => /^\+?[0-9]{7,15}$/.test(v.trim()),
  password: (v: string) => v.length >= 8,
};

export default function RegisterForm({ onRegistered, onNeedLogin }: Props) {
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const [emailErr, setEmailErr] = useState(
    "Use a valid email with a real domain (e.g. name@gmail.com)."
  );
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  function check(id: keyof typeof rules, value: string) {
    const ok = rules[id](value);
    setBad((prev) => ({ ...prev, [id]: !ok }));
    if (id === "email" && !ok) {
      setEmailErr(emailValidationMessage(value));
    }
    return ok;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const firstName = String(fd.get("firstName") || "");
    const lastName = String(fd.get("lastName") || "");
    const email = String(fd.get("email") || "");
    const phone = String(fd.get("phone") || "");
    const password = String(fd.get("password") || "");
    const company = String(fd.get("company") || "");
    const consent = Boolean(fd.get("consent"));

    const ok =
      check("first", firstName) &&
      check("last", lastName) &&
      check("email", email) &&
      check("phone", phone) &&
      check("password", password);

    if (!ok) return;
    if (!consent) {
      setMsg("Please tick the consent box to continue.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          password,
          company,
          consent,
        }),
      });
      const out = await res.json();
      if (!out.ok) {
        if (out.alreadyRegistered && onNeedLogin) {
          onNeedLogin(email.trim());
          return;
        }
        throw new Error(out.error || "Something went wrong.");
      }

      const name = out.firstName || firstName.trim();
      const mail = out.email || email.trim();
      onRegistered({ firstName: name, email: mail });
    } catch (err) {
      setMsg(
        err instanceof Error
          ? err.message
          : "We couldn’t complete your registration. Please try again shortly."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" id="register">
      <div className="head">
        <h2>Register for the event</h2>
        <p className="sub">
          Create your account, then log in to reserve your place at the event.
        </p>
      </div>
      <form onSubmit={onSubmit} noValidate>
        <div className="row">
          <div className={`f${bad.first ? " bad" : ""}`}>
            <input
              id="first"
              name="firstName"
              placeholder=" "
              autoComplete="given-name"
              onBlur={(e) => check("first", e.target.value)}
            />
            <label htmlFor="first">First name</label>
            <div className="err">Please enter your first name.</div>
          </div>
          <div className={`f${bad.last ? " bad" : ""}`}>
            <input
              id="last"
              name="lastName"
              placeholder=" "
              autoComplete="family-name"
              onBlur={(e) => check("last", e.target.value)}
            />
            <label htmlFor="last">Last name</label>
            <div className="err">Please enter your last name.</div>
          </div>
        </div>
        <div className={`f${bad.email ? " bad" : ""}`}>
          <input
            id="email"
            name="email"
            type="email"
            placeholder=" "
            autoComplete="email"
            onBlur={(e) => check("email", e.target.value)}
          />
          <label htmlFor="email">Email address</label>
          <div className="err">{emailErr}</div>
        </div>
        <div className={`f${bad.phone ? " bad" : ""}`}>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            maxLength={16}
            placeholder=" "
            autoComplete="tel"
            onInput={(e) => {
              const el = e.currentTarget;
              const v = el.value;
              el.value =
                (v.trim().startsWith("+") ? "+" : "") + v.replace(/\D/g, "");
            }}
            onBlur={(e) => check("phone", e.target.value)}
          />
          <label htmlFor="phone">Contact number (with country code)</label>
          <div className="err">
            Numbers only, 7 to 15 digits (you can start with +).
          </div>
        </div>
        <div className={`f${bad.password ? " bad" : ""}`}>
          <input
            id="password"
            name="password"
            type="password"
            placeholder=" "
            autoComplete="new-password"
            onBlur={(e) => check("password", e.target.value)}
          />
          <label htmlFor="password">Password (min 8 characters)</label>
          <div className="err">Password must be at least 8 characters.</div>
        </div>
        <input
          className="hp"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />
        <label className="consent" htmlFor="consent">
          <input type="checkbox" id="consent" name="consent" value="1" />
          <span>
            I agree to be contacted about this event and to the processing of my
            details.
          </span>
        </label>
        <button className="go" type="submit" disabled={loading}>
          {loading ? "Sending…" : "Register now"}
        </button>
        <div className="msg" role="status">
          {msg}
        </div>
      </form>
      {onNeedLogin && (
        <p className="auth-switch">
          Already registered?{" "}
          <button
            type="button"
            className="auth-link"
            onClick={() => onNeedLogin()}
          >
            Log in
          </button>
        </p>
      )}
    </div>
  );
}
