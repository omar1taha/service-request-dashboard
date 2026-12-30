// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Provider, ProviderEvent } from "@/lib/api-types";
import { ProviderOverview } from "@/components/providers/provider-overview";
import { ConnectionStatus } from "./connection-status";
import { LiveUpdates } from "./live-updates";

vi.mock("next/dynamic", () => ({ default: () => () => null }));

class FakeEventSource {
  static latest: FakeEventSource;
  onopen = () => {};
  onerror = () => {};
  onmessage: (message: { data: string }) => void = () => {};
  close = vi.fn();
  constructor() {
    FakeEventSource.latest = this;
  }
}

const provider: Provider = {
  id: "PRV-1",
  name: "Northside Transport",
  status: "available",
  location: { lat: 51.5, lng: -0.1 },
  locationUpdatedAt: new Date().toISOString(),
  version: 5,
};

function send(version: number, status: Provider["status"]) {
  const event: ProviderEvent = {
    eventId: `evt-${version}`,
    type: "provider.updated",
    entityId: provider.id,
    version,
    changes: { ...provider, status },
  };
  act(() => FakeEventSource.latest.onmessage({ data: JSON.stringify(event) }));
}

let apiProvider: Provider;

beforeEach(async () => {
  apiProvider = provider;
  vi.stubGlobal("EventSource", FakeEventSource);
  vi.stubGlobal("fetch", async () => Response.json([apiProvider]));
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LiveUpdates>
        <ConnectionStatus />
        <ProviderOverview />
      </LiveUpdates>
    </QueryClientProvider>,
  );
  act(() => FakeEventSource.latest.onopen());
  await screen.findByText("Available");
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("shows newer events and ignores duplicate and older ones", async () => {
  send(4, "offline");
  send(7, "busy");
  await screen.findByText("Busy");

  send(7, "offline");
  send(6, "available");
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)));

  expect(screen.queryByText("Offline")).toBeNull();
  expect(screen.queryByText("Available")).toBeNull();
  expect(screen.getByText("Busy")).toBeTruthy();
});

it("reconnects after a failure and reloads what it missed", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const first = FakeEventSource.latest;
  act(() => first.onerror());

  expect(first.close).toHaveBeenCalled();
  expect(screen.getByText("Reconnecting…")).toBeTruthy();
  expect(screen.getByText(/Live updates are paused/)).toBeTruthy();

  apiProvider = { ...provider, status: "offline", version: 9 };
  await act(() => vi.advanceTimersByTimeAsync(3_000));
  expect(FakeEventSource.latest).not.toBe(first);
  act(() => FakeEventSource.latest.onopen());

  expect(screen.getByText("Live")).toBeTruthy();
  await waitFor(() => expect(screen.getByText("Offline")).toBeTruthy());
});
