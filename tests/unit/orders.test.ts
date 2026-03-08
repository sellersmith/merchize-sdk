import { describe, it, expect, vi, beforeEach } from "vitest";
import { Orders } from "../../src/resources/orders.js";
import type { HttpClient } from "../../src/http-client.js";
import type {
  CreateOrderRequest,
  OrderLinkRequest,
  OrderListRequest,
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

const SAMPLE_ORDER: CreateOrderRequest = {
  order_id: "ext-order-001",
  shipping_info: {
    full_name: "John Doe",
    address_1: "123 Main St",
    city: "New York",
    state: "NY",
    postcode: "10001",
    country: "US",
    email: "john@example.com",
    phone: "555-0100",
  },
  items: [
    {
      name: "T-Shirt",
      product_id: 42,
      sku: "TSHIRT-S-BLK",
      merchize_sku: "MZ-TSHIRT-S-BLK",
      quantity: 1,
      price: 19.99,
      currency: "USD",
      image: "https://cdn.example.com/tshirt.jpg",
      attributes: [],
    },
  ],
};

const SINGLE_LINK: OrderLinkRequest = {
  order: { code: "RX-1234-5678", external_number: "ext-001", identifier: "" },
};

const LIST_REQUEST: OrderListRequest = {
  order: [
    { code: "RX-1234-5678", external_number: "ext-001", identifier: "" },
    { code: "RX-9999-0000", external_number: "ext-002", identifier: "" },
  ],
};

const BASE = "/order/external/orders";

describe("Orders resource", () => {
  let http: ReturnType<typeof createMockHttp>;
  let orders: Orders;

  beforeEach(() => {
    http = createMockHttp();
    orders = new Orders(http);
  });

  it("import(order) calls POST /order/external/orders with body", async () => {
    await orders.import(SAMPLE_ORDER);
    expect(http.post).toHaveBeenCalledWith(BASE, SAMPLE_ORDER);
  });

  it("getDetail({code}) calls GET /order/external/orders/order-detail with code param", async () => {
    await orders.getDetail({ code: "RX-0001-0001" });
    expect(http.get).toHaveBeenCalledWith(`${BASE}/order-detail`, {
      code: "RX-0001-0001",
    });
  });

  it("getDetail({external_number}) calls GET with external_number param", async () => {
    await orders.getDetail({ external_number: "my-ext-99" });
    expect(http.get).toHaveBeenCalledWith(`${BASE}/order-detail`, {
      external_number: "my-ext-99",
    });
  });

  it("getInvoice(params) calls GET /order/external/orders/order-invoice", async () => {
    await orders.getInvoice({ code: "RX-0001-0001" });
    expect(http.get).toHaveBeenCalledWith(`${BASE}/order-invoice`, {
      code: "RX-0001-0001",
    });
  });

  it("getProgress(params) calls GET /order/external/orders/order-progress", async () => {
    await orders.getProgress({ code: "RX-0001-0001" });
    expect(http.get).toHaveBeenCalledWith(`${BASE}/order-progress`, {
      code: "RX-0001-0001",
    });
  });

  it("getTracking(params) calls GET /order/external/orders/tracking", async () => {
    await orders.getTracking({ code: "RX-0001-0001" });
    expect(http.get).toHaveBeenCalledWith(`${BASE}/tracking`, {
      code: "RX-0001-0001",
    });
  });

  it("updateStatus(req) calls POST /order/external/orders/update-order-status", async () => {
    await orders.updateStatus(SINGLE_LINK);
    expect(http.post).toHaveBeenCalledWith(
      `${BASE}/update-order-status`,
      SINGLE_LINK
    );
  });

  it("push(req) calls POST /order/external/orders/push", async () => {
    await orders.push(SINGLE_LINK);
    expect(http.post).toHaveBeenCalledWith(`${BASE}/push`, SINGLE_LINK);
  });

  it("cancel(req) calls POST /order/external/orders/cancel", async () => {
    await orders.cancel(SINGLE_LINK);
    expect(http.post).toHaveBeenCalledWith(`${BASE}/cancel`, SINGLE_LINK);
  });

  it("listDetails(req) calls POST /order/external/orders/list-orders-detail", async () => {
    await orders.listDetails(LIST_REQUEST);
    expect(http.post).toHaveBeenCalledWith(
      `${BASE}/list-orders-detail`,
      LIST_REQUEST
    );
  });

  it("listInvoices(req) calls POST /order/external/orders/list-orders-invoice", async () => {
    await orders.listInvoices(LIST_REQUEST);
    expect(http.post).toHaveBeenCalledWith(
      `${BASE}/list-orders-invoice`,
      LIST_REQUEST
    );
  });

  it("listProgress(req) calls POST /order/external/orders/list-orders-progress", async () => {
    await orders.listProgress(LIST_REQUEST);
    expect(http.post).toHaveBeenCalledWith(
      `${BASE}/list-orders-progress`,
      LIST_REQUEST
    );
  });

  it("listTracking(req) calls POST /order/external/orders/list-orders-tracking", async () => {
    await orders.listTracking(LIST_REQUEST);
    expect(http.post).toHaveBeenCalledWith(
      `${BASE}/list-orders-tracking`,
      LIST_REQUEST
    );
  });

  it("listTickets(req) calls POST /order/external/orders/list-orders-ticket", async () => {
    await orders.listTickets(LIST_REQUEST);
    expect(http.post).toHaveBeenCalledWith(
      `${BASE}/list-orders-ticket`,
      LIST_REQUEST
    );
  });
});
