# Security Policy: Cronvis (`cronvis.com`)

## Reporting a Vulnerability

If you identify a security issue in `cronvis.com` or in our static compliance portal tooling, please report it responsibly via our published legal/imprint contact:

- **Security Contact & Imprint:** https://cronvis.com/legal/?tab=imprint
- **Privacy & Storage Policy:** https://cronvis.com/legal/?tab=privacy
- **RFC 9116 Metadata:** https://cronvis.com/.well-known/security.txt
- **Preferred Languages:** English (`en`), German (`de`), French (`fr`), Dutch (`nl`)

Please include reproduction steps, affected route or file path, and potential impact. Do not submit live personal data, farmer coordinates, or confidential client supplier files in vulnerability reports. Detailed architecture schematics, deliverable header templates, and DPIA security packs are shared privately with prospective client IT teams or DPOs during scoping or under NDA rather than published openly.

## Zero-Upload Browser Security Model

The Cronvis static portal architecture executes all GeoJSON, KML, CSV, and PPWR Article 16 intake parsing, validation, splitting, and document export strictly in local browser memory:

1. **Zero external payload transmission on live demos (`/demos/*`):** All live EUDR & PPWR client demos remain **100% browser-only** with zero uploaded files, no backend database, no analytics trackers, no third-party map-tile requests (geometry renders via inline SVG), and self-hosted build-time `.woff2` fonts. Outbound network calls occur **only** when a visitor explicitly clicks **Send Scope Brief** (`/scope/`) or **Send Booking Request** (`/#book`) to submit voluntary contact/inquiry details via Cronvis's first-party Cloudflare Worker & Cloudflare Email Service endpoint (`https://api.cronvis.com`, zero cookies, zero third-party form processors) to `customerservice@cronvis.com`.
2. **Inline `<meta>` CSP enforcement:** Every static HTML document embeds `<meta http-equiv="Content-Security-Policy">` with `connect-src 'self' https://api.cronvis.com`, `object-src 'none'`, `base-uri 'self'`, and `form-action 'self' https://api.cronvis.com`, alongside `<meta name="referrer" content="strict-origin-when-cross-origin">`.
3. **Why static export includes `script-src 'self' 'unsafe-inline'`:** Next.js App Router static export (`output: "export"`) emits inline RSC hydration scripts and cannot attach per-request cryptographic nonces without a server runtime. Third-party script origins remain disallowed and `connect-src 'self' https://api.cronvis.com` restricts outbound network calls strictly to voluntary first-party inquiry submissions on `/scope/` and `/#book`, blocking all third-party form vendors, external hosts, and telemetry.
4. **Input & export defenses:** CSV cells starting with formula characters (`=`, `+`, `-`, `@`, tab, CR) are neutralized prior to quoting; uploaded white-label preview logos render strictly inside `<img>` elements (no inline SVG HTML injection); query parameters are sanitized.

## GitHub Pages & Cloudflare Proxy Header Hardening

GitHub Pages serves static files from `./out` (with `public/.nojekyll` and `public/CNAME`) and does not process `public/_headers`. Because browsers ignore `frame-ancestors` inside HTML `<meta>` tags, we recommend placing `cronvis.com` behind **Cloudflare Free DNS Proxy** (using HTTP Response Header Transform Rules), **Cloudflare Pages** (which reads `public/_headers` natively), or an **EU NGINX reverse proxy** to add full HTTP-layer headers:

- `Content-Security-Policy` (including `connect-src 'self' https://api.cronvis.com`, `form-action 'self' https://api.cronvis.com`, and `frame-ancestors 'none'`)
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
- `X-Permitted-Cross-Domain-Policies: none`

See [`public/_headers`](public/_headers) for the exact reference header policy.
