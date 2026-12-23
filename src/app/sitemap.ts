import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import {
  COMPETITOR_COMPARISONS,
  EUDR_ERRORS_DATA,
  TARIC_CODES_DATA,
} from "@/data/bofu-seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.domain.replace(/\/$/, "");
  const updated = new Date("2026-12-23T00:00:00.000Z");

  const coreRoutes = [
    "/",
    "/demos/eudr-preflight/",
    "/demos/ppwr-pack/",
    "/guides/",
    "/guides/eudr-traces-nt-geojson-errors/",
    "/guides/ppwr-article-16-annex-viii-guide/",
    "/guides/self-hosted-vs-saas-eudr-ppwr/",
    "/trust/",
    "/about/",
    "/brief/",
    "/scope/",
    "/legal/",
  ];

  const bofuRoutes = [
    "/eudr/taric-checker/",
    "/ppwr/art-12-9-checker/",
    ...TARIC_CODES_DATA.map((item) => `/eudr/taric/${item.code}/`),
    ...EUDR_ERRORS_DATA.map((item) => `/eudr/errors/${item.slug}/`),
    ...COMPETITOR_COMPARISONS.map((item) => `/compare/${item.slug}/`),
    "/sow-preview/",
  ];

  return [...coreRoutes, ...bofuRoutes].map((route) => ({
    url: `${base}${route}`,
    lastModified: updated,
  }));
}
