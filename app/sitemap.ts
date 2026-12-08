import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { buildDevices } from "@/lib/build-data";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "repairs/", "print/", "shop/", "office/", "cafe/", "book/", "devices/", "parts/", "locations/", "status/", "about/", "contact/"];
  const devices = (await buildDevices()).map((d) => ({ url: `${SITE.url}/devices/${d.slug}/`, changeFrequency: "monthly" as const, priority: 0.6 }));
  return [...pages.map((p) => ({
    url: `${SITE.url}/${p}`,
    changeFrequency: (p === "" ? "weekly" : "monthly") as "weekly" | "monthly",
    priority: p === "" ? 1 : p === "repairs/" || p === "book/" || p === "shop/" ? 0.9 : 0.7,
  })), ...devices];
}
