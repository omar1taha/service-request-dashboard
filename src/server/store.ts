import type { LiveEvent, Provider, ServiceRequest } from "@/lib/api-types";
import { createSeed } from "./seed";

export interface Session {
  userId: string;
  expiresAt: number;
}

export interface Store {
  requests: Map<string, ServiceRequest>;
  providers: Map<string, Provider>;
  sessions: Map<string, Session>;
  listeners: Set<(event: LiveEvent) => void>;
  recentEvents: LiveEvent[];
  eventCount: number;
  simulatorTimer: NodeJS.Timeout | null;
}

function createStore(): Store {
  const { requests, providers } = createSeed(Date.now());
  return {
    requests: new Map(requests.map((request) => [request.id, request])),
    providers: new Map(providers.map((provider) => [provider.id, provider])),
    sessions: new Map(),
    listeners: new Set(),
    recentEvents: [],
    eventCount: 0,
    simulatorTimer: null,
  };
}

const globalStore = globalThis as typeof globalThis & { __mockStore?: Store };

export function getStore(): Store {
  return (globalStore.__mockStore ??= createStore());
}
