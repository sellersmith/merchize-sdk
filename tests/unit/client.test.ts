import { describe, it, expect } from "vitest";
import { Merchize } from "../../src/index.js";
import { Orders } from "../../src/resources/orders.js";
import { Products } from "../../src/resources/products.js";
import { Tickets } from "../../src/resources/tickets.js";

describe("Merchize client", () => {
  it("throws if accessToken is missing", () => {
    expect(
      () =>
        new Merchize({
          baseUrl: "https://example.com",
          accessToken: "",
        })
    ).toThrow("accessToken is required");
  });

  it("throws if baseUrl is missing", () => {
    expect(
      () =>
        new Merchize({
          baseUrl: "",
          accessToken: "token123",
        })
    ).toThrow("baseUrl is required");
  });

  it("creates orders resource as Orders instance", () => {
    const client = new Merchize({
      baseUrl: "https://example.com",
      accessToken: "token123",
    });
    expect(client.orders).toBeInstanceOf(Orders);
  });

  it("creates products resource as Products instance", () => {
    const client = new Merchize({
      baseUrl: "https://example.com",
      accessToken: "token123",
    });
    expect(client.products).toBeInstanceOf(Products);
  });

  it("creates tickets resource as Tickets instance", () => {
    const client = new Merchize({
      baseUrl: "https://example.com",
      accessToken: "token123",
    });
    expect(client.tickets).toBeInstanceOf(Tickets);
  });

  it("setAccessToken updates the token without throwing", () => {
    const client = new Merchize({
      baseUrl: "https://example.com",
      accessToken: "initial-token",
    });
    expect(() => client.setAccessToken("new-token")).not.toThrow();
  });
});
