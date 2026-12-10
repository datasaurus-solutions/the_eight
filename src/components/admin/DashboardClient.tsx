"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import UsersTable from "./UsersTable";
import VideoManager from "./VideoManager";
import EventSettingsForm from "./EventSettingsForm";

type User = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  created_at: string;
};

type Video = {
  id: string;
  title: string;
  public_url: string;
  updated_at: string;
} | null;

type Tab = "users" | "video" | "event";

type Props = {
  users: User[];
  video: Video;
  eventDate: string;
  venue: string;
};

const TABS: { id: Tab; label: string; hint: string }[] = [
  { id: "users", label: "Registered users", hint: "All event registrations" },
  { id: "video", label: "Promo video", hint: "Add, update or delete" },
  { id: "event", label: "Event details", hint: "Date & venue" },
];

export default function DashboardClient({
  users,
  video,
  eventDate,
  venue,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("users");

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link className="logo" href="/">
          <Image src="/logo.svg" alt="" width={30} height={30} />
          THE<span style={{ color: "var(--acc)" }}>.</span>EI8HT
        </Link>
        <p className="admin-sidebar-label">Admin</p>
        <nav className="admin-nav" aria-label="Admin sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-item${tab === item.id ? " active" : ""}`}
              onClick={() => setTab(item.id)}
            >
              <span>{item.label}</span>
              <small>{item.hint}</small>
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-foot">
          <Link className="btn-ghost" href="/" style={{ textDecoration: "none" }}>
            View site
          </Link>
          <button className="btn-ghost" type="button" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-main-header">
          <h1>
            {tab === "users" && "Registered users"}
            {tab === "video" && "Promo video"}
            {tab === "event" && "Event details"}
          </h1>
          <p>
            {tab === "users" && `${users.length} registration${users.length === 1 ? "" : "s"}`}
            {tab === "video" &&
              (video ? "One active video on the public page" : "No video uploaded yet")}
            {tab === "event" && "Shown on the public homepage"}
          </p>
        </header>

        {tab === "users" && <UsersTable users={users} />}
        {tab === "video" && <VideoManager video={video} />}
        {tab === "event" && (
          <EventSettingsForm eventDate={eventDate} venue={venue} />
        )}
      </main>
    </div>
  );
}
