"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  created_at: string;
};

type Props = {
  users: User[];
};

export default function UsersTable({ users: initialUsers }: Props) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  async function deleteUser(user: User) {
    if (
      !confirm(
        `Delete ${user.first_name} ${user.last_name}? They will need to register again to unlock the video.`
      )
    ) {
      return;
    }

    setDeletingId(user.id);
    setStatus(null);

    try {
      const res = await fetch(`/api/admin/users?id=${encodeURIComponent(user.id)}`, {
        method: "DELETE",
      });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "Could not delete user.");

      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setStatus({
        type: "ok",
        text: `${user.first_name} deleted. They must register again on the site.`,
      });
      router.refresh();
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Could not delete user.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="admin-panel">
      <h2>All registrations</h2>
      <p className="hint">
        Saved in Supabase from the public register form. Passwords are stored
        hashed and never shown here. Deleting a user forces them to register
        again.
      </p>
      {users.length === 0 ? (
        <p className="admin-status">No registrations yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Registered</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    {u.first_name} {u.last_name}
                  </td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td>
                    {new Date(u.created_at).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </td>
                  <td>
                    <button
                      className="btn-danger"
                      type="button"
                      disabled={deletingId === u.id}
                      onClick={() => deleteUser(u)}
                      style={{ padding: "8px 12px", fontSize: 10 }}
                    >
                      {deletingId === u.id ? "Deleting…" : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {status && (
        <p className={`admin-status ${status.type === "ok" ? "ok" : "error"}`}>
          {status.text}
        </p>
      )}
    </div>
  );
}
