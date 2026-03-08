// ============================================================
// Client Configuration
// ============================================================

export interface MerchizeConfig {
  /** Base URL from Merchize dashboard (e.g., "https://bo-group-1-2.merchize.com/{store_id}/bo-api") */
  baseUrl: string;
  /** Access Token from Merchize dashboard (renewed monthly) */
  accessToken: string;
  /** Request timeout in ms (default: 30000) */
  timeout?: number;
  /** Called when token expires (401 response) */
  onTokenExpired?: () => void;
  /** Enable debug logging */
  enableLogging?: boolean;
}

// ============================================================
// Response Wrappers
// ============================================================

export interface MerchizeResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface Paging<T> {
  data: T;
  total: number;
  limit: number;
  page: number;
  pages: number;
}

/** Product catalog uses 'products' key instead of 'data' */
export interface ProductCatalogPage {
  products: Product[];
  total: number;
  limit: number;
  page: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

// ============================================================
// Order Request Types
// ============================================================

export interface ShippingInfo {
  full_name: string;
  address_1: string;
  address_2?: string;
  city: string;
  state: string;
  postcode: string;
  /** ISO 3166-1 alpha-2 country code */
  country: string;
  email: string;
  phone: string;
}

export interface OrderItemAttribute {
  name: string;
  option: string;
}

export interface OrderItem {
  name: string;
  product_id: number;
  sku: string;
  merchize_sku: string;
  quantity: number;
  price: number;
  currency: string;
  image: string;
  design_front?: string;
  design_back?: string;
  design_sleeve?: string;
  design_hood?: string;
  attributes: OrderItemAttribute[];
}

export interface CreateOrderRequest {
  /** Your system's order ID */
  order_id: string;
  /** Grouping identifier - adds "api_{identifier}" tag */
  identifier?: string;
  shipping_info: ShippingInfo;
  tax?: string;
  tags?: string[];
  items: OrderItem[];
}

// ============================================================
// Order Response Types
// ============================================================

export interface ImportOrderResponse {
  status: string;
  isDeleted: boolean;
  hidden: boolean;
  isEnqueued: boolean;
  id: string;
  type: string;
  data: CreateOrderRequest;
}

export interface Invoice {
  currency: string;
  amount: number;
  shipping: number;
  subtotal: number;
  total: number;
}

export interface FulfillmentCostDetail {
  shipping_cost: number;
  fulfillment_cost: number;
  branding_cost: number;
  label_handling_fee: number;
  total: number;
  discount_amount: number;
  branding_cost_detail: Record<string, unknown>;
  usps_peak_surcharge: number;
  additional_fee: number;
  external_invoice_id: string;
}

export interface OrderDetailItem {
  _id: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
  currency: string;
  sku: string;
  variant: string;
  attributes: OrderItemAttribute[];
}

export interface OrderDetail {
  _id: string;
  code: string;
  external_number: string;
  identifier: string;
  created: string;
  invoice: Invoice;
  fulfillment_cost: FulfillmentCostDetail;
  shipment_statuses: unknown[];
  fulfill_manually: boolean;
  order_status: string;
  items: OrderDetailItem[];
}

export interface OrderTrackingItem {
  production_time_max: number;
  currency: string;
  quantity: number;
  ffm_discount_amount: number;
  sku: string;
  fulfillment_cost: number;
  product_type: string;
  ffm_mapped_catalog_sku: string;
  variant_title: string;
}

export interface OrderTracking {
  _id: string;
  status: string;
  service: string;
  name: string;
  shipping_cost: number;
  created: string;
  items: OrderTrackingItem[];
  has_tracking: boolean;
}

export interface FulfillmentCostInvoice {
  discount_amount: number;
  shipping_cost: number;
  fulfillment_cost: number;
  branding_cost: number;
  amount: number;
  currency: string;
  status: string;
  paid_at?: string;
  created: string;
}

export interface OrderInvoice {
  code: string;
  external_number: string;
  identifier: string;
  transaction_fee: number;
  fulfillment_cost: FulfillmentCostInvoice;
  fulfillment_refund: unknown[];
  fulfillment_charge: unknown[];
}

export interface OrderProgress {
  event: string;
  status: string;
  expected?: string;
  actual?: string;
}

export interface PackageProgressEvent {
  event: string;
  status: string;
  actual?: string;
  expected_days?: number;
}

export interface PackageProgress {
  name: string;
  progress: PackageProgressEvent[];
}

export interface OrderProgressDetail {
  code: string;
  external_number: string;
  identifier: string;
  order_progress: OrderProgress[];
  package_progresses: PackageProgress[];
}

// ============================================================
// Order Lookup Types
// ============================================================

export interface OrderLookupParams {
  /** Order code from Merchize */
  code?: string;
  /** Order number in your system */
  external_number?: string;
  /** Identifier to distinguish orders with same external_number */
  identifier?: string;
}

export type OrderAction = "resume" | "hold";

export interface OrderLink {
  code: string;
  external_number: string;
  identifier: string;
  action?: OrderAction;
}

export interface OrderLinkRequest {
  order: OrderLink;
}

export interface OrderListRequest {
  order: OrderLink[];
}

// ============================================================
// Order Ticket Types
// ============================================================

export interface Conversation {
  id: number;
  user_id: number;
  from_email: string;
  body: string;
  body_text: string;
  ticket_id: number;
  to_emails: string[];
  created_at: string;
  updated_at: string;
  email_reply: string;
}

export interface FreshdeskCustomFields {
  cf_store_id?: string;
  cf_product_type?: string;
  cf_category?: string;
  cf_subcategory?: string;
  cf_prefered_solution?: string;
}

export interface Freshdesk {
  priority: number;
  requester_id: number;
  responder_id: number;
  source: number;
  status: number;
  subject: string;
  due_by: string;
  is_escalated: boolean;
  description: string;
  description_text: string;
  custom_fields: FreshdeskCustomFields;
  created_at: string;
  updated_at: string;
  tags: string[];
}

export interface OrderTicketItem {
  _id: string;
  category: string[];
  product_type: string[];
  email_seller_reply_ticket: string[];
  conversations_seller: Conversation[];
  is_deleted: boolean;
  resolution_type: string;
  tags: string[];
  ticket_status: number;
  freshdesk: Freshdesk;
  is_read_ticket: boolean;
  prefer_solution?: string;
  satisfied?: string;
  created: string;
  updated: string;
}

export interface OrderTicket {
  order_number: string;
  list_ticket: OrderTicketItem[];
}

// ============================================================
// Product Types
// ============================================================

export interface FulfillmentLocation {
  name: string;
  code: string;
}

export interface AttributeValue {
  text: string;
  code: string;
}

export interface ProductAttribute {
  name: string;
  type: string;
  values: AttributeValue[];
  status: string;
  hide_on_storefront: boolean;
  customized: boolean;
  is_preselected: boolean;
}

export interface VariantAttribute {
  name: string;
  type: string;
  value_text: string;
  value_code: string;
}

export interface ShippingPrice {
  to_zone: string;
  first_item: number;
  additional_item: number;
}

export interface Tier {
  name: string;
  price: number;
}

export interface ProductVariant {
  _id: string;
  sku: string;
  attributes: VariantAttribute[];
  shipping_prices: ShippingPrice[];
  tiers: Tier[];
}

export interface Product {
  _id: string;
  title: string;
  printing_methods: string[];
  fulfillment_location: FulfillmentLocation;
  sku: string;
  attributes: ProductAttribute[];
  variants: ProductVariant[];
  mockup_and_templates_link: string;
}

export interface OptionAttribute {
  _id: string;
  name: string;
  value_type: string;
}

export interface VariantOption {
  is_preselected: boolean;
  position: number;
  hide_storefront: boolean;
  slug: string;
  value: string;
  name: string;
  attribute: OptionAttribute;
}

export interface Variant {
  _id: string;
  sides: string[];
  image_uris: string[];
  retail_price: number;
  is_default: boolean;
  sku: string;
  title: string;
  weight: number;
  options: VariantOption[];
  product: string;
  image: string;
}

export interface Collection {
  _id: string;
  is_active: boolean;
  is_featured: boolean;
  type: string;
  name: string;
  slug: string;
  facebook_pixel_id: string;
  created: string;
}

export interface CollectionSearchParams {
  limit?: number;
  name?: string;
  page?: number;
}

// ============================================================
// Ticket Types
// ============================================================

export interface TicketImage {
  original_name: string;
  image_url: string;
}

export interface CreateTicketRequest {
  /** Merchize order codes (e.g., ["RX-XXXX-XXXX"]) */
  order_codes: string[];
  category: string;
  subcategory: string;
  product_type?: string[];
  preferred?: string;
  description?: string;
  images?: TicketImage[];
}

export interface UpdateTicketRequest {
  message: string;
  images?: TicketImage[];
}

export interface UpdateReopenTicketRequest {
  message: string;
  is_escalate: boolean;
  cf_satisfied?: string;
}

export interface Attachment {
  id: number;
  content_type: string;
  size: number;
  name: string;
  attachment_url: string;
}

export interface FreshdeskTicket {
  subject: string;
  priority: number;
  created_at: string;
  description: string;
  attachments: Attachment[];
}

export interface Ticket {
  _id: string;
  order: string[];
  category: string[];
  product_type: string[];
  email_seller_reply_ticket: string[];
  conversations_seller: string[];
  is_deleted: boolean;
  resolution_type: string;
  tags: string[];
  ticket_status: number;
  freshdesk: FreshdeskTicket;
  is_read_ticket: boolean;
  created: string;
  updated: string;
}

export interface UpdateTicket {
  // Response from update/reopen/resolve operations
  [key: string]: unknown;
}
