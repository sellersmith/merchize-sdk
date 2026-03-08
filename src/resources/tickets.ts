import type { HttpClient } from "../http-client.js";
import type {
  CreateTicketRequest,
  MerchizeResponse,
  Ticket,
  UpdateReopenTicketRequest,
  UpdateTicket,
  UpdateTicketRequest,
} from "../types/index.js";

const BASE = "/order/external/orders/ticket";

export class Tickets {
  constructor(private http: HttpClient) {}

  /** Create a support ticket */
  async create(request: CreateTicketRequest): Promise<MerchizeResponse<Ticket>> {
    return this.http.post<MerchizeResponse<Ticket>>(BASE, request);
  }

  /** Update/comment on a ticket */
  async update(ticketId: number, request: UpdateTicketRequest): Promise<MerchizeResponse<UpdateTicket>> {
    return this.http.patch<MerchizeResponse<UpdateTicket>>(`${BASE}/${ticketId}`, request);
  }

  /** Reopen a resolved ticket */
  async reopen(ticketId: number, request: UpdateReopenTicketRequest): Promise<MerchizeResponse<UpdateTicket>> {
    return this.http.patch<MerchizeResponse<UpdateTicket>>(`${BASE}/${ticketId}`, request);
  }

  /** Mark a ticket as resolved */
  async resolve(ticketId: number): Promise<MerchizeResponse<UpdateTicket>> {
    return this.http.patch<MerchizeResponse<UpdateTicket>>(`${BASE}/${ticketId}`, { resolved: "resolved" });
  }
}
