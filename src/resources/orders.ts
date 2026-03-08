import type { HttpClient } from "../http-client.js";
import type {
  CreateOrderRequest,
  ImportOrderResponse,
  MerchizeResponse,
  OrderDetail,
  OrderInvoice,
  OrderLink,
  OrderLinkRequest,
  OrderListRequest,
  OrderLookupParams,
  OrderProgressDetail,
  OrderTicket,
  OrderTracking,
} from "../types/index.js";

/** Order prefix for all external order endpoints */
const BASE = "/order/external/orders";

export class Orders {
  constructor(private http: HttpClient) {}

  /** Import an order into Merchize for fulfillment */
  async import(order: CreateOrderRequest): Promise<MerchizeResponse<ImportOrderResponse>> {
    return this.http.post<MerchizeResponse<ImportOrderResponse>>(BASE, order);
  }

  /** Get order detail by code or external_number */
  async getDetail(params: OrderLookupParams): Promise<MerchizeResponse<OrderDetail>> {
    return this.http.get<MerchizeResponse<OrderDetail>>(`${BASE}/order-detail`, params as Record<string, unknown>);
  }

  /** Get order invoice statistics */
  async getInvoice(params: OrderLookupParams): Promise<MerchizeResponse<OrderInvoice>> {
    return this.http.get<MerchizeResponse<OrderInvoice>>(`${BASE}/order-invoice`, params as Record<string, unknown>);
  }

  /** Get order progress */
  async getProgress(params: OrderLookupParams): Promise<MerchizeResponse<OrderProgressDetail>> {
    return this.http.get<MerchizeResponse<OrderProgressDetail>>(`${BASE}/order-progress`, params as Record<string, unknown>);
  }

  /** Get order tracking info */
  async getTracking(params: OrderLookupParams): Promise<MerchizeResponse<OrderTracking>> {
    return this.http.get<MerchizeResponse<OrderTracking>>(`${BASE}/tracking`, params as Record<string, unknown>);
  }

  /** Resume or pause an order */
  async updateStatus(request: OrderLinkRequest): Promise<MerchizeResponse<boolean>> {
    return this.http.post<MerchizeResponse<boolean>>(`${BASE}/update-order-status`, request);
  }

  /** Push an order for fulfillment */
  async push(request: OrderLinkRequest): Promise<MerchizeResponse<boolean>> {
    return this.http.post<MerchizeResponse<boolean>>(`${BASE}/push`, request);
  }

  /** Cancel an order */
  async cancel(request: OrderLinkRequest): Promise<MerchizeResponse<boolean>> {
    return this.http.post<MerchizeResponse<boolean>>(`${BASE}/cancel`, request);
  }

  /** Get details for multiple orders */
  async listDetails(request: OrderListRequest): Promise<MerchizeResponse<OrderDetail[]>> {
    return this.http.post<MerchizeResponse<OrderDetail[]>>(`${BASE}/list-orders-detail`, request);
  }

  /** Get invoices for multiple orders */
  async listInvoices(request: OrderListRequest): Promise<MerchizeResponse<OrderInvoice[]>> {
    return this.http.post<MerchizeResponse<OrderInvoice[]>>(`${BASE}/list-orders-invoice`, request);
  }

  /** Get progress for multiple orders */
  async listProgress(request: OrderListRequest): Promise<MerchizeResponse<OrderProgressDetail[]>> {
    return this.http.post<MerchizeResponse<OrderProgressDetail[]>>(`${BASE}/list-orders-progress`, request);
  }

  /** Get tracking for multiple orders */
  async listTracking(request: OrderListRequest): Promise<MerchizeResponse<OrderTracking[]>> {
    return this.http.post<MerchizeResponse<OrderTracking[]>>(`${BASE}/list-orders-tracking`, request);
  }

  /** Get tickets for multiple orders */
  async listTickets(request: OrderListRequest): Promise<MerchizeResponse<OrderTicket[]>> {
    return this.http.post<MerchizeResponse<OrderTicket[]>>(`${BASE}/list-orders-ticket`, request);
  }
}
