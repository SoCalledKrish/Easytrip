import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { readParams, type SearchParams } from "@/lib/api";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const { next } = await readParams(searchParams, ["next"]);
  return <AuthForm key="login" kind="login" next={safeNext(next)} />;
}
