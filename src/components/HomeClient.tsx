"use client";

import { useEffect, useMemo, useState } from "react";
import Background from "./Background";
import SiteNav from "./SiteNav";
import Countdown from "./Countdown";
import RegisterForm from "./RegisterForm";
import LoginForm from "./LoginForm";
import RegisteredCard from "./RegisteredCard";
import VideoSection from "./VideoSection";

type Props = {
  eventDate: string;
  venue: string;
  registered: boolean;
  firstName: string | null;
  email: string | null;
  videoUrl: string | null;
  clearStaleCookie?: boolean;
};

type AuthView = "register" | "login";

function formatEventDate(iso: string) {
  const ev = new Date(iso);
  if (Number.isNaN(ev.getTime())) return "To be announced";
  return (
    ev.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }) +
    " · " +
    ev.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
  );
}

export default function HomeClient({
  eventDate,
  venue,
  registered: initialRegistered,
  firstName: initialFirstName,
  email: initialEmail,
  videoUrl,
  clearStaleCookie = false,
}: Props) {
  const [loggedIn, setLoggedIn] = useState(initialRegistered);
  const [firstName, setFirstName] = useState(initialFirstName);
  const [email, setEmail] = useState(initialEmail);
  const [authView, setAuthView] = useState<AuthView>("register");
  const [loginNotice, setLoginNotice] = useState("");
  const year = useMemo(() => new Date().getFullYear(), []);
  const dateLabel = useMemo(() => formatEventDate(eventDate), [eventDate]);

  useEffect(() => {
    setLoggedIn(initialRegistered);
    setFirstName(initialFirstName);
    setEmail(initialEmail);
  }, [initialRegistered, initialFirstName, initialEmail]);

  useEffect(() => {
    // Wipe cookie only when admin deleted this registration (cookie still present)
    if (clearStaleCookie) {
      fetch("/api/register/clear", { method: "POST" }).catch(() => {});
    }
  }, [clearStaleCookie]);

  function showLogin(notice = "", mail?: string | null) {
    setAuthView("login");
    setLoginNotice(notice);
    if (mail) setEmail(mail);
  }

  return (
    <>
      <Background />
      <SiteNav showRegisterCta={!loggedIn} />

      <header className="hero" id="top">
        <div>
          <div className="eyebrow">Registrations now open</div>
          <h1 className="hero-title">
            <span className="l">
              <span>Build</span>
            </span>
            <span className="l">
              <span>
                the <em>future</em>
              </span>
            </span>
            <span className="l">
              <span>together.</span>
            </span>
          </h1>
          <p className="lead">
            THE EI8HT is a financial district created to build better
            infrastructure through modern engineering, technology and intelligent
            human capital. Reserve your place at our event.
          </p>
          <div className="meta">
            <div className="chip">
              <svg viewBox="0 0 24 24">
                <rect x="3" y="5" width="18" height="16" rx="3" />
                <path d="M8 3v4M16 3v4M3 10h18" />
              </svg>
              <div>
                <small>Date</small>
                <span>{dateLabel}</span>
              </div>
            </div>
            <div className="chip">
              <svg viewBox="0 0 24 24">
                <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
              <div>
                <small>Venue</small>
                <span>{venue}</span>
              </div>
            </div>
          </div>
          <Countdown eventDate={eventDate} />
        </div>

        {loggedIn && firstName && email ? (
          <RegisteredCard firstName={firstName} email={email} />
        ) : authView === "login" ? (
          <LoginForm
            initialEmail={email || ""}
            notice={loginNotice}
            onLoggedIn={({ firstName: name, email: mail }) => {
              setLoggedIn(true);
              setFirstName(name);
              setEmail(mail);
              setLoginNotice("");
              // Unlock + reveal video without requiring a full page refresh
              requestAnimationFrame(() => {
                document
                  .getElementById("video")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              });
            }}
            onNeedRegister={() => {
              setAuthView("register");
              setLoginNotice("");
            }}
          />
        ) : (
          <RegisterForm
            onRegistered={({ firstName: name, email: mail }) => {
              setFirstName(name);
              setEmail(mail);
              showLogin(
                `Thank you, ${name}. You’re registered with ${mail}. Log in with your password to unlock the video.`,
                mail
              );
            }}
            onNeedLogin={(mail) =>
              showLogin(
                "Welcome back. Log in with your email and password.",
                mail
              )
            }
          />
        )}
      </header>

      <VideoSection registered={loggedIn} videoUrl={videoUrl} />

      <footer className="site-footer">
        <span>© {year} THE EI8HT</span>
        <span>Men at work to build a prosperous community</span>
      </footer>
    </>
  );
}
