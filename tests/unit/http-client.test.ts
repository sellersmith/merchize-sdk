import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { HttpClient, MerchizeError } from "../../src/http-client.js";

const BASE_CONFIG = {
  baseUrl: "https://test.merchize.store",
  accessToken: "test-token-abc",
};

function makeFetchMock(
  overrides: Partial<{
    ok: boolean;
    status: number;
    contentType: string;
    body: unknown;
  }> = {}
) {
  const {
    ok = true,
    status = 200,
    contentType = "application/json",
    body = { success: true, data: {} },
  } = overrides;

  return vi.fn().mockResolvedValue({
    ok,
    status,
    headers: {
      get: (name: string) => (name === "content-type" ? contentType : null),
    },
    json: async () => body,
    text: async () => String(body),
  });
}

describe("HttpClient", () => {
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockFetch = makeFetchMock();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  describe("URL construction", () => {
    it("strips trailing slash from baseUrl", async () => {
      const client = new HttpClient({
        ...BASE_CONFIG,
        baseUrl: "https://test.merchize.store/",
      });
      await client.get("/orders");
      const calledUrl: string = mockFetch.mock.calls[0][0];
      const pathPart = calledUrl.replace(/^https?:\/\//, "");
      expect(pathPart).not.toContain("//");
    });

    it("builds URL correctly without trailing slash", async () => {
      const client = new HttpClient(BASE_CONFIG);
      await client.get("/orders");
      const calledUrl: string = mockFetch.mock.calls[0][0];
      expect(calledUrl).toContain("test.merchize.store/orders");
    });
  });

  describe("Authorization header", () => {
    it("injects Bearer token from config", async () => {
      const client = new HttpClient(BASE_CONFIG);
      await client.get("/orders");
      const headers = mockFetch.mock.calls[0][1].headers;
      expect(headers.Authorization).toBe("Bearer test-token-abc");
    });

    it("uses updated token after setAccessToken", async () => {
      const client = new HttpClient(BASE_CONFIG);
      client.setAccessToken("updated-token-xyz");
      await client.get("/orders");
      const headers = mockFetch.mock.calls[0][1].headers;
      expect(headers.Authorization).toBe("Bearer updated-token-xyz");
    });
  });

  describe("query params", () => {
    it("appends query params to the URL", async () => {
      const client = new HttpClient(BASE_CONFIG);
      await client.get("/orders", { page: 2, limit: 10 });
      const calledUrl: string = mockFetch.mock.calls[0][0];
      expect(calledUrl).toContain("page=2");
      expect(calledUrl).toContain("limit=10");
    });

    it("filters out undefined values from query params", async () => {
      const client = new HttpClient(BASE_CONFIG);
      await client.get("/orders", { page: 1, status: undefined });
      const calledUrl: string = mockFetch.mock.calls[0][0];
      expect(calledUrl).toContain("page=1");
      expect(calledUrl).not.toContain("status");
    });

    it("filters out null values from query params", async () => {
      const client = new HttpClient(BASE_CONFIG);
      await client.get("/orders", {
        page: 1,
        status: null as unknown as string,
      });
      const calledUrl: string = mockFetch.mock.calls[0][0];
      expect(calledUrl).not.toContain("status");
    });
  });

  describe("JSON responses", () => {
    it("returns parsed JSON body on success", async () => {
      const expected = { success: true, data: { id: "ORD-1" } };
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => expected,
        text: async () => "",
      });

      const client = new HttpClient(BASE_CONFIG);
      const result = await client.get("/orders/ORD-1");
      expect(result).toEqual(expected);
    });

    it("returns text body when content-type is not JSON", async () => {
      const textBody = "plain text response";
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        headers: { get: () => "text/plain" },
        json: async () => {
          throw new Error("not json");
        },
        text: async () => textBody,
      });

      const client = new HttpClient(BASE_CONFIG);
      const result = await client.get("/some-path");
      expect(result).toBe(textBody);
    });
  });

  describe("error handling", () => {
    it("throws MerchizeError on non-200 responses", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        headers: { get: () => "application/json" },
        json: async () => ({ message: "Order not found" }),
        text: async () => "",
      });

      const client = new HttpClient(BASE_CONFIG);
      await expect(client.get("/orders/MISSING")).rejects.toThrow(MerchizeError);
    });

    it("uses message from response body in error", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 422,
        headers: { get: () => "application/json" },
        json: async () => ({ message: "Validation failed" }),
        text: async () => "",
      });

      const client = new HttpClient(BASE_CONFIG);
      await expect(client.get("/orders")).rejects.toThrow("Validation failed");
    });

    it("includes status code in MerchizeError", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
        headers: { get: () => "application/json" },
        json: async () => ({ message: "Server error" }),
        text: async () => "",
      });

      const client = new HttpClient(BASE_CONFIG);
      try {
        await client.get("/orders");
        expect.fail("should have thrown");
      } catch (err) {
        expect(err).toBeInstanceOf(MerchizeError);
        expect((err as MerchizeError).status).toBe(500);
      }
    });

    it("throws MerchizeError with token expiry message on 401", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 401,
        headers: { get: () => "application/json" },
        json: async () => ({ message: "Unauthorized" }),
        text: async () => "",
      });

      const client = new HttpClient(BASE_CONFIG);
      await expect(client.get("/orders")).rejects.toThrow(
        /Access token expired or invalid/
      );
    });

    it("calls onTokenExpired callback on 401", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 401,
        headers: { get: () => "application/json" },
        json: async () => ({ message: "Unauthorized" }),
        text: async () => "",
      });

      const onTokenExpired = vi.fn();
      const client = new HttpClient({ ...BASE_CONFIG, onTokenExpired });

      await expect(client.get("/orders")).rejects.toThrow(MerchizeError);
      expect(onTokenExpired).toHaveBeenCalledOnce();
    });

    it("throws MerchizeError on request timeout (AbortError)", async () => {
      const abortError = new DOMException(
        "The operation was aborted.",
        "AbortError"
      );
      mockFetch.mockRejectedValue(abortError);

      const client = new HttpClient({ ...BASE_CONFIG, timeout: 1 });
      try {
        await client.get("/orders");
        expect.fail("should have thrown");
      } catch (err) {
        expect(err).toBeInstanceOf(MerchizeError);
        expect((err as MerchizeError).message).toMatch(/timed out/);
        expect((err as MerchizeError).status).toBe(0);
      }
    });
  });

  describe("HTTP methods", () => {
    it("get uses GET method", async () => {
      const client = new HttpClient(BASE_CONFIG);
      await client.get("/orders");
      expect(mockFetch.mock.calls[0][1].method).toBe("GET");
    });

    it("post uses POST method with serialized body", async () => {
      const client = new HttpClient(BASE_CONFIG);
      const body = { orderId: "ext-1" };
      await client.post("/orders", body);
      const options = mockFetch.mock.calls[0][1];
      expect(options.method).toBe("POST");
      expect(options.body).toBe(JSON.stringify(body));
      expect(options.headers["Content-Type"]).toBe("application/json");
    });

    it("put uses PUT method with serialized body", async () => {
      const client = new HttpClient(BASE_CONFIG);
      const body = { message: "update" };
      await client.put("/tickets/1", body);
      const options = mockFetch.mock.calls[0][1];
      expect(options.method).toBe("PUT");
      expect(options.body).toBe(JSON.stringify(body));
    });

    it("delete uses DELETE method", async () => {
      const client = new HttpClient(BASE_CONFIG);
      await client.delete("/orders/1");
      expect(mockFetch.mock.calls[0][1].method).toBe("DELETE");
    });

    it("patch uses PATCH method with serialized body", async () => {
      const client = new HttpClient(BASE_CONFIG);
      const body = { resolved: "resolved" };
      await client.patch("/tickets/1", body);
      const options = mockFetch.mock.calls[0][1];
      expect(options.method).toBe("PATCH");
      expect(options.body).toBe(JSON.stringify(body));
    });
  });
});
