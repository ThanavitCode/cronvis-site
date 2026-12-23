import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

const BASE_URL = siteConfig.domain.replace(/\/$/, "");

function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${BASE_URL}${normalized}`;
}

export function serializeJsonLd(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

export interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}

export function buildPageMetadata(input: PageMetaInput): Metadata {
  const fullTitle = `${input.title} · ${siteConfig.brandName}`;
  const ogImage = input.ogImage ?? "/opengraph-image.png";
  const ogImageAlt = input.ogImageAlt ?? fullTitle;
  const ogType = input.ogType ?? "website";

  return {
    title: input.title,
    description: input.description,
    alternates: {
      canonical: input.path,
    },
    openGraph: {
      url: input.path,
      siteName: siteConfig.brandName,
      locale: "en_GB",
      type: ogType,
      title: fullTitle,
      description: input.description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: ogImageAlt,
        },
      ],
      ...(ogType === "article"
        ? {
            ...(input.publishedTime
              ? { publishedTime: input.publishedTime }
              : {}),
            ...(input.modifiedTime ? { modifiedTime: input.modifiedTime } : {}),
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: input.description,
      images: [ogImage],
    },
  };
}

export function buildRootJsonLd(): string {
  const isPlaceholderUrl = (val: string) =>
    !val || /yourdomain\.com|your-handle|\[YOUR\s+/i.test(val);

  const sameAs = Object.values(siteConfig.socials)
    .map((u) => u.trim())
    .filter((u) => u.length > 0 && !isPlaceholderUrl(u));

  const linkedinUrl = (siteConfig.socials.linkedin ?? "").trim();
  const hasLinkedin = linkedinUrl.length > 0 && !isPlaceholderUrl(linkedinUrl);

  const founder: Record<string, unknown> = {
    "@type": "Person",
    "@id": `${BASE_URL}/#founder`,
    name: siteConfig.founderName,
    url: `${BASE_URL}/about/`,
    jobTitle: "Founder & Software Engineer",
    image: `${BASE_URL}/images/founder-thanavit.webp`,
    worksFor: {
      "@id": `${BASE_URL}/#organization`,
    },
  };

  if (hasLinkedin) {
    founder.sameAs = [linkedinUrl];
  }

  const organization: Record<string, unknown> = {
    "@type": "Organization",
    "@id": `${BASE_URL}/#organization`,
    name: siteConfig.brandName,
    legalName: siteConfig.legalEntity,
    url: `${BASE_URL}/`,
    logo: {
      "@type": "ImageObject",
      url: `${BASE_URL}/logo-512.png`,
      width: 512,
      height: 512,
    },
    email: siteConfig.email,
    founder,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Inkilänmäenkatu 23 D 41",
      postalCode: "70340",
      addressLocality: "Kuopio",
      addressCountry: "FI",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: siteConfig.email,
      areaServed: "EU",
      availableLanguage: ["en", "de", "fr", "nl"],
    },
  };

  if (sameAs.length > 0) {
    organization.sameAs = sameAs;
  }

  const website = {
    "@type": "WebSite",
    "@id": `${BASE_URL}/#website`,
    name: siteConfig.brandName,
    alternateName: "cronvis.com",
    url: `${BASE_URL}/`,
    publisher: {
      "@id": `${BASE_URL}/#organization`,
    },
  };

  const professionalService = {
    "@type": "ProfessionalService",
    "@id": `${BASE_URL}/#service`,
    name: `${siteConfig.brandName} Compliance Portal Engineering`,
    provider: {
      "@id": `${BASE_URL}/#organization`,
    },
    url: `${BASE_URL}/`,
    description:
      "Custom self-hosted, browser-only EUDR and PPWR compliance portals and 24-hour emergency batch formatting for direct EU importers, brand owners, compliance consultancies, customs brokers, and EPR Authorised Representatives.",
    areaServed: "EU",
    availableLanguage: ["en", "de", "fr", "nl"],
    priceRange: "€950–€9,500",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Self-Hosted EU Compliance Portal Builds & Emergency Formatting",
      itemListElement: [
        {
          "@type": "Offer",
          name: "Single-Module Portal",
          price: String(siteConfig.pricing.portal),
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${BASE_URL}/scope/`,
        },
        {
          "@type": "Offer",
          name: "Dual-Module Sovereign Portal",
          price: String(siteConfig.pricing.dualModule),
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${BASE_URL}/scope/`,
        },
        {
          "@type": "Offer",
          name: "Custom Multi-Workspace EU Web App",
          price: String(siteConfig.pricing.customApp),
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${BASE_URL}/scope/`,
        },
        {
          "@type": "Offer",
          name: "Priority 48–72h Fast-Track Portal (Single-Module)",
          price: "2490",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${BASE_URL}/scope/?tier=portal&rush=express`,
        },
        {
          "@type": "Offer",
          name: "Priority 48–72h Fast-Track Portal (Dual-Module)",
          price: "4400",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${BASE_URL}/scope/?tier=dual&rush=express`,
        },
        {
          "@type": "Offer",
          name: "24h Emergency EUDR Batch Rescue",
          price: "950",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${BASE_URL}/#pricing`,
        },
        {
          "@type": "Offer",
          name: "24h Emergency PPWR Batch Rescue",
          price: "1490",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${BASE_URL}/#pricing`,
        },
      ],
    },
  };

  return serializeJsonLd({
    "@context": "https://schema.org",
    "@graph": [website, organization, professionalService],
  });
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]): string {
  return serializeJsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  });
}

export interface SoftwareAppSchemaInput {
  name: string;
  description: string;
  path: string;
  image: string;
  priceEur: number;
  featureList: string[];
}

export function buildSoftwareAppJsonLd(input: SoftwareAppSchemaInput): string {
  return serializeJsonLd({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any (Web Browser)",
    name: input.name,
    description: input.description,
    url: toAbsoluteUrl(input.path),
    image: toAbsoluteUrl(input.image),
    featureList: input.featureList,
    offers: {
      "@type": "Offer",
      price: String(input.priceEur),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: `${BASE_URL}/scope/`,
    },
    provider: {
      "@id": `${BASE_URL}/#organization`,
    },
  });
}

export interface ArticleSchemaInput {
  headline: string;
  description: string;
  path: string;
  image: string;
  datePublished: string;
  dateModified: string;
  about: string[];
  type?: "Article" | "TechArticle";
}

export function buildArticleJsonLd(input: ArticleSchemaInput): string {
  const linkedinUrl = (siteConfig.socials.linkedin ?? "").trim();
  const hasLinkedin =
    linkedinUrl.length > 0 &&
    !/yourdomain\.com|your-handle|\[YOUR\s+/i.test(linkedinUrl);

  return serializeJsonLd({
    "@context": "https://schema.org",
    "@type": input.type ?? "TechArticle",
    headline: input.headline,
    description: input.description,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": toAbsoluteUrl(input.path),
    },
    image: [toAbsoluteUrl(input.image)],
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: {
      "@type": "Person",
      "@id": `${BASE_URL}/#founder`,
      name: siteConfig.founderName,
      url: `${BASE_URL}/about/`,
      ...(hasLinkedin ? { sameAs: [linkedinUrl] } : {}),
    },
    publisher: {
      "@id": `${BASE_URL}/#organization`,
    },
    about: input.about,
  });
}
