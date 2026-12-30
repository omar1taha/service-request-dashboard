import type { Coordinates, Provider } from "@/lib/api-types";
import {
  saveRequest,
  sendEvent,
  updateProvider,
  updateRequest,
} from "./changes";
import { createPendingRequest } from "./seed";
import { getStore } from "./store";

const TICK_MS = 3_000;
const MIN_PENDING = 6;

function nextLocation({ location, version }: Provider): Coordinates {
  const angle = version * 0.4;
  return {
    lat: Number((location.lat + Math.sin(angle) * 0.0012).toFixed(5)),
    lng: Number((location.lng + Math.cos(angle) * 0.0019).toFixed(5)),
  };
}

function acceptNextRequest(provider: Provider, now: number): void {
  const { requests } = getStore();
  const pending = [...requests.values()].filter(
    ({ status }) => status === "pending",
  );
  while (pending.length <= MIN_PENDING) {
    const added = createPendingRequest(requests.size, now);
    saveRequest(added);
    pending.push(added);
  }
  const { id, name } = provider;
  updateRequest(
    pending[0],
    { status: "accepted", provider: { id, name } },
    now,
  );
  updateProvider(provider, { status: "busy" });
}

function completeNextRequest(now: number): void {
  const { requests, providers } = getStore();
  const accepted = [...requests.values()].filter(
    ({ status }) => status === "accepted",
  );
  if (accepted.length === 0) return;
  const [request, ...others] = accepted;
  updateRequest(request, { status: "completed" }, now);

  const provider = providers.get(request.provider?.id ?? "");
  const hasOtherWork = others.some(
    (other) => other.provider?.id === provider?.id,
  );
  if (provider?.status === "busy" && !hasOtherWork) {
    updateProvider(provider, { status: "available" });
  }
}

export function simulateTick(tick: number, now = Date.now()): void {
  const { providers, recentEvents, listeners } = getStore();

  const online = [...providers.values()].filter(
    ({ status }) => status !== "offline",
  );
  const next = online[tick % online.length];
  const provider = updateProvider(next, {
    location: nextLocation(next),
    locationUpdatedAt: new Date(now).toISOString(),
  });

  if (listeners.size === 0) return;

  if (tick % 10 === 5) acceptNextRequest(provider, now);
  if (tick % 10 === 0) completeNextRequest(now);

  if (tick % 4 === 0) sendEvent(recentEvents[recentEvents.length - 1]);
  if (tick % 7 === 0) sendEvent(recentEvents[0]);
}

export function startSimulator(): void {
  const store = getStore();
  if (store.simulatorTimer) return;
  let tick = 0;
  while (tick < store.providers.size) {
    tick += 1;
    simulateTick(tick);
  }
  store.simulatorTimer = setInterval(() => {
    tick += 1;
    simulateTick(tick);
  }, TICK_MS);
}
