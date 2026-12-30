import type { LiveEvent, Provider, ServiceRequest } from "@/lib/api-types";
import { getStore } from "./store";

const RECENT_EVENT_LIMIT = 10;

export function subscribe(listener: (event: LiveEvent) => void): () => void {
  const { listeners } = getStore();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function sendEvent(event: LiveEvent): void {
  for (const listener of getStore().listeners) listener(event);
}

function publish(event: LiveEvent): void {
  const { recentEvents } = getStore();
  recentEvents.push(event);
  if (recentEvents.length > RECENT_EVENT_LIMIT) recentEvents.shift();
  sendEvent(event);
}

function nextEventId(): string {
  const store = getStore();
  store.eventCount += 1;
  return `evt-${store.eventCount}`;
}

export function saveRequest(request: ServiceRequest): void {
  getStore().requests.set(request.id, request);
  const { status, provider, updatedAt } = request;
  publish({
    eventId: nextEventId(),
    type: "request.updated",
    entityId: request.id,
    version: request.version,
    changes: { status, provider, updatedAt },
  });
}

export function updateRequest(
  request: ServiceRequest,
  changes: Partial<Pick<ServiceRequest, "status" | "provider">>,
  now: number,
): ServiceRequest {
  const updated: ServiceRequest = {
    ...request,
    ...changes,
    updatedAt: new Date(now).toISOString(),
    version: request.version + 1,
  };
  saveRequest(updated);
  return updated;
}

export function updateProvider(
  provider: Provider,
  changes: Partial<Pick<Provider, "status" | "location" | "locationUpdatedAt">>,
): Provider {
  const updated: Provider = {
    ...provider,
    ...changes,
    version: provider.version + 1,
  };
  getStore().providers.set(updated.id, updated);
  const { status, location, locationUpdatedAt } = updated;
  publish({
    eventId: nextEventId(),
    type: "provider.updated",
    entityId: updated.id,
    version: updated.version,
    changes: { status, location, locationUpdatedAt },
  });
  return updated;
}
