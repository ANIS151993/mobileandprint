/**
 * Read at build time (static export), for pages that are generated once per
 * deploy: the device list and the repair menu. The browser never runs this.
 */

const API = process.env.NEXT_PUBLIC_API_URL ?? "https://wfau-api.axzro.com";
const KEY = process.env.NEXT_PUBLIC_API_KEY ?? "";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API}/rest/v1/${path}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` }, cache: "force-cache" });
  if (!res.ok) throw new Error(`Build fetch failed (${res.status}) for ${path}`);
  return (await res.json()) as T;
}

export interface BuildDevice {
  slug: string;
  brand: string;
  series: string | null;
  model: string;
  release_year: number | null;
}

export interface BuildRepair {
  key: string;
  name: string;
  description: string | null;
}

let devices: Promise<BuildDevice[]> | null = null;
/** Phones only — the same list the repair finder shows. */
export function buildDevices(): Promise<BuildDevice[]> {
  devices ??= get<BuildDevice[]>(
    "devices?select=slug,brand,series,model,release_year&status=eq.active&brand=neq.Universal" +
      "&or=(series.is.null,and(series.not.ilike.MacBook*,series.not.ilike.iPad*))&order=brand,release_year.desc.nullslast,model",
  );
  return devices;
}

let repairs: Promise<BuildRepair[]> | null = null;
export function buildRepairs(): Promise<BuildRepair[]> {
  repairs ??= get<BuildRepair[]>("repair_services?select=key,name,description&order=sort_order").then((r) =>
    r.filter((x) => x.key !== "labour"),
  );
  return repairs;
}

export const deviceName = (d: Pick<BuildDevice, "brand" | "model">) =>
  d.brand === "Apple" || d.model.toLowerCase().startsWith(d.brand.toLowerCase()) ? d.model : `${d.brand} ${d.model}`;
