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

export const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
