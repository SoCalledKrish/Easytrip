"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { callApi } from "@/lib/client-api";
import { useSession } from "./session";

export function AuthForm({ kind, next }: { kind: "login" | "signup"; next: string }) {
  const { refresh } = useSession();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const signup = kind === "signup";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await callApi(`/auth/${kind}`, "POST", Object.fromEntries(form));
      await refresh();
      router.push(next);
    } catch (problem) {
      setError((problem as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="wrap max-w-md! pt-12">
      <h1>{signup ? "Sign up" : "Log in"}</h1>
      <p className="mt-2 text-muted">Save places and review the ones you have visited.</p>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        {signup && (
          <label className="field">
            Name
            <input name="name" autoComplete="name" required maxLength={80} />
          </label>
        )}
        <label className="field">
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className="field">
          {signup ? "Password (at least 8 characters)" : "Password"}
          <input
            name="password"
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            required
            minLength={signup ? 8 : undefined}
            maxLength={signup ? 72 : undefined}
          />
        </label>
        {error && (
          <p role="alert" className="font-semibold text-laterite">
            {error}
          </p>
        )}
        <button className="btn" disabled={busy}>
          {signup ? "Sign up" : "Log in"}
        </button>
      </form>
      <p className="mt-5">
        {signup ? "Already have an account? " : "New to EasyTrip? "}
        <Link
          href={`/${signup ? "login" : "signup"}?next=${encodeURIComponent(next)}`}
          className="link"
        >
          {signup ? "Log in" : "Sign up"}
        </Link>
      </p>
    </div>
  );
}
