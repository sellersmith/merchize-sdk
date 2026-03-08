import type { HttpClient } from "../http-client.js";
import type {
  Collection,
  CollectionSearchParams,
  MerchizeResponse,
  Paging,
  PaginationParams,
  Product,
  ProductCatalogPage,
  Variant,
} from "../types/index.js";

export class Products {
  constructor(private http: HttpClient) {}

  /** Get product catalog (max 50 per page) */
  async getCatalog(params?: PaginationParams): Promise<MerchizeResponse<ProductCatalogPage>> {
    return this.http.get<MerchizeResponse<ProductCatalogPage>>("/product/catalog", params as Record<string, unknown>);
  }

  /** Search collections by name */
  async searchCollections(params?: CollectionSearchParams): Promise<MerchizeResponse<Paging<Collection[]>>> {
    return this.http.post<MerchizeResponse<Paging<Collection[]>>>("/product/v2/collections/search", params ?? {});
  }

  /** Get all variants for a product */
  async getAllVariants(productId: string): Promise<MerchizeResponse<Variant[]>> {
    return this.http.get<MerchizeResponse<Variant[]>>(`/product/products/${encodeURIComponent(productId)}/all-variants`);
  }
}
