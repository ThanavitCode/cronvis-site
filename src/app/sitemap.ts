import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.domain.replace(/\/$/, "");
  const dec19 = new Date("2026-12-19T00:00:00Z");

  return [
    { url: `${base}/`, lastModified: dec19 },
    { url: `${base}/demos/eudr-preflight/`, lastModified: dec19 },
    { url: `${base}/demos/ppwr-pack/`, lastModified: dec19 },
    { url: `${base}/guides/`, lastModified: dec19 },
    { url: `${base}/guides/eudr-traces-nt-geojson-errors/`, lastModified: dec19 },
    { url: `${base}/guides/ppwr-article-16-annex-viii-guide/`, lastModified: dec19 },
    { url: `${base}/guides/self-hosted-vs-saas-eudr-ppwr/`, lastModified: dec19 },
    { url: `${base}/about/`, lastModified: dec19 },
    { url: `${base}/brief/`, lastModified: dec19 },
    { url: `${base}/scope/`, lastModified: dec19 },
    { url: `${base}/legal/`, lastModified: dec19 },
  ];
}
