import { HttpClient, MerchizeError } from "./http-client.js";
import { Orders } from "./resources/orders.js";
import { Products } from "./resources/products.js";
import { Tickets } from "./resources/tickets.js";
import type { MerchizeConfig } from "./types/index.js";

export class Merchize {
  public readonly orders: Orders;
  public readonly products: Products;
  public readonly tickets: Tickets;

  private http: HttpClient;

  constructor(config: MerchizeConfig) {
    if (!config.accessToken) {
      throw new Error("accessToken is required. Get it from your Merchize dashboard: Integrations > API.");
    }
    if (!config.baseUrl) {
      throw new Error("baseUrl is required. Format: https://bo-group-X.merchize.com/{store_id}/bo-api");
    }

    this.http = new HttpClient(config);
    this.orders = new Orders(this.http);
    this.products = new Products(this.http);
    this.tickets = new Tickets(this.http);
  }

  /** Update the access token (e.g., after monthly rotation) */
  setAccessToken(token: string): void {
    this.http.setAccessToken(token);
  }
}

export { MerchizeError } from "./http-client.js";
export { Orders } from "./resources/orders.js";
export { Products } from "./resources/products.js";
export { Tickets } from "./resources/tickets.js";
export type * from "./types/index.js";
