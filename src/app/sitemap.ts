import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.domain.replace(/\/$/, "");
  const lastModified = new Date("2026-12-18T00:00:00Z");

  return [
    { url: `${base}/`, lastModified },
    { url: `${base}/demos/eudr-preflight/`, lastModified },
    { url: `${base}/demos/ppwr-pack/`, lastModified },
    { url: `${base}/guides/`, lastModified },
    { url: `${base}/brief/`, lastModified },
    { url: `${base}/scope/`, lastModified },
    { url: `${base}/legal/`, lastModified },
  ];
}
