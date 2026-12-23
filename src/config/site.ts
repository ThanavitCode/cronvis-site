/**
 * Central site configuration for Cronvis.
 *
 * BEFORE DEPLOYING:
 * 1. Replace every placeholder below ([YOUR ...], yourdomain.com, your-handle).
 * 2. Run `npm.cmd run check:placeholders` (or `npm run check:placeholders`) to verify 0 placeholders remain.
 * 3. Confirm your tax/visa/invoicing setup with a qualified advisor before invoicing.
 */

export interface SiteTestimonial {
  quote: string;
  author: string;
  role: string;
  firm: string;
  market: string;
}

export const siteConfig = {
  brandName: "Cronvis",
  founderName: "Thanavit Thongsodsaeng",
  email: "customerservice@cronvis.com",
  formEndpoint: "https://api.cronvis.com/submit",
  domain: "https://cronvis.com",
  bookingUrl: "/#book",
  postalAddress: "Inkilänmäenkatu 23 D 41, 70340 Kuopio",
  country: "Finland",
  availabilityLabel: "Q1 2027 intake · up to 3 builds/month",
  timezoneLabel:
    "International team · Finland (EET/EEST, UTC+2/+3) & Thailand (ICT, UTC+7) · Extended EU & Asia-Pacific coverage",
  paymentNote:
    "Payment via Wise EUR bank transfer only (single 100% upfront EUR B2B invoice per signed SOW).",
  vatNote:
    "All prices excl. VAT (EU B2B reverse charge under Art. 44 Directive 2006/112/EC or Finnish small-business VAT rules where applicable, please confirm with your tax advisor).",
  legalEntity: "Thanavit Thongsodsaeng, operating as Cronvis",
  governingJurisdiction: "Finland",
  walkthroughVideoUrl: "",
  // Keep empty until you have real, client-approved quotes (zero synthetic testimonials).
  testimonials: [] as SiteTestimonial[],
  socials: {
    github: "",
    linkedin: "https://www.linkedin.com/in/thanavit-thongsodsaeng",
    x: "",
  } as Record<string, string>,
  pricing: {
    portal: 1490,
    portalStandardRange: "€2,400–€2,800",
    dualModule: 3200,
    customApp: 9500,
    maintenancePerUpdate: 490,
    maintenanceHourly: 150,
  },
} as const;

export function hasPlaceholderBookingUrl(): boolean {
  return /your-handle|yourdomain\.com/i.test(siteConfig.bookingUrl);
}

export function hasPlaceholderEmail(): boolean {
  return /yourdomain\.com/i.test(siteConfig.email);
}

export function hasPlaceholderContact(): boolean {
  return /\[YOUR\s+|yourdomain\.com|your-handle/i.test(
    [
      siteConfig.founderName,
      siteConfig.email,
      siteConfig.domain,
      siteConfig.bookingUrl,
      siteConfig.postalAddress,
      siteConfig.country,
      siteConfig.legalEntity,
      siteConfig.governingJurisdiction,
    ].join(" "),
  );
}

export type SiteConfig = typeof siteConfig;
