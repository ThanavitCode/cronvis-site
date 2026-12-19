import type { Metadata, Viewport } from "next";
import { Geist_Mono, Newsreader, Schibsted_Grotesk } from "next/font/google";
import { hasPlaceholderContact, siteConfig } from "@/config/site";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CookieNotice } from "@/components/CookieNotice";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const schibstedGrotesk = Schibsted_Grotesk({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-schibsted-grotesk",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const siteTitle = `${siteConfig.brandName}: Self-Hosted EUDR & PPWR Portals for EU Compliance Firms`;
const siteDescription =
  "Custom, self-hosted EUDR GeoJSON pre-flight and PPWR Art. 16 intake portals deployed on your firm's domain, owned outright with zero monthly SaaS fees.";

export const viewport: Viewport = {
  themeColor: "#14171A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.domain),
  title: {
    default: siteTitle,
    template: `%s · ${siteConfig.brandName}`,
  },
  description: siteDescription,
  alternates: {
    canonical: "./",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    url: "/",
    locale: "en_GB",
    title: `${siteConfig.brandName}: Self-Hosted EUDR & PPWR Portals`,
    description:
      "5-day self-hosted portal builds (€1,490 introductory rate) and dual-module EUDR + PPWR portals (€3,200) for EU compliance consultancies, customs brokers, and EPR ARs.",
    siteName: siteConfig.brandName,
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Cronvis: Your firm's EUDR & PPWR intake portal. Owned outright.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.brandName}: Self-Hosted EUDR & PPWR Portals`,
    description: siteDescription,
    images: ["/opengraph-image.png"],
  },
};

function buildJsonLd(): string {
  const isPlaceholder = hasPlaceholderContact();
  const isPlaceholderUrl = (val: string) =>
    !val || /yourdomain\.com|your-handle|\[YOUR\s+/i.test(val);

  const sameAs = Object.values(siteConfig.socials)
    .map((u) => u.trim())
    .filter((u) => u.length > 0 && !isPlaceholderUrl(u));

  const org: Record<string, unknown> = {
    "@type": "Organization",
    name: siteConfig.brandName,
  };
  if (!isPlaceholder && !isPlaceholderUrl(siteConfig.domain)) {
    org.url = siteConfig.domain;
  }
  if (!isPlaceholder && !isPlaceholderUrl(siteConfig.email)) {
    org.email = siteConfig.email;
  }
  if (sameAs.length > 0) {
    org.sameAs = sameAs;
  }

  const service: Record<string, unknown> = {
    "@type": "ProfessionalService",
    name: `${siteConfig.brandName} Compliance Portal Engineering`,
    description: siteDescription,
    areaServed: "EU",
    serviceType:
      "Custom self-hosted EUDR and PPWR compliance client portal engineering",
    priceRange: "€1,490–€9,500",
  };
  if (!isPlaceholder && !isPlaceholderUrl(siteConfig.domain)) {
    service.url = siteConfig.domain;
  }
  if (!isPlaceholder && !isPlaceholderUrl(siteConfig.country)) {
    service.address = {
      "@type": "PostalAddress",
      addressCountry: siteConfig.country,
    };
  }

  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [org, service],
  }).replace(/</g, "\\u003c");
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = buildJsonLd();

  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${schibstedGrotesk.variable} ${geistMono.variable}`}
    >
      <head>
        <meta
          httpEquiv="Content-Security-Policy"
          content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://api.cronvis.com; object-src 'none'; base-uri 'self'; form-action 'self' https://api.cronvis.com"
        />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body className="flex min-h-screen flex-col bg-paper text-ink font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
        <CookieNotice />
      </body>
    </html>
  );
}
