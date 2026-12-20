import "server-only";
import { notFound } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type Params = Record<string, string | number | undefined>;

async function request(path: string, params: Params = {}) {
  const url = new URL(API_URL + path);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }
  return fetch(url, { cache: "no-store" });
}

/** Read from the API. A 404 shows the not-found page; anything else shows the error page. */
export async function getData<T>(path: string, params?: Params): Promise<T> {
  const response = await request(path, params);
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error(`API returned ${response.status} for ${path}`);
  return response.json();
}

/** Like getData, but hands a 4xx message back so the page can show it next to the form. */
export async function tryData<T>(
  path: string,
  params?: Params,
): Promise<{ data: T; error?: undefined } | { data?: undefined; error: string }> {
  const response = await request(path, params);
  if (response.ok) return { data: await response.json() };
  if (response.status >= 500) throw new Error(`API returned ${response.status} for ${path}`);
  const body = await response.json().catch(() => null);
  return {
    error: typeof body?.detail === "string" ? body.detail : "Check the values and try again.",
  };
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Keep only single string values for the keys a page knows about. */
export async function readParams<K extends string>(searchParams: SearchParams, keys: K[]) {
  const all = await searchParams;
  return Object.fromEntries(
    keys.map((key) => [key, typeof all[key] === "string" ? all[key] : ""]),
  ) as Record<K, string>;
}
