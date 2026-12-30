"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { ConnectionStatus } from "@/components/live/connection-status";
import { Logo } from "@/components/logo";
import { apiFetch } from "@/lib/api-client";
import type { Role, User } from "@/lib/api-types";

const ROLE_LABELS: Record<Role, string> = {
  admin: "Operations Admin",
  viewer: "Read-only Viewer",
};

export function AppHeader({ initialUser }: { initialUser: User }) {
  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => apiFetch<User>("/auth/me"),
    initialData: initialUser,
  });

  const signOut = useMutation({
    mutationFn: () => apiFetch<void>("/auth/logout", { method: "POST" }),
    onSuccess: () => {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/login");
    },
  });

  const isSigningOut = signOut.isPending || signOut.isSuccess;

  return (
    <header className="bg-teal-950 text-white">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Logo />
        <div className="flex flex-wrap items-center gap-4">
          <ConnectionStatus />
          <div className="text-sm leading-tight">
            <p className="font-semibold">{user.name}</p>
            <p className="text-teal-100">{ROLE_LABELS[user.role]}</p>
          </div>
          <button
            type="button"
            onClick={() => signOut.mutate()}
            disabled={isSigningOut}
            className="inline-flex items-center gap-2 rounded-lg border border-teal-700 px-3 py-2 text-sm font-semibold hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 disabled:opacity-60"
          >
            <LogOut aria-hidden="true" className="size-4" />
            {isSigningOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
        {signOut.isError && (
          <p role="alert" className="w-full text-sm text-red-200">
            Could not sign out. Please try again.
          </p>
        )}
      </div>
    </header>
  );
}
