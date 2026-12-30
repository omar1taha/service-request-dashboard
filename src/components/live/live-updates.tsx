"use client";

import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { LiveEvent } from "@/lib/api-types";
import { applyProviderEvent, createEventFilter } from "@/lib/live-events";
import { providersQuery } from "@/lib/providers-query";

export type LiveStatus =
  "connecting" | "live" | "reconnecting" | "disconnected";

const RECONNECT_DELAY_MS = 3_000;
const FAILURES_BEFORE_DISCONNECTED = 3;

const LiveStatusContext = createContext<LiveStatus>("connecting");

export function useLiveStatus(): LiveStatus {
  return useContext(LiveStatusContext);
}

function applyEvent(queryClient: QueryClient, event: LiveEvent) {
  if (event.type === "provider.updated") {
    queryClient.setQueryData(
      providersQuery.queryKey,
      (providers) => providers && applyProviderEvent(providers, event),
    );
  } else {
    void queryClient.invalidateQueries({ queryKey: ["requests", "list"] });
    void queryClient.invalidateQueries({
      queryKey: ["requests", "detail", event.entityId],
    });
  }
}

export function LiveUpdates({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<LiveStatus>("connecting");

  useEffect(() => {
    const isNewEvent = createEventFilter();
    let source: EventSource;
    let timer: ReturnType<typeof setTimeout>;
    let failures = 0;

    function connect() {
      source = new EventSource("/api/events");
      source.onopen = () => {
        failures = 0;
        setStatus("live");
        void queryClient.invalidateQueries({ queryKey: ["requests"] });
        void queryClient.invalidateQueries({
          queryKey: providersQuery.queryKey,
        });
      };
      source.onmessage = (message: MessageEvent<string>) => {
        const event = JSON.parse(message.data) as LiveEvent;
        if (isNewEvent(event)) applyEvent(queryClient, event);
      };
      source.onerror = reconnect;
    }

    function reconnect() {
      source.close();
      failures += 1;
      setStatus(
        failures < FAILURES_BEFORE_DISCONNECTED
          ? "reconnecting"
          : "disconnected",
      );
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      timer = setTimeout(connect, RECONNECT_DELAY_MS);
    }

    connect();
    return () => {
      clearTimeout(timer);
      source.close();
    };
  }, [queryClient]);

  return <LiveStatusContext value={status}>{children}</LiveStatusContext>;
}
