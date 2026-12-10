"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { MAX_VIDEO_BYTES, MAX_VIDEO_LABEL } from "@/lib/config";

type Video = {
  id: string;
  title: string;
  public_url: string;
  updated_at: string;
} | null;

type Props = {
  video: Video;
};

function getBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }
  return createClient(url, key);
}

export default function VideoManager({ video: initial }: Props) {
  const router = useRouter();
  const [video, setVideo] = useState(initial);
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function onUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const file = fd.get("file");
    const title = String(fd.get("title") || "Promo video");

    if (!(file instanceof File) || !file.size) {
      setStatus({ type: "error", text: "Please choose a video file." });
      return;
    }

    if (!file.type.startsWith("video/")) {
      setStatus({ type: "error", text: "Only video files are allowed." });
      return;
    }

    if (file.size > MAX_VIDEO_BYTES) {
      setStatus({
        type: "error",
        text: `Video must be under ${MAX_VIDEO_LABEL} (HD quality).`,
      });
      return;
    }

    setUploading(true);
    try {
      const signRes = await fetch("/api/admin/video/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type || "video/mp4",
          fileSize: file.size,
        }),
      });
      const signOut = await signRes.json();
      if (!signOut.ok) throw new Error(signOut.error || "Could not start upload.");

      const supabase = getBrowserSupabase();
      const { error: uploadError } = await supabase.storage
        .from("promo-videos")
        .uploadToSignedUrl(signOut.path, signOut.token, file, {
          contentType: file.type || "video/mp4",
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message || "Upload to storage failed.");
      }

      const confirmRes = await fetch("/api/admin/video/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storagePath: signOut.path,
          publicUrl: signOut.publicUrl,
          title,
        }),
      });
      const confirmOut = await confirmRes.json();
      if (!confirmOut.ok) throw new Error(confirmOut.error || "Could not save video.");

      setVideo(confirmOut.video);
      setStatus({
        type: "ok",
        text: video ? "Video updated successfully." : "Video uploaded successfully.",
      });
      form.reset();
      router.refresh();
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Upload failed.",
      });
    } finally {
      setUploading(false);
    }
  }

  async function onDelete() {
    if (!video) return;
    if (!confirm("Delete the promo video? Users will see “Video coming soon”.")) {
      return;
    }
    setDeleting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/video", { method: "DELETE" });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "Delete failed.");
      setVideo(null);
      setStatus({ type: "ok", text: "Video deleted. User side shows coming soon." });
      router.refresh();
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-panel">
      <h2>Promo video</h2>
      <p className="hint">
        Only one video is active. Upload an HD quality file (preferred MP4 /
        H.264, max {MAX_VIDEO_LABEL}). Upload replaces the current file. Delete
        shows “Video coming soon” on the public page.
      </p>

      {video ? (
        <>
          <p className="admin-status ok">
            Active: {video.title} · updated{" "}
            {new Date(video.updated_at).toLocaleString()}
          </p>
          <video className="preview-video" src={video.public_url} controls playsInline />
        </>
      ) : (
        <p className="admin-status">No video uploaded yet.</p>
      )}

      <form onSubmit={onUpload} style={{ marginTop: 20 }}>
        <div className="f">
          <input id="video-title" name="title" placeholder=" " defaultValue="Promo video" />
          <label htmlFor="video-title">Title</label>
        </div>
        <input
          className="file-input"
          type="file"
          name="file"
          accept="video/mp4,video/webm,video/quicktime,video/*"
          required
        />
        <p className="hint" style={{ marginTop: 8, marginBottom: 0 }}>
          Max {MAX_VIDEO_LABEL} · HD recommended (720p / 1080p)
        </p>
        <div className="admin-actions">
          <button className="cta" type="submit" disabled={uploading}>
            {uploading ? "Uploading…" : video ? "Update video" : "Add video"}
          </button>
          {video && (
            <button
              className="btn-danger"
              type="button"
              onClick={onDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting…" : "Delete video"}
            </button>
          )}
        </div>
      </form>

      {status && (
        <p className={`admin-status ${status.type === "ok" ? "ok" : "error"}`}>
          {status.text}
        </p>
      )}
    </div>
  );
}
