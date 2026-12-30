"use client";

import { useMutation } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { field, fieldLabel, primaryButton } from "@/components/styles";
import { apiFetch, errorText } from "@/lib/api-client";
import type { User } from "@/lib/api-types";

export function LoginForm({ returnTo }: { returnTo: string }) {
  const signIn = useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      apiFetch<User>("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      }),
    onSuccess: () => window.location.assign(returnTo),
  });
  const isBusy = signIn.isPending || signIn.isSuccess;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;
    const form = new FormData(event.currentTarget);
    signIn.mutate({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
  }

  return (
    <form method="post" onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className={fieldLabel}>
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          className={field}
        />
      </label>
      <label className={fieldLabel}>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={field}
        />
      </label>
      {signIn.isError && (
        <p role="alert" className="text-sm text-red-700">
          {errorText(signIn.error)}
        </p>
      )}
      <button
        type="submit"
        disabled={isBusy}
        className={`${primaryButton} mt-2 py-3`}
      >
        {isBusy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
