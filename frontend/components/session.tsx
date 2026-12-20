"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { callApi } from "@/lib/client-api";
import type { User } from "@/lib/types";

type Session = { user: User | null; favorite_ids: string[] };

type SessionContext = {
  /** Undefined until the first check finishes. */
  user: User | null | undefined;
  favorites: string[];
  refresh: () => Promise<void>;
  setFavorite: (id: string, saved: boolean) => void;
};

const Context = createContext<SessionContext | null>(null);

const LOGGED_OUT: Session = { user: null, favorite_ids: [] };

const loadSession = () => callApi<Session>("/auth/session").catch(() => LOGGED_OUT);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session>();

  useEffect(() => {
    loadSession().then(setSession);
  }, []);

  const value: SessionContext = {
    user: session?.user,
    favorites: session?.favorite_ids ?? [],
    refresh: async () => setSession(await loadSession()),
    setFavorite: (id, saved) =>
      setSession((current) => {
        if (!current) return current;
        const others = current.favorite_ids.filter((other) => other !== id);
        return { ...current, favorite_ids: saved ? [...others, id] : others };
      }),
  };

  return <Context value={value}>{children}</Context>;
}

export function useSession() {
  const context = useContext(Context);
  if (!context) throw new Error("useSession needs SessionProvider");
  return context;
}
