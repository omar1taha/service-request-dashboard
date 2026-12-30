import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { safeReturnPath } from "@/lib/login-url";
import { getPageUser } from "@/server/page-auth";
import { Logo } from "@/components/logo";
import { warningNotice } from "@/components/styles";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, reason } = await searchParams;
  const returnTo = safeReturnPath(typeof next === "string" ? next : null);
  if (await getPageUser()) redirect(returnTo);

  return (
    <main className="flex flex-1 flex-col">
      <div className="bg-teal-950 px-6 py-4 text-white">
        <Logo />
      </div>
      <div className="flex flex-1 items-center justify-center bg-white px-4 py-12">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
            <p className="mt-2 text-slate-600">
              Follow requests and providers as they move.
            </p>
          </div>
          {reason === "expired" && (
            <p role="status" className={warningNotice}>
              Your session has expired. Sign in again to continue.
            </p>
          )}
          <LoginForm returnTo={returnTo} />
        </div>
      </div>
    </main>
  );
}
