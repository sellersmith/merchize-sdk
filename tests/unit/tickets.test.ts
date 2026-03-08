import { describe, it, expect, vi, beforeEach } from "vitest";
import { Tickets } from "../../src/resources/tickets.js";
import type { HttpClient } from "../../src/http-client.js";
import type {
  CreateTicketRequest,
  UpdateTicketRequest,
  UpdateReopenTicketRequest,
} from "../../src/types/index.js";

function createMockHttp() {
  return {
    get: vi.fn().mockResolvedValue({ success: true, data: {} }),
    post: vi.fn().mockResolvedValue({ success: true, data: {} }),
    put: vi.fn().mockResolvedValue({ success: true, data: {} }),
    delete: vi.fn().mockResolvedValue({ success: true, data: {} }),
    patch: vi.fn().mockResolvedValue({ success: true, data: {} }),
  } as unknown as HttpClient;
}

const BASE = "/order/external/orders/ticket";

const CREATE_REQUEST: CreateTicketRequest = {
  order_codes: ["RX-1234-5678"],
  category: "wrong-item",
  subcategory: "wrong-size",
  description: "Received wrong size.",
};

const UPDATE_REQUEST: UpdateTicketRequest = {
  message: "Still waiting for resolution.",
};

const REOPEN_REQUEST: UpdateReopenTicketRequest = {
  message: "Issue persists after resolution.",
  is_escalate: false,
};

describe("Tickets resource", () => {
  let http: ReturnType<typeof createMockHttp>;
  let tickets: Tickets;

  beforeEach(() => {
    http = createMockHttp();
    tickets = new Tickets(http);
  });

  it("create(request) calls POST /order/external/orders/ticket with body", async () => {
    await tickets.create(CREATE_REQUEST);
    expect(http.post).toHaveBeenCalledWith(BASE, CREATE_REQUEST);
  });

  it("update(123, request) calls PATCH /order/external/orders/ticket/123", async () => {
    await tickets.update(123, UPDATE_REQUEST);
    expect(http.patch).toHaveBeenCalledWith(`${BASE}/123`, UPDATE_REQUEST);
  });

  it("reopen(123, request) calls PATCH /order/external/orders/ticket/123", async () => {
    await tickets.reopen(123, REOPEN_REQUEST);
    expect(http.patch).toHaveBeenCalledWith(`${BASE}/123`, REOPEN_REQUEST);
  });

  it("resolve(123) calls PATCH /order/external/orders/ticket/123 with {resolved:'resolved'}", async () => {
    await tickets.resolve(123);
    expect(http.patch).toHaveBeenCalledWith(`${BASE}/123`, {
      resolved: "resolved",
    });
  });
});
