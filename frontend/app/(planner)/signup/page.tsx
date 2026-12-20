import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { readParams, type SearchParams } from "@/lib/api";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = { title: "Sign up" };

export default async function SignupPage({ searchParams }: { searchParams: SearchParams }) {
  const { next } = await readParams(searchParams, ["next"]);
  return <AuthForm key="signup" kind="signup" next={safeNext(next)} />;
}
