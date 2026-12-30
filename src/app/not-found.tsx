import type { Metadata } from "next";
import Link from "next/link";
import { textLink } from "@/components/styles";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 px-4 py-12">
      <h1 className="text-2xl font-bold tracking-tight">Page not found</h1>
      <p>Check the address, or go to the dashboard.</p>
      <Link href="/" className={`${textLink} self-start`}>
        Go to the dashboard
      </Link>
    </main>
  );
}
