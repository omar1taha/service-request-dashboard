import { beforeEach, describe, expect, it } from "vitest";
import { POST } from "@/app/api/requests/[id]/cancel/route";
import type { LiveEvent, Role } from "@/lib/api-types";
import { subscribe } from "./changes";
import { getRequest } from "./requests";
import { apiRequest, resetStore } from "./testing";

const PENDING = "REQ-1001";
const COMPLETED = "REQ-1003";

beforeEach(resetStore);

function cancel(id: string, role: Role | null) {
  return POST(apiRequest(`/requests/${id}/cancel`, role, { method: "POST" }), {
    params: Promise.resolve({ id }),
  });
}

describe("POST /api/requests/:id/cancel", () => {
  it("lets an admin cancel a pending request and tells live clients", async () => {
    const events: LiveEvent[] = [];
    subscribe((event) => events.push(event));

    const response = await cancel(PENDING, "admin");

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      id: PENDING,
      status: "cancelled",
      version: 2,
    });
    expect(getRequest(PENDING).status).toBe("cancelled");
    expect(events).toMatchObject([
      { entityId: PENDING, version: 2, changes: { status: "cancelled" } },
    ]);
  });

  it.each([
    ["a viewer", "viewer", 403],
    ["someone who is not signed in", null, 401],
  ] as const)("refuses %s and changes nothing", async (_, role, status) => {
    expect((await cancel(PENDING, role)).status).toBe(status);
    expect(getRequest(PENDING)).toMatchObject({
      status: "pending",
      version: 1,
    });
  });

  it("returns 409 when the request is no longer pending", async () => {
    expect((await cancel(COMPLETED, "admin")).status).toBe(409);
    expect(getRequest(COMPLETED).status).toBe("completed");
  });

  it("accepts only the first of two cancels", async () => {
    expect((await cancel(PENDING, "admin")).status).toBe(200);
    expect((await cancel(PENDING, "admin")).status).toBe(409);
    expect(getRequest(PENDING).version).toBe(2);
  });

  it("returns 404 for an unknown request", async () => {
    expect((await cancel("REQ-9999", "admin")).status).toBe(404);
  });
});
