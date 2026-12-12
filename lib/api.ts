/**
 * The company database, read from the browser with the public key. Only what
 * the database already exposes to the public can be read here: active stores,
 * the device list, repair types and the shop's price board. Bookings go in
 * through submit_appointment, tagged to T A Infrastructure ('ta').
 */

import { DEFAULT_HOURS, type Hours } from "./site";

const API = process.env.NEXT_PUBLIC_API_URL ?? "https://wfau-api.axzro.com";
const KEY = process.env.NEXT_PUBLIC_API_KEY ?? "";
export const COMPANY_CODE = "ta";

const headers = () => ({ apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" });

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API}/rest/v1/${path}`, { headers: headers() });
  if (!res.ok) throw new Error(`Could not load (${res.status}).`);
  return (await res.json()) as T;
}

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${API}/rest/v1/rpc/${fn}`, { method: "POST", headers: headers(), body: JSON.stringify(args) });
  if (!res.ok) {
    let msg = `Request failed (${res.status}).`;
    try {
      const body = (await res.json()) as { message?: string };
      if (body.message) msg = body.message;
    } catch { /* not JSON */ }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

/* ---------- Stores ---------- */

export interface Store {
  id: string;
  name: string;
  address_line1: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  phone: string | null;
  hours: Hours;
}

export async function loadStores(): Promise<Store[]> {
  const rows = await get<(Omit<Store, "hours"> & { hours_json: Partial<Hours> | null })[]>(
    `stores?select=id,name,address_line1,city,state,zip,phone,hours_json&is_active=eq.true&company_code=eq.${COMPANY_CODE}&order=name`,
  );
  return rows.map(({ hours_json, ...s }) => ({ ...s, hours: { ...DEFAULT_HOURS, ...(hours_json ?? {}) } }));
}

/* ---------- Devices & repairs ---------- */

export interface Device {
  id: string;
  slug: string;
  brand: string;
  series: string | null;
  model: string;
  release_year: number | null;
}

let devicesCache: Promise<Device[]> | null = null;
export function loadDevices(): Promise<Device[]> {
  devicesCache ??= get<Device[]>(
    // Mobile & Print repairs phones: tablets and laptops are left out.
    "devices?select=id,slug,brand,series,model,release_year&status=eq.active&brand=neq.Universal" +
      "&or=(series.is.null,and(series.not.ilike.MacBook*,series.not.ilike.iPad*))&order=brand,release_year.desc.nullslast,model",
  ).catch((e) => {
    devicesCache = null;
    throw e;
  });
  return devicesCache;
}

export interface RepairType {
  key: string;
  name: string;
  description: string | null;
}

export function loadRepairTypes(): Promise<RepairType[]> {
  return get<RepairType[]>("repair_services?select=key,name,description&order=sort_order");
}

/* ---------- Price board ---------- */

export interface MenuItem {
  department: "printing" | "office" | "cafe" | "accessories";
  category: string;
  category_sort: number;
  name: string;
  price: number;
  is_service: boolean;
}

export async function loadMenu(): Promise<MenuItem[]> {
  const rows = await rpc<MenuItem[]>("public_service_menu", { p_company_code: COMPANY_CODE });
  return rows.map((r) => ({ ...r, price: Number(r.price) }));
}

/* ---------- Booking ---------- */

export interface BookingInput {
  fullName: string;
  phone: string;
  email: string | null;
  zipcode: string;
  issue: string;
  preferredAt: string | null;
  storeId: string | null;
}

export function submitBooking(b: BookingInput): Promise<string> {
  return rpc<string>("submit_appointment", {
    p_full_name: b.fullName,
    p_email: b.email,
    p_phone: b.phone,
    p_zipcode: b.zipcode,
    p_issue_description: b.issue,
    p_requested_items: [],
    p_preferred_datetime: b.preferredAt,
    p_store_id: b.storeId,
    p_company_code: COMPANY_CODE,
  });
}

/** The store's free booking slots (admin "Booking hours"), or null when the store doesn't use them. */
export interface SlotDay { date: string; slots: { at: string; label: string }[] }
export function loadBookingSlots(storeId: string): Promise<SlotDay[] | null> {
  return rpc<SlotDay[] | null>("booking_slots", { p_store_id: storeId });
}

/* ---------- Approve a new price, rate a visit (links from emails) ---------- */

export interface QuoteView {
  brand: string; company: string; store: string; phone: string | null; reference: string; device: string | null;
  note: string; price_before: number; price_after: number;
  status: "pending" | "approved" | "declined" | "cancelled" | "expired";
  expires_at: string; responded_at: string | null; first_name: string;
}
export const viewQuote = (token: string) => rpc<QuoteView | null>("quote_view", { p_token: token });
export const answerQuote = (token: string, approve: boolean, note: string | null) =>
  rpc<QuoteView>("quote_respond", { p_token: token, p_approve: approve, p_note: note });

export interface RateView {
  brand: string; company: string; store: string | null; device: string | null; order: string | null;
  score: number | null; comment: string | null; google_url: string | null; open: boolean;
}
export const viewRating = (token: string) => rpc<RateView | null>("rate_view", { p_token: token });
export const submitRating = (token: string, score: number, comment: string | null) =>
  rpc<RateView>("rate_submit", { p_token: token, p_score: score, p_comment: comment });

/* ---------- Live chat ---------- */

export interface ChatMsg {
  id: string;
  sender: "visitor" | "staff" | "system";
  body: string;
  at: string;
  staff: string | null;
}

export interface ChatSession {
  thread_id: string;
  token: string;
  store_name: string;
}

export function startChat(storeId: string, name: string, contact: string, message: string): Promise<ChatSession> {
  return rpc<ChatSession>("chat_start", {
    p_company_code: COMPANY_CODE, p_store_id: storeId, p_name: name, p_contact: contact, p_message: message,
  });
}

export function sendChat(s: ChatSession, body: string): Promise<void> {
  return rpc<void>("chat_send", { p_thread: s.thread_id, p_token: s.token, p_body: body });
}

export function fetchChat(s: ChatSession, after: string | null): Promise<{ status: "open" | "closed"; store_name: string; messages: ChatMsg[] }> {
  return rpc("chat_fetch", { p_thread: s.thread_id, p_token: s.token, p_after: after });
}

/* ---------- Pre-owned phones (bought in at the counter) ---------- */

export interface UsedPhone {
  id: string;
  brand: string;
  model: string;
  storage_size: string | null;
  colour: string | null;
  grade: string | null;
  description: string | null;
  list_price: number;
  store_name: string | null;
  store_phone: string | null;
  photos: { slot: string; path: string }[] | null;
}

export async function loadUsedPhones(): Promise<UsedPhone[]> {
  const rows = await get<UsedPhone[]>(
    `public_used_phones?company_code=eq.${COMPANY_CODE}&select=id,brand,model,storage_size,colour,grade,description,list_price,store_name,store_phone,photos&order=list_price.asc&limit=100`,
  );
  return rows.map((r) => ({ ...r, list_price: Number(r.list_price) }));
}

/** Device photos sit in a public bucket, served straight from the path. */
export const usedPhotoUrl = (path: string) =>
  `${API.replace(/\/$/, "")}/storage/v1/object/public/used-phone-photos/${path.split("/").map(encodeURIComponent).join("/")}`;

/* ---------- What the shop sets in the admin (announcement, notice, photos) ---------- */

export interface SiteSettings {
  announce_on: boolean;
  announce_text: string | null;
  announce_link_label: string | null;
  announce_link_href: string | null;
  notice_on: boolean;
  notice_title: string | null;
  notice_text: string | null;
}

let siteCache: Promise<SiteSettings | null> | null = null;
export function loadSiteSettings(): Promise<SiteSettings | null> {
  siteCache ??= get<SiteSettings[]>(`public_company_site?company_code=eq.${COMPANY_CODE}&select=*`)
    .then((r) => r[0] ?? null)
    .catch(() => {
      siteCache = null;
      return null;
    });
  return siteCache;
}

export interface SitePhoto {
  id: string;
  path: string;
  caption: string | null;
}

export function loadSitePhotos(): Promise<SitePhoto[]> {
  return get<SitePhoto[]>(`public_company_site_photos?company_code=eq.${COMPANY_CODE}&select=id,path,caption&order=sort_order.asc`);
}

export const sitePhotoUrl = (path: string) =>
  `${API.replace(/\/$/, "")}/storage/v1/object/public/site-photos/${path.split("/").map(encodeURIComponent).join("/")}`;

/* ---------- Repair parts on the shelf ---------- */

export interface StockedPart {
  sku: string;
  name: string;
  grade: string;
  brand: string | null;
  images: string[] | null;
  category_name: string | null;
  device_compatibility: string[] | null;
}

export function loadParts(): Promise<StockedPart[]> {
  return rpc<StockedPart[]>("parts_in_stock", { p_company_code: COMPANY_CODE });
}

/* ---------- Online shop ---------- */

export interface Product {
  item_id: string;
  sku: string;
  name: string;
  full_name: string;
  description: string | null;
  brand: string | null;
  images: string[] | null;
  price: number;
  grade: string;
  category_slug: string;
  category_name: string;
  department: string;
  category_sort: number;
  stock_quantity: number;
}

let shopCache: Promise<Product[]> | null = null;
export function loadShop(): Promise<Product[]> {
  shopCache ??= rpc<Product[]>("shop_catalogue", { p_company_code: COMPANY_CODE })
    .then((rows) => rows.map((r) => ({ ...r, price: Number(r.price) })))
    .catch((e) => {
      shopCache = null;
      throw e;
    });
  return shopCache;
}

export interface ShopSettings {
  is_accepting_orders: boolean;
  delivery_enabled: boolean;
  pickup_enabled: boolean;
  shipping_fee: number;
  free_shipping_over: number | null;
  delivery_note: string;
  pickup_note: string;
}

export async function loadShopSettings(): Promise<ShopSettings | null> {
  const rows = await get<ShopSettings[]>(`public_shop_settings?select=*&company_code=eq.${COMPANY_CODE}`);
  const r = rows[0];
  return r ? { ...r, shipping_fee: Number(r.shipping_fee), free_shipping_over: r.free_shipping_over == null ? null : Number(r.free_shipping_over) } : null;
}

export interface OrderInput {
  customer: { name: string; email: string; phone: string; address1?: string; address2?: string; city?: string; state?: string; zip?: string; notes?: string };
  lines: { item_id: string; quantity: number }[];
  fulfilment: "delivery" | "pickup";
  payment: "cash_on_delivery" | "card_on_delivery" | "pay_at_pickup";
  pickupStoreId: string | null;
}

export async function placeOrder(o: OrderInput): Promise<{ number: string; total: number }> {
  const rows = await rpc<{ new_order_number: string; order_total: number }[]>("place_web_order", {
    p_customer: o.customer,
    p_lines: o.lines,
    p_payment_method: o.payment,
    p_company_code: COMPANY_CODE,
    p_fulfilment: o.fulfilment,
    p_pickup_store_id: o.pickupStoreId,
  });
  const r = rows[0];
  if (!r) throw new Error("The order could not be placed.");
  return { number: r.new_order_number, total: Number(r.order_total) };
}

export interface OrderStatus {
  order_number: string;
  status: "placed" | "packing" | "shipped" | "delivered" | "cancelled";
  placed_at: string;
  fulfilment: "delivery" | "pickup";
  pickup_store: string | null;
  pickup_address: string | null;
  subtotal: number;
  shipping_fee: number;
  total: number;
  payment_method: string;
  tracking_note: string | null;
  cancelled_reason: string | null;
  lines: { name: string; quantity: number; line_total: number }[];
}

export function lookupOrder(number: string, contact: string): Promise<OrderStatus | null> {
  return rpc<OrderStatus | null>("order_status_lookup", { p_order_number: number, p_contact: contact });
}

export interface BookingStatus {
  reference: string;
  status: "pending" | "replied" | "confirmed" | "declined" | "completed";
  store: string | null;
  store_phone: string | null;
  preferred_at: string | null;
  issue: string;
  reply: string | null;
  created_at: string;
}

export function lookupBooking(ref: string, contact: string): Promise<BookingStatus | null> {
  return rpc<BookingStatus | null>("appointment_status_lookup", { p_ref: ref, p_contact: contact });
}

export interface RepairStatus {
  reference: string;
  status: "in_repair" | "ready" | "collected" | "cancelled";
  device: string | null;
  work: string | null;
  store: string | null;
  store_phone: string | null;
  store_address: string | null;
  received_at: string;
  ready_at: string | null;
  collected_at: string | null;
  amount_due: number | null;
  paid: number | null;
  warranty_expires: string | null;
  warranty_days: number | null;
  /** Notes between the customer and the store. */
  messages?: RepairMessage[];
  can_message?: boolean;
}

export interface RepairMessage { from: "you" | "store"; body: string; at: string }

/** A note to the store about a repair; returns the whole thread. */
export function sendRepairNote(ref: string, contact: string, body: string): Promise<RepairMessage[]> {
  return rpc<RepairMessage[]>("repair_message_from_customer", { p_ref: ref, p_contact: contact, p_body: body });
}

/** A repair in the shop: the 8-character ticket number plus the phone or email on it. */
export function lookupRepair(ref: string, contact: string): Promise<RepairStatus | null> {
  return rpc<RepairStatus | null>("repair_status_lookup", { p_ref: ref, p_contact: contact });
}

/* ---------- Assistant ---------- */

const ASSISTANT = process.env.NEXT_PUBLIC_ASSISTANT_URL ?? "https://wefixallusa.com/api/mp-chat";

/** Streams the assistant's answer, calling onText with the text so far. */
export async function askAssistant(
  messages: { role: "user" | "assistant"; content: string }[],
  onText: (soFar: string) => void,
): Promise<string> {
  const res = await fetch(ASSISTANT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });
  if (!res.ok || !res.body) {
    const t = await res.text().catch(() => "");
    throw new Error(t || "The assistant is not available right now.");
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let out = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    out += dec.decode(value, { stream: true });
    onText(out);
  }
  return out;
}

export const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
