import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "repairs/", "print/", "office/", "cafe/", "book/", "about/", "contact/"];
  return pages.map((p) => ({
    url: `${SITE.url}/${p}`,
    changeFrequency: p === "" ? "weekly" : "monthly",
    priority: p === "" ? 1 : p === "repairs/" || p === "book/" ? 0.9 : 0.7,
  }));
}
