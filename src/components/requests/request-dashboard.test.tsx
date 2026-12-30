// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useSyncExternalStore } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { listRequests, parseListQuery } from "@/server/requests";
import { resetStore } from "@/server/testing";
import { RequestDashboard } from "./request-dashboard";

vi.mock("@/components/providers/provider-overview", () => ({
  ProviderOverview: () => null,
}));

const listeners = new Set<() => void>();
vi.mock("next/navigation", () => ({
  useSearchParams: () =>
    new URLSearchParams(
      useSyncExternalStore(
        (listener) => {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
        () => window.location.search,
      ),
    ),
}));

let isApiDown = false;

beforeEach(() => {
  resetStore();
  isApiDown = false;
  for (const method of ["pushState", "replaceState"] as const) {
    const original = window.history[method].bind(window.history);
    vi.spyOn(window.history, method).mockImplementation((...args) => {
      original(...args);
      listeners.forEach((listener) => listener());
    });
  }
  vi.stubGlobal("fetch", async (url: string) => {
    if (isApiDown) return new Response(null, { status: 503 });
    const { searchParams } = new URL(url, "http://localhost");
    return Response.json(listRequests(parseListQuery(searchParams)));
  });
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

function renderDashboard() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <RequestDashboard />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

it("goes back to page 1 when a filter changes", async () => {
  const user = renderDashboard();
  await screen.findByText("Page 1 of 4");

  await user.click(screen.getByRole("button", { name: "Next" }));
  await screen.findByText("Page 2 of 4");

  await user.selectOptions(screen.getByLabelText("Status"), "pending");
  await screen.findByText("Page 1 of 2");
  expect(screen.getByText("Showing 1–10 of 16")).toBeTruthy();
});

it("searches after typing, and can clear a search with no matches", async () => {
  const user = renderDashboard();
  await user.type(screen.getByLabelText("Search"), "nobody");
  await screen.findByText("No requests match your filters.");

  await user.click(screen.getByRole("button", { name: "Clear filters" }));
  await screen.findByText("Page 1 of 4");
});

it("shows an error when the API fails, and recovers on retry", async () => {
  isApiDown = true;
  const user = renderDashboard();
  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toContain("Could not load requests.");

  isApiDown = false;
  await user.click(screen.getByRole("button", { name: "Try again" }));

  await screen.findByRole("link", { name: "REQ-1040" });
  await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
});
