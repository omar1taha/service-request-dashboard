import { beforeEach, describe, expect, it } from "vitest";
import type { LiveEvent } from "@/lib/api-types";
import { createEventFilter } from "@/lib/live-events";
import { subscribe } from "./changes";
import { cancelRequest, listRequests, parseListQuery } from "./requests";
import { simulateTick } from "./simulator";
import { getStore } from "./store";
import { resetStore } from "./testing";

const NOW = Date.parse("2026-01-01T12:00:00Z");

beforeEach(resetStore);

function run(ticks: number): LiveEvent[] {
  const events: LiveEvent[] = [];
  const unsubscribe = subscribe((event) => events.push(event));
  for (let tick = 1; tick <= ticks; tick += 1) {
    simulateTick(tick, NOW + tick * 3_000);
  }
  unsubscribe();
  return events;
}

function countPending(): number {
  return listRequests(parseListQuery(new URLSearchParams())).counts.pending;
}

describe("simulator", () => {
  it("makes the same changes on every run", () => {
    const first = run(30);
    resetStore();
    expect(run(30)).toEqual(first);
  });

  it("keeps the API data in step with the newest events", () => {
    const { requests, providers } = getStore();
    const isNew = createEventFilter();
    const newest = new Map(
      run(60)
        .filter(isNew)
        .map((event) => [event.entityId, event]),
    );

    for (const [id, { version, changes }] of newest) {
      expect(requests.get(id) ?? providers.get(id)).toMatchObject({
        version,
        ...changes,
      });
    }
  });

  it("sends duplicate and older events for clients to ignore", () => {
    const events = run(30);
    const isNew = createEventFilter();
    const ignored = events.filter((event) => !isNew(event));

    expect(ignored.length).toBeGreaterThan(0);
    expect(new Set(events.map(({ eventId }) => eventId)).size).toBe(
      events.length - ignored.length,
    );
  });

  it("still changes requests after an hour", () => {
    run(1_200);
    const later = run(20);
    expect(later.some(({ type }) => type === "request.updated")).toBe(true);
    expect(countPending()).toBeGreaterThanOrEqual(6);
  });

  it("leaves requests alone while nobody is connected", () => {
    const before = [...getStore().requests.values()];
    for (let tick = 1; tick <= 100; tick += 1) simulateTick(tick, NOW);
    expect([...getStore().requests.values()]).toEqual(before);
  });

  it("adds new pending requests after an admin cancels them all", () => {
    for (const { id, status } of [...getStore().requests.values()]) {
      if (status === "pending") cancelRequest(id);
    }
    expect(countPending()).toBe(0);
    run(5);
    expect(countPending()).toBe(6);
  });
});
