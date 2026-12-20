"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { callApi } from "@/lib/client-api";
import { useSession } from "./session";

export function AccountNav() {
  const { user, refresh } = useSession();
  const router = useRouter();

  if (user === undefined) return <div className="h-11" />;

  if (user === null) {
    return (
      <div className="flex items-center gap-4">
        <Link href="/login" className="font-semibold underline-offset-4 hover:underline">
          Log in
        </Link>
        <Link href="/signup" className="btn">
          Sign up
        </Link>
      </div>
    );
  }

  async function logOut() {
    await callApi("/auth/logout", "POST").catch(() => undefined);
    await refresh();
    router.push("/");
  }

  return (
    <div className="flex items-center gap-4">
      <Link href="/my-trips" className="font-semibold underline-offset-4 hover:underline">
        My trips
      </Link>
      <button type="button" onClick={logOut} className="btn btn-quiet">
        Log out
      </button>
    </div>
  );
}
