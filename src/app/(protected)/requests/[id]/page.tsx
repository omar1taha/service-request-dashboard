import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { RequestDetails } from "@/components/requests/request-details";
import { textLink } from "@/components/styles";
import { requirePageUser } from "@/server/page-auth";

export const metadata: Metadata = { title: "Request details" };

export default async function RequestPage({
  params,
}: PageProps<"/requests/[id]">) {
  const { id } = await params;
  const user = await requirePageUser(`/requests/${id}`);

  return (
    <>
      <AppHeader initialUser={user} />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <Link
          href="/"
          className={`${textLink} flex items-center gap-1.5 self-start text-sm`}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          All requests
        </Link>
        <RequestDetails id={id} canCancel={user.role === "admin"} />
      </main>
    </>
  );
}
