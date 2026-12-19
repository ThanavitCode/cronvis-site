const DEFAULT_BASE_URL = "http://127.0.0.1:4174";
const TIMEOUT_MS = 15_000;

const cliArgs = process.argv.slice(2);
const githubPagesMode = cliArgs.includes("--github-pages");
const rawUrlArg = cliArgs.find((arg) => !arg.startsWith("--"));
const baseUrl = (rawUrlArg || DEFAULT_BASE_URL).replace(/\/+$/, "");

const HTML_ROUTES = [
  "/",
  "/demos/eudr-preflight/",
  "/demos/ppwr-pack/",
  "/guides/",
  "/guides/eudr-traces-nt-geojson-errors/",
  "/guides/ppwr-article-16-annex-viii-guide/",
  "/guides/self-hosted-vs-saas-eudr-ppwr/",
  "/about/",
  "/brief/",
  "/scope/",
  "/legal/",
];

const SEGMENT_FILES = [
  "/demos/eudr-preflight/__next.demos.eudr-preflight.__PAGE__.txt",
  "/demos/ppwr-pack/__next.demos.ppwr-pack.__PAGE__.txt",
  "/guides/__next.guides.__PAGE__.txt",
  "/guides/eudr-traces-nt-geojson-errors/__next.guides.eudr-traces-nt-geojson-errors.__PAGE__.txt",
  "/guides/ppwr-article-16-annex-viii-guide/__next.guides.ppwr-article-16-annex-viii-guide.__PAGE__.txt",
  "/guides/self-hosted-vs-saas-eudr-ppwr/__next.guides.self-hosted-vs-saas-eudr-ppwr.__PAGE__.txt",
  "/about/__next.about.__PAGE__.txt",
  "/brief/__next.brief.__PAGE__.txt",
  "/legal/__next.legal.__PAGE__.txt",
  "/scope/__next.scope.__PAGE__.txt",
  "/_not-found/__next._not-found.__PAGE__.txt",
];

const PNG_ASSETS = [
  "/apple-icon.png",
  "/opengraph-image.png",
  "/favicon-48x48.png",
  "/favicon-96x96.png",
  "/icon-192.png",
  "/logo-512.png",
  "/images/eudr-traces-nt-preflight.png",
  "/images/ppwr-art16-annex-viii.png",
  "/images/self-hosted-vs-saas-architecture.png",
  "/images/cronvis-guides-overview.png",
];

const REQUIRED_SECURITY_HEADERS = [
  "content-security-policy",
  "strict-transport-security",
  "x-frame-options",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
];

/** @type {Array<{ ok: boolean; check: string; detail: string }>} */
const results = [];

function record(ok, check, detail) {
  results.push({ ok, check, detail });
}

async function fetchUrl(routePath) {
  const url = `${baseUrl}${routePath}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    return { res, error: null };
  } catch (err) {
    return { res: null, error: err instanceof Error ? err.message : String(err) };
  }
}

function extractCanonicalHref(html) {
  const linkTags = html.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of linkTags) {
    const relMatch = tag.match(/\brel\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const relVal = (relMatch?.[1] ?? relMatch?.[2] ?? relMatch?.[3] ?? "")
      .trim()
      .toLowerCase();
    if (!relVal.split(/\s+/).includes("canonical")) continue;
    const hrefMatch = tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const hrefVal = (hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? "").trim();
    if (hrefVal) return hrefVal;
  }
  return null;
}

function extractMetaContent(html, attrName, expectedValue) {
  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const target = expectedValue.toLowerCase();
  const attrRe = new RegExp(
    `\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i",
  );
  for (const tag of metaTags) {
    const keyMatch = tag.match(attrRe);
    const keyVal = (keyMatch?.[1] ?? keyMatch?.[2] ?? keyMatch?.[3] ?? "")
      .trim()
      .toLowerCase();
    if (keyVal !== target) continue;
    const contentMatch = tag.match(
      /\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i,
    );
    const contentVal = (
      contentMatch?.[1] ??
      contentMatch?.[2] ??
      contentMatch?.[3] ??
      ""
    ).trim();
    if (contentVal) return contentVal;
  }
  return null;
}

async function run() {
  console.log(
    `Cronvis smoke check -> ${baseUrl}${githubPagesMode ? " (--github-pages mode)" : ""}\n`,
  );

  /** @type {Response | null} */
  let homeRes = null;
  /** @type {string} */
  let homeHtml = "";
  /** @type {Array<{ route: string; href: string }>} */
  const canonicals = [];
  /** @type {Array<{ label: string; detail: string }>} */
  const infoNotes = [];

  // 1. HTML routes + canonical + og:url + robots max-image-preview:large
  for (const route of HTML_ROUTES) {
    const { res, error } = await fetchUrl(route);
    if (error || !res) {
      record(false, `GET ${route}`, `request error: ${error}`);
      continue;
    }
    const statusOk = res.status === 200;
    const body = await res.text();
    if (route === "/") {
      homeRes = res;
      homeHtml = body;
    }
    const canonical = extractCanonicalHref(body);
    const ogUrl = extractMetaContent(body, "property", "og:url");
    const robotsMeta = extractMetaContent(body, "name", "robots") ?? "";
    const ogMatchesCanonical = Boolean(canonical && ogUrl === canonical);
    const hasLargePreview = robotsMeta
      .toLowerCase()
      .includes("max-image-preview:large");

    const notes = [`HTTP ${res.status}`];
    notes.push(canonical ? `canonical=${canonical}` : "MISSING canonical");
    notes.push(
      ogMatchesCanonical
        ? "og:url OK"
        : `og:url=${ogUrl || "MISSING"} (mismatch)`,
    );
    notes.push(
      hasLargePreview
        ? "robots max-image-preview:large OK"
        : `robots=${robotsMeta || "MISSING"}`,
    );

    record(
      statusOk && Boolean(canonical) && ogMatchesCanonical && hasLargePreview,
      `GET ${route}`,
      notes.join(" · "),
    );
    if (canonical) {
      canonicals.push({ route, href: canonical });
    }
  }

  const distinctCanonicals = new Set(canonicals.map((c) => c.href));
  record(
    canonicals.length === HTML_ROUTES.length &&
      distinctCanonicals.size === HTML_ROUTES.length,
    "Canonical URLs distinct",
    `${distinctCanonicals.size}/${HTML_ROUTES.length} distinct canonical link(s)`,
  );

  // 1b. Home JSON-LD WebSite & Organization presence
  {
    if (!homeRes) {
      record(false, "Home JSON-LD WebSite & Organization", "skipped: GET / failed");
    } else {
      const jsonLdBlocks = [
        ...homeHtml.matchAll(
          /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
        ),
      ].map((m) => m[1]);
      const combinedJsonLd = jsonLdBlocks.join("\n");
      const hasWebSite = combinedJsonLd.includes('"WebSite"');
      const hasOrganization = combinedJsonLd.includes('"Organization"');
      record(
        hasWebSite && hasOrganization,
        "Home JSON-LD WebSite & Organization",
        `${hasWebSite ? "WebSite OK" : "MISSING WebSite"} · ${hasOrganization ? "Organization OK" : "MISSING Organization"}`,
      );
    }
  }

  // 2. Flattened Next.js segment files
  for (const seg of SEGMENT_FILES) {
    const { res, error } = await fetchUrl(seg);
    if (error || !res) {
      record(false, `GET ${seg}`, `request error: ${error}`);
      continue;
    }
    await res.arrayBuffer();
    record(res.status === 200, `GET ${seg}`, `HTTP ${res.status}`);
  }

  // 3. SEO & metadata assets
  {
    const { res, error } = await fetchUrl("/robots.txt");
    if (error || !res) {
      record(false, "GET /robots.txt", `request error: ${error}`);
    } else {
      const body = await res.text();
      const hasSitemap = body.includes("Sitemap:");
      record(
        res.status === 200 && hasSitemap,
        "GET /robots.txt",
        `HTTP ${res.status} · ${hasSitemap ? "contains Sitemap:" : "MISSING Sitemap:"}`,
      );
    }
  }

  {
    const { res, error } = await fetchUrl("/sitemap.xml");
    if (error || !res) {
      record(false, "GET /sitemap.xml", `request error: ${error}`);
    } else {
      const body = await res.text();
      const hasUrlset = body.includes("<urlset");
      record(
        res.status === 200 && hasUrlset,
        "GET /sitemap.xml",
        `HTTP ${res.status} · ${hasUrlset ? "contains <urlset" : "MISSING <urlset"}`,
      );
    }
  }

  {
    const { res, error } = await fetchUrl("/icon.svg");
    if (error || !res) {
      record(false, "GET /icon.svg", `request error: ${error}`);
    } else {
      await res.arrayBuffer();
      const ct = res.headers.get("content-type") ?? "";
      record(res.status === 200, "GET /icon.svg", `HTTP ${res.status} · ${ct || "no content-type"}`);
    }
  }

  for (const pngPath of PNG_ASSETS) {
    const { res, error } = await fetchUrl(pngPath);
    if (error || !res) {
      record(false, `GET ${pngPath}`, `request error: ${error}`);
      continue;
    }
    await res.arrayBuffer();
    const ct = res.headers.get("content-type") ?? "";
    const isPng = ct.toLowerCase().includes("image/png");
    record(
      res.status === 200 && isPng,
      `GET ${pngPath}`,
      `HTTP ${res.status} · content-type=${ct || "(none)"}`,
    );
  }

  {
    const { res, error } = await fetchUrl("/site.webmanifest");
    if (error || !res) {
      record(false, "GET /site.webmanifest", `request error: ${error}`);
    } else {
      const body = await res.text();
      let validManifest = false;
      try {
        const parsed = JSON.parse(body);
        validManifest = Boolean(parsed && parsed.name === "Cronvis");
      } catch {
        validManifest = false;
      }
      record(
        res.status === 200 && validManifest,
        "GET /site.webmanifest",
        `HTTP ${res.status} · ${validManifest ? "valid JSON (name=Cronvis)" : "INVALID manifest JSON"}`,
      );
    }
  }

  // 3b. GitHub Pages & security metadata assets
  {
    const { res, error } = await fetchUrl("/.nojekyll");
    if (error || !res) {
      record(false, "GET /.nojekyll", `request error: ${error}`);
    } else {
      await res.arrayBuffer();
      record(res.status === 200, "GET /.nojekyll", `HTTP ${res.status}`);
    }
  }

  {
    const { res, error } = await fetchUrl("/CNAME");
    if (error || !res) {
      record(false, "GET /CNAME", `request error: ${error}`);
    } else {
      const body = await res.text();
      const hasDomain = body.trim().includes("cronvis.com");
      record(
        res.status === 200 && hasDomain,
        "GET /CNAME",
        `HTTP ${res.status} · ${hasDomain ? "contains cronvis.com" : "MISSING cronvis.com"}`,
      );
    }
  }

  {
    const { res, error } = await fetchUrl("/.well-known/security.txt");
    if (error || !res) {
      record(false, "GET /.well-known/security.txt", `request error: ${error}`);
    } else {
      const body = await res.text();
      const hasCanonical = body.includes("Canonical: https://cronvis.com");
      record(
        res.status === 200 && hasCanonical,
        "GET /.well-known/security.txt",
        `HTTP ${res.status} · ${hasCanonical ? "contains Canonical: https://cronvis.com" : "MISSING Canonical"}`,
      );
    }
  }

  // 4. 404 route
  {
    const { res, error } = await fetchUrl("/does-not-exist-404/");
    if (error || !res) {
      record(false, "GET /does-not-exist-404/", `request error: ${error}`);
    } else {
      await res.arrayBuffer();
      record(
        res.status === 404,
        "GET /does-not-exist-404/",
        `HTTP ${res.status} (expected 404)`,
      );
    }
  }

  // 5. Security headers / inline meta CSP on /
  if (githubPagesMode) {
    if (!homeRes) {
      record(false, "Meta Content-Security-Policy", "skipped: GET / failed");
      record(false, "Meta referrer", "skipped: GET / failed");
    } else {
      const metaCsp = extractMetaContent(
        homeHtml,
        "http-equiv",
        "Content-Security-Policy",
      );
      const hasApiOrigin = Boolean(metaCsp && metaCsp.includes("https://api.cronvis.com"));
      const hasFrameAncestors = Boolean(
        metaCsp && /frame-ancestors/i.test(metaCsp),
      );
      record(
        Boolean(metaCsp) && hasApiOrigin && !hasFrameAncestors,
        "Meta Content-Security-Policy",
        metaCsp
          ? `${hasApiOrigin ? "contains https://api.cronvis.com" : "MISSING https://api.cronvis.com"} · ${hasFrameAncestors ? "UNEXPECTED frame-ancestors" : "no frame-ancestors"}`
          : "MISSING <meta http-equiv=\"Content-Security-Policy\">",
      );

      const metaReferrer = extractMetaContent(homeHtml, "name", "referrer");
      record(
        Boolean(metaReferrer),
        "Meta referrer",
        metaReferrer || "MISSING <meta name=\"referrer\">",
      );

      const isHttps = baseUrl.toLowerCase().startsWith("https://");
      if (isHttps) {
        const hstsVal = homeRes.headers.get("strict-transport-security");
        const hstsPresent = Boolean(hstsVal && hstsVal.trim().length > 0);
        record(
          hstsPresent,
          "Header strict-transport-security",
          hstsPresent ? hstsVal : "MISSING (enable Enforce HTTPS on GitHub Pages)",
        );
      }

      for (const headerName of REQUIRED_SECURITY_HEADERS) {
        if (isHttps && headerName === "strict-transport-security") continue;
        const value = homeRes.headers.get(headerName);
        const present = Boolean(value && value.trim().length > 0);
        const preview = present
          ? value.length > 72
            ? `${value.slice(0, 69)}...`
            : value
          : "not set (optional on plain GitHub Pages; add via Cloudflare proxy)";
        infoNotes.push({ label: `Header ${headerName}`, detail: preview });
      }
    }
  } else {
    for (const headerName of REQUIRED_SECURITY_HEADERS) {
      if (!homeRes) {
        record(false, `Header ${headerName}`, "skipped: GET / failed");
        continue;
      }
      const value = homeRes.headers.get(headerName);
      const present = Boolean(value && value.trim().length > 0);
      const preview = present
        ? value.length > 72
          ? `${value.slice(0, 69)}...`
          : value
        : "MISSING";
      record(present, `Header ${headerName}`, preview);
    }
  }

  // Print crisp PASS/FAIL table
  const checkWidth = Math.max(
    "CHECK".length,
    ...results.map((r) => r.check.length),
  );
  const headerLine = `${"STATUS".padEnd(6)} | ${"CHECK".padEnd(checkWidth)} | DETAIL`;
  const sepLine = `${"-".repeat(6)}-+-${"-".repeat(checkWidth)}-+-${"-".repeat(24)}`;

  console.log(headerLine);
  console.log(sepLine);
  for (const r of results) {
    console.log(`${(r.ok ? "PASS" : "FAIL").padEnd(6)} | ${r.check.padEnd(checkWidth)} | ${r.detail}`);
  }

  if (infoNotes.length > 0) {
    console.log("\nOptional HTTP proxy headers (--github-pages informational):");
    for (const note of infoNotes) {
      console.log(`[INFO] ${note.label}: ${note.detail}`);
    }
  }

  const failures = results.filter((r) => !r.ok).length;
  const passed = results.length - failures;
  console.log(`\nSummary: ${passed}/${results.length} passed, ${failures} failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

run();
