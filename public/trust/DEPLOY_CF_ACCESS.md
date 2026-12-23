# Target 1 Deployment Guide: Cloudflare Pages + Zero Trust Access

Zero-backend static deployment with automatic HTTP security headers (`out/_headers`) and optional SSO / email-OTP access gating - zero database or server runtime required.

---

## 1. Pre-Deploy Release Gate (Mandatory)

1. Edit **`src/config/portal.config.ts`** (`isReferenceInstance: false`, firm name, domain, support email, EORI, accent hex, and `features` flags).
2. Update `"name"` in `package.json` and `package-lock.json`, plus accent tokens in `src/app/globals.css`.
3. Run verification:
   ```bash
   npm ci
   npm run check:config
   npm run typecheck
   npm run lint
   npm run test:engines
   npm run build
   ```
4. Confirm `out/_headers` exists and contains `Content-Security-Policy` with `connect-src 'self'`.

---

## 2. Deploy to Cloudflare Pages

### Option A - Git Integration (Recommended)
1. Push your private client repository to GitHub / GitLab.
2. In **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git**, select the repository.
3. Configure:
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
   - **Environment variable:** `NODE_VERSION` = `22`
4. Deploy. Cloudflare Pages automatically applies `out/_headers` across every route.

### Option B - Direct CLI Upload (Wrangler)
1. Update `name` in `deploy/cloudflare-pages/wrangler.toml`.
2. Deploy the pre-built `out/` directory:
   ```bash
   npx wrangler pages deploy out --config deploy/cloudflare-pages/wrangler.toml
   ```

---

## 3. Attach Custom Domain & TLS
1. Go to **Pages Project -> Custom domains -> Set up a custom domain** (e.g. `portal.yourfirm.eu`).
2. Confirm DNS CNAME points to `<project>.pages.dev` (Proxied / orange cloud enabled).
3. Under **SSL/TLS**, enable **Full (strict)** and **Always Use HTTPS**.

---

## 4. Gate Internal Analyst Portals with Cloudflare Access (Zero Trust)

Recommended when `deploymentMode: "analyst"` (internal staff only):

1. Open **Cloudflare Zero Trust -> Access -> Applications -> Add an application -> Self-hosted**.
2. Set:
   - **Application name:** `<Firm> Compliance Portal`
   - **Subdomain / Domain:** `portal.yourfirm.eu`
   - **Session duration:** `12 hours` (or corporate policy)
3. Add an **Allow** policy:
   - **Include -> Emails ending in:** `@yourfirm.eu` (or integrate Microsoft Entra ID / Google Workspace / Okta SSO).
4. Optional: protect `*.pages.dev` preview URLs via **Pages -> Settings -> Access policy -> Enable Access Policy**.

*(For public supplier-intake subdomains using `deploymentMode: "supplier"`, omit Cloudflare Access so upstream suppliers can open the portal with zero login wall.)*

---

## 5. Post-Deploy Smoke Check & Zero-Egress Verification

```bash
npm run smoke:live -- https://portal.yourfirm.eu
```

Then open `https://portal.yourfirm.eu/eudr/` in browser DevTools -> **Network**, drop a test GeoJSON, and confirm `0 B` leaves the browser.

## 6. Rollback
In **Pages -> Deployments**, click **... -> Rollback to this deployment** for instant atomic rollback.
