"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { callApi } from "@/lib/client-api";
import { useSession } from "./session";

export function ReviewForm({ placeId }: { placeId: string }) {
  const { user } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  if (user === undefined) return null;
  if (user === null) {
    return (
      <p className="self-start">
        <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="link">
          Log in to write a review
        </Link>
      </p>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      await callApi(`/destinations/${placeId}/review`, "PUT", {
        rating: Number(form.get("rating")),
        comment: form.get("comment"),
      });
      setMessage("Review saved.");
      router.refresh();
    } catch (error) {
      setMessage((error as Error).message);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 self-start">
      <h3 className="text-xl">Your review</h3>
      <label className="field">
        Rating
        <select name="rating" defaultValue="5">
          <option value="5">5, excellent</option>
          <option value="4">4, good</option>
          <option value="3">3, okay</option>
          <option value="2">2, poor</option>
          <option value="1">1, bad</option>
        </select>
      </label>
      <label className="field">
        Comment (optional)
        <textarea name="comment" rows={4} maxLength={2000} />
      </label>
      <button className="btn justify-self-start" disabled={busy}>
        Save review
      </button>
      <p role="status">{message}</p>
      <p className="text-[0.9375rem] text-muted">
        Saving again replaces your earlier review of this place.
      </p>
    </form>
  );
}
