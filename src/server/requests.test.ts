import { beforeEach, describe, expect, it } from "vitest";
import { GET } from "@/app/api/requests/route";
import type { RequestListResponse } from "@/lib/api-types";
import { apiRequest, resetStore } from "./testing";

beforeEach(resetStore);

async function list(query: string): Promise<RequestListResponse> {
  const response = await GET(apiRequest(`/requests?${query}`, "viewer"));
  expect(response.status).toBe(200);
  return response.json();
}

describe("GET /api/requests", () => {
  it("returns one page at a time, without repeating or skipping requests", async () => {
    const pages = await Promise.all(
      [1, 2, 3, 4].map((page) => list(`page=${page}`)),
    );
    const ids = pages.flatMap(({ items }) => items.map(({ id }) => id));

    expect(pages[0]).toMatchObject({
      pageSize: 10,
      totalItems: 40,
      totalPages: 4,
    });
    expect(new Set(ids).size).toBe(40);
  });

  it("filters by status but counts every request", async () => {
    const result = await list("status=pending");

    expect(result.totalItems).toBe(16);
    expect(result.items.every(({ status }) => status === "pending")).toBe(true);
    expect(result.counts).toEqual({
      pending: 16,
      accepted: 8,
      completed: 8,
      cancelled: 8,
    });
  });

  it("searches without case sensitivity and combines search with status", async () => {
    const all = await list("search=METRO+assist");
    const completed = await list("search=METRO+assist&status=completed");

    expect(all.totalItems).toBeGreaterThan(completed.totalItems);
    expect(completed.totalItems).toBeGreaterThan(0);
    for (const { provider, status } of completed.items) {
      expect(provider?.name).toBe("Metro Assist");
      expect(status).toBe("completed");
    }
  });

  it("sorts across all pages, not only the current one", async () => {
    const { items } = await list("sort=id&order=desc&page=2");

    expect(items[0].id).toBe("REQ-1030");
    expect(items[9].id).toBe("REQ-1021");
  });

  it.each(["page=0", "page=abc", "pageSize=51", "status=lost", "sort=price"])(
    "rejects ?%s with 400",
    async (query) => {
      const response = await GET(apiRequest(`/requests?${query}`, "viewer"));
      expect(response.status).toBe(400);
    },
  );

  it("requires a session", async () => {
    expect((await GET(apiRequest("/requests", null))).status).toBe(401);
  });
});
