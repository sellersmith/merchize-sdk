import type { MerchizeConfig, MerchizeResponse } from "./types/index.js";

export class MerchizeError extends Error {
  constructor(
    message: string,
    public status: number,
    public responseBody: unknown
  ) {
    super(message);
    this.name = "MerchizeError";
  }
}

export class HttpClient {
  private baseUrl: string;
  private accessToken: string;
  private timeout: number;
  private onTokenExpired?: () => void;
  private enableLogging: boolean;

  constructor(config: MerchizeConfig) {
    const cleanBase = config.baseUrl.replace(/\/+$/, "");
    this.baseUrl = cleanBase;
    this.accessToken = config.accessToken ?? "";
    this.timeout = config.timeout ?? 30000;
    this.onTokenExpired = config.onTokenExpired;
    this.enableLogging = config.enableLogging ?? false;
  }

  /** Update the access token (e.g., after monthly rotation) */
  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  private log(message: string, data?: unknown): void {
    if (this.enableLogging) {
      console.log(`[MerchizeSDK] ${message}`, data ?? "");
    }
  }

  private buildUrl(path: string, params?: Record<string, unknown>): string {
    const url = new URL(`${this.baseUrl}${path}`);
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      }
    }
    return url.toString();
  }

  private async request<T>(
    method: string,
    path: string,
    options?: { params?: Record<string, unknown>; body?: unknown }
  ): Promise<T> {
    const url = this.buildUrl(path, options?.params);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    const headers: Record<string, string> = {
      Accept: "application/json",
    };
    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    }

    if (options?.body) {
      headers["Content-Type"] = "application/json";
    }

    this.log(`${method} ${url}`);

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: options?.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      let responseBody: unknown;
      const contentType = response.headers.get("content-type");
      if (contentType?.includes("application/json")) {
        responseBody = await response.json();
      } else {
        responseBody = await response.text();
      }

      this.log(`Response ${response.status}`);

      if (!response.ok) {
        if (response.status === 401) {
          this.onTokenExpired?.();
          throw new MerchizeError(
            "Access token expired or invalid. Merchize tokens renew monthly — please rotate your token in the Merchize dashboard (Integrations > API).",
            401,
            responseBody
          );
        }
        const message =
          (responseBody as any)?.message ?? `HTTP ${response.status} error`;
        throw new MerchizeError(message, response.status, responseBody);
      }

      return responseBody as T;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof MerchizeError) throw error;
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new MerchizeError(`Request timed out after ${this.timeout}ms`, 0, null);
      }
      throw error;
    }
  }

  async get<T>(path: string, params?: Record<string, unknown>): Promise<T> {
    return this.request<T>("GET", path, { params });
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("POST", path, { body });
  }

  async put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("PUT", path, { body });
  }

  async patch<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("PATCH", path, { body });
  }

  async delete<T>(path: string): Promise<T> {
    return this.request<T>("DELETE", path);
  }
}
