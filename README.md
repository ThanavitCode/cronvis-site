# Cronvis (`cronvis.com`): Self-Hosted EUDR & PPWR Portals for EU Compliance Firms

Static-exported Next.js (`16.5.2`, React 19, TypeScript, Tailwind CSS v4) web application powering `cronvis.com`, built for EU compliance consultancies, customs brokers, EPR Authorised Representatives, and regulatory software teams.

## Public Routes (11)

- `/`: Commercial homepage with the `C+V` Cronvis mark, live interactive EUDR and PPWR preview widget, Why Self-Hosted comparison and interactive TCO calculator, zero-upload privacy overview, transparent delivery tiers, commercial FAQs, and built-in zero-cookie booking calendar (`/#book`).
- `/demos/eudr-preflight/`: Interactive 100% browser-only EUDR TRACES NT GeoJSON, KML, and CSV pre-flight preview with inline SVG geometry inspection, string-preserving 6-decimal coordinate validation, `Reg. (EU) 2025/1093` country risk classification, and white-label header preview.
- `/demos/ppwr-pack/`: Interactive browser-only PPWR (`Reg. (EU) 2025/40`) Art. 15 / Art. 16 packaging pack preview with layer BOM builder, empty wood/paper EUDR overlap alerts, and live Annex VIII / Art. 16 A4 sheet preview.
- `/guides/`: Plain-English EUDR & PPWR reference hub featuring deep-dive guides, the 2026-2030 regulatory timeline with `.ics` calendar export, downloadable blank PPWR Annex VIII & Art. 16 intake checklist (`.csv`), 22 regulatory FAQs, and official EUR-Lex primary source links.
- `/guides/eudr-traces-nt-geojson-errors/`: Technical engineering guide covering TRACES NT GeoJSON validation errors, 6-decimal precision rules, >4 ha points, topology defects, and 18 MiB child-DDS splitting.
- `/guides/ppwr-article-16-annex-viii-guide/`: Technical guide separating Art. 15 own-brand manufacturers from Art. 16 OEM suppliers, Annex VIII draft fields, Aug 2026 PFAS caps, Feb 2027 Art. 12(9) rules, and CN 4415 / Ch. 48 EUDR overlap.
- `/guides/self-hosted-vs-saas-eudr-ppwr/`: Buyer-decision guide comparing 5-year TCO, GDPR Art. 28 DPA avoidance with zero-upload browser execution, trade secrets, and full source-code ownership.
- `/about/`: Studio profile detailing Cronvis's international Finland (`EET/EEST`) & Thailand (`ICT`) engineering team, non-legal engineering boundary, fixed Wise EUR builds, and operator transparency.
- `/brief/`: Printable 1-page Executive Partner Brief (A4 PDF print layout) summarizing scope, zero-upload data boundaries, optional localized client UI (`EN / DE / FR / NL`), and post-handoff ownership.
- `/scope/`: 7-step interactive portal scope estimator with quick presets, shareable URL parameters, A4 scope PDF export, and 1-click brief delivery via Cronvis's first-party `https://api.cronvis.com/submit` Cloudflare Worker endpoint.
- `/legal/`: 4 public legal tabs (`Rev. 2.0`), all statically rendered in HTML: Terms & Scope (`?tab=terms`), Regulatory Disclaimer (`?tab=disclaimer`), Privacy & GDPR (`?tab=privacy`, including zero-cookie storage disclosure `#cookies`), and Imprint / Legal Notice (`?tab=imprint`).

## Local Development & Verification

```powershell
npm run dev
npm run typecheck
npm run lint
npm run check:placeholders
npm run build
npm run smoke:live -- http://127.0.0.1:4174
```

*(On Windows PowerShell with restricted script execution, use `npm.cmd` and `npx.cmd` instead of `npm` and `npx`.)*

- `npm run build` produces the static bundle in `./out` and automatically runs `scripts/fix-win-export-segments.mjs` via `postbuild` on Windows so nested Next.js 16 `__next.*` segment directories are flattened to match client RSC requests (no-op on POSIX).
- `npm run smoke:live` executes `scripts/smoke-check.mjs` across all 11 routes, canonical + `og:url` parity, `robots max-image-preview:large`, home JSON-LD (`WebSite` & `Organization`), flattened RSC segment files, `/robots.txt`, `/sitemap.xml`, icons/manifest/editorial PNGs, `/.nojekyll`, `/CNAME`, `/.well-known/security.txt`, 404 handling, and security headers. Pass `--github-pages` when validating a plain GitHub Pages origin without a reverse proxy:

```powershell
npm run smoke:live -- https://cronvis.com --github-pages
```

## Public GitHub Pages (`cronvis.com`) Go-Live Guide

1. **GitHub Actions Deployment (`.github/workflows/deploy-pages.yml`):**
   - Pushes to `main` (and manual `workflow_dispatch`) run `npm ci`, `npm run typecheck`, `npm run lint`, `npm run check:placeholders`, and `npm run build` on Node 22, then publish `./out` via `actions/configure-pages`, `actions/upload-pages-artifact`, and `actions/deploy-pages`.
   - Static output includes `public/CNAME` (`cronvis.com`), `public/.nojekyll` (ensures `_next/` assets serve without Jekyll processing), and `public/.well-known/security.txt`.
2. **Repository Pages Settings:**
   - Open **Settings -> Pages** and set **Source: GitHub Actions**.
   - Set **Custom domain** to `cronvis.com`.
3. **DNS Records (`cronvis.com`):**
   - Configure apex `A` records pointing to the standard GitHub Pages IPv4 addresses:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - Configure a `www` `CNAME` record pointing to `<username>.github.io`.
   - After DNS propagates and GitHub provisions the TLS certificate, enable **Enforce HTTPS** in **Settings -> Pages**.
4. **Optional HTTP Security Headers via Cloudflare Free DNS Proxy:**
   - Plain GitHub Pages serves the inline `<meta http-equiv="Content-Security-Policy">` and `<meta name="referrer">` tags embedded in every page, and ignores `public/_headers`.
   - To enforce full HTTP-layer security headers (including `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `Strict-Transport-Security`, and `Permissions-Policy`), place `cronvis.com` behind **Cloudflare Free DNS Proxy** with HTTP Response Header Transform Rules matching [`public/_headers`](public/_headers) and [`SECURITY.md`](SECURITY.md).
5. **First-Party Submission Endpoint (`https://api.cronvis.com/submit`):**
   - Outbound form submissions on `/scope/` (**Send Scope Brief**) and `/#book` (**Send Booking Request**) post directly to Cronvis's first-party Cloudflare Worker (`https://api.cronvis.com/submit`, powered by Cloudflare Email Service, zero cookies, zero third-party form vendors) configured in `src/config/site.ts`.
   - Ensure the Worker custom domain `api.cronvis.com` is deployed and healthy (`GET https://api.cronvis.com/health`) so 1-click brief and booking requests deliver directly to `customerservice@cronvis.com`.

## Security

See [SECURITY.md](SECURITY.md) for responsible disclosure contacts (`/.well-known/security.txt`), browser-only zero-upload architecture details, and header hardening references (`public/_headers`).
