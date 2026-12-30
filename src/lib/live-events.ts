import type { LiveEvent, Provider, ProviderEvent } from "./api-types";

export function createEventFilter(): (event: LiveEvent) => boolean {
  const latestVersions = new Map<string, number>();
  return ({ entityId, version }) => {
    if (version <= (latestVersions.get(entityId) ?? 0)) return false;
    latestVersions.set(entityId, version);
    return true;
  };
}

export function applyProviderEvent(
  providers: Provider[],
  event: ProviderEvent,
): Provider[] {
  return providers.map((provider) =>
    provider.id === event.entityId
      ? { ...provider, ...event.changes, version: event.version }
      : provider,
  );
}
