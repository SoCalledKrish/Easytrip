"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { callApi } from "@/lib/client-api";
import { useSession } from "./session";

export function SaveButton({ id, name }: { id: string; name: string }) {
  const { user, favorites, setFavorite } = useSession();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const saved = favorites.includes(id);

  async function toggle() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setBusy(true);
    setFailed(false);
    try {
      await callApi(`/me/favorites/${id}`, saved ? "DELETE" : "PUT");
      setFavorite(id, !saved);
    } catch {
      setFailed(true);
    }
    setBusy(false);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy || user === undefined}
      aria-pressed={saved}
      aria-label={`${saved ? "Saved" : failed ? "Try saving again" : "Save"}: ${name}`}
      className={`btn ${saved ? "" : "btn-quiet"}`}
    >
      {saved ? "Saved" : failed ? "Try again" : "Save"}
    </button>
  );
}
