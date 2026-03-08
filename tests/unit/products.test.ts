import { describe, it, expect, vi, beforeEach } from "vitest";
import { Products } from "../../src/resources/products.js";
import type { HttpClient } from "../../src/http-client.js";

function createMockHttp() {
  return {
    get: vi.fn().mockResolvedValue({ success: true, data: {} }),
    post: vi.fn().mockResolvedValue({ success: true, data: {} }),
    put: vi.fn().mockResolvedValue({ success: true, data: {} }),
    delete: vi.fn().mockResolvedValue({ success: true, data: {} }),
    patch: vi.fn().mockResolvedValue({ success: true, data: {} }),
  } as unknown as HttpClient;
}

describe("Products resource", () => {
  let http: ReturnType<typeof createMockHttp>;
  let products: Products;

  beforeEach(() => {
    http = createMockHttp();
    products = new Products(http);
  });

  describe("getCatalog", () => {
    it("getCatalog() calls GET /product/catalog with no params", async () => {
      await products.getCatalog();
      expect(http.get).toHaveBeenCalledWith("/product/catalog", undefined);
    });

    it("getCatalog({page:1,limit:10}) calls GET with query params", async () => {
      await products.getCatalog({ page: 1, limit: 10 });
      expect(http.get).toHaveBeenCalledWith("/product/catalog", {
        page: 1,
        limit: 10,
      });
    });
  });

  describe("searchCollections", () => {
    it("searchCollections() calls POST /product/v2/collections/search with empty body", async () => {
      await products.searchCollections();
      expect(http.post).toHaveBeenCalledWith(
        "/product/v2/collections/search",
        {}
      );
    });

    it("searchCollections({name:'test'}) calls POST with body", async () => {
      await products.searchCollections({ name: "test" });
      expect(http.post).toHaveBeenCalledWith(
        "/product/v2/collections/search",
        { name: "test" }
      );
    });
  });

  describe("getAllVariants", () => {
    it("getAllVariants(id) calls GET /product/products/{id}/all-variants", async () => {
      await products.getAllVariants("prod-42");
      expect(http.get).toHaveBeenCalledWith(
        "/product/products/prod-42/all-variants"
      );
    });

    it("getAllVariants URL-encodes the product id", async () => {
      await products.getAllVariants("prod/42");
      expect(http.get).toHaveBeenCalledWith(
        "/product/products/prod%2F42/all-variants"
      );
    });
  });
});
