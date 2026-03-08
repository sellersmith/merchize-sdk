import { describe, it, expect, beforeAll } from "vitest";
import { Merchize } from "../../src/index.js";
import "dotenv/config";

const canRun = !!(
  process.env.MERCHIZE_ACCESS_TOKEN && process.env.MERCHIZE_BASE_URL
);

describe.runIf(canRun)("Merchize Integration Tests", () => {
  let client: Merchize;

  beforeAll(() => {
    client = new Merchize({
      baseUrl: process.env.MERCHIZE_BASE_URL!,
      accessToken: process.env.MERCHIZE_ACCESS_TOKEN!,
      enableLogging: true,
    });
  });

  describe("Products", () => {
    it("should get product catalog", async () => {
      const response = await client.products.getCatalog({ page: 1, limit: 2 });
      expect(response.success).toBe(true);
      expect(response.data.products).toBeDefined();
      expect(response.data.products.length).toBeGreaterThan(0);
    });

    it("should search collections", async () => {
      const response = await client.products.searchCollections({
        limit: 2,
        page: 1,
      });
      expect(response.success).toBe(true);
    });

    it("should get all variants for a product", async () => {
      const catalog = await client.products.getCatalog({ page: 1, limit: 1 });
      const productId = catalog.data.products[0]._id;
      const response = await client.products.getAllVariants(productId);
      expect(response.success).toBe(true);
    });
  });

  describe("Orders", () => {
    it("should return error for non-existent order", async () => {
      try {
        await client.orders.getDetail({ code: "NONEXISTENT-CODE" });
      } catch (error: any) {
        expect(error.message).toContain("Order");
      }
    });

    it("should return error for non-existent tracking", async () => {
      try {
        await client.orders.getTracking({ code: "NONEXISTENT-CODE" });
      } catch (error: any) {
        expect(error.message).toContain("Order");
      }
    });
  });
});
