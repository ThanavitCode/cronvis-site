export interface AuditManifestFileEntry {
  path: string;
  bytes: number;
  sha256: string;
}

export interface AuditManifest {
  schema: string;
  synthetic: boolean;
  algorithm: "SHA-256";
  generatedAt: string;
  notice: string;
  manifestDigest: string;
  files: AuditManifestFileEntry[];
}

export interface SpecimenDownloadResult {
  filename: string;
  fileCount: number;
  manifestSha256: string;
}

function normalizeManifestPath(raw: string): string {
  return String(raw).replace(/\\/g, "/");
}

function compareUtf16(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function isSafeManifestPath(raw: string): boolean {
  const normalized = normalizeManifestPath(raw);
  if (!normalized || /[\r\n\0]/.test(normalized)) return false;
  if (normalized.startsWith("/") || /^[A-Za-z]:/.test(normalized)) return false;
  const parts = normalized.split("/");
  return parts.every((seg) => seg.length > 0 && seg !== "." && seg !== "..");
}

const SYNTHETIC_EUDR_SPECIMEN_GEOJSON = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        PlotID: "PLOT-001",
        ProducerName: "SUP-001",
        ProducerCountry: "TH",
        ProductionPlace: "Synthetic North Lot 01",
        Area: 2.4,
      },
      geometry: {
        type: "Point",
        coordinates: [98.9853, 18.7883],
      },
    },
    {
      type: "Feature",
      properties: {
        PlotID: "PLOT-002",
        ProducerName: "SUP-002",
        ProducerCountry: "VN",
        ProductionPlace: "Synthetic Highland Lot 02",
        Area: 3.1,
      },
      geometry: {
        type: "Point",
        coordinates: [108.0378, 12.6667],
      },
    },
    {
      type: "Feature",
      properties: {
        PlotID: "PLOT-003",
        ProducerName: "SUP-003",
        ProducerCountry: "BR",
        ProductionPlace: "Synthetic Polygon Lot 03",
        Area: 8.2,
      },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-46.633308, -15.794229],
            [-46.630738, -15.794229],
            [-46.630738, -15.791529],
            [-46.633308, -15.791529],
            [-46.633308, -15.794229],
          ],
        ],
      },
    },
    {
      type: "Feature",
      properties: {
        PlotID: "PLOT-004",
        ProducerName: "SUP-004",
        ProducerCountry: "GH",
        ProductionPlace: "Synthetic Parcel Lot 04",
        Area: 1.85,
      },
      geometry: {
        type: "Point",
        coordinates: [-1.6244, 6.6885],
      },
    },
    {
      type: "Feature",
      properties: {
        PlotID: "PLOT-005",
        ProducerName: "SUP-004",
        ProducerCountry: "FI",
        ProductionPlace: "Synthetic Timber Lot 05",
        Area: 6.4,
      },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [27.677, 62.8924],
            [27.682, 62.8924],
            [27.682, 62.8949],
            [27.677, 62.8949],
            [27.677, 62.8924],
          ],
        ],
      },
    },
  ],
};

const SYNTHETIC_PPWR_SKU_01 = {
  statusBanner: "SYNTHETIC SPECIMEN - NOT A COMPLIANCE VERDICT",
  schema: "ppwr-annex-vii-specimen-v1",
  synthetic: true,
  skuId: "SYN-CARTON-001",
  track: "Track A: Art. 15 Manufacturer (Annex VII + Unsigned Annex VIII Draft)",
  packagingFamily: "Synthetic Folding Carton (Non-Food-Contact)",
  destinationMs: "DE",
  retentionYears: 5,
  heavyMetalsCheck: {
    capMgKg: 100,
    reportedSumMgKg: 42,
    derogation: "none",
  },
  pfasFoodContactCheck: {
    applicable: false,
    note: "Non-food-contact synthetic retail carton.",
  },
  art12_9Transition: {
    cutoffDate: "2027-02-12",
    standaloneVoluntaryEprMarkPresent: false,
  },
  components: [
    { name: "Outer board", material: "recycled-paper-100", massGrams: 34.5 },
    { name: "Water-based varnish", material: "coating", massGrams: 1.2 },
  ],
};

const SYNTHETIC_PPWR_SKU_02 = {
  statusBanner: "SYNTHETIC SPECIMEN - NOT A COMPLIANCE VERDICT",
  schema: "ppwr-annex-vii-specimen-v1",
  synthetic: true,
  skuId: "SYN-TRAY-002",
  track: "Track B: Art. 16 Supplier Pack (No Factory-Signed DoC)",
  packagingFamily: "Synthetic Food-Contact Paperboard Tray",
  destinationMs: "FR",
  retentionYears: 5,
  heavyMetalsCheck: {
    capMgKg: 100,
    reportedSumMgKg: 31,
    derogation: "none",
  },
  pfasFoodContactCheck: {
    applicable: true,
    limits: "<25 ppb single, <250 ppb sum, <50 ppm total PFAS",
    totalFluorineScreenMgKg: 18,
    note: "Total Fluorine is a non-binding Step-1 screen (OJ C/2026/3084), not legal proof against 25/250 ppb limits.",
  },
  art12_9Transition: {
    cutoffDate: "2027-02-12",
    standaloneVoluntaryEprMarkPresent: true,
    note: "Synthetic artwork flag: remove optional standalone voluntary EPR mark or move to a single open digital carrier before 12 Feb 2027 while keeping mandatory FR Triman/Info-tri.",
  },
  components: [
    { name: "Molded fiber tray", material: "virgin-paper-48", massGrams: 22.0 },
    { name: "Bio-dispersion barrier", material: "coating", massGrams: 1.8 },
  ],
};

const SYNTHETIC_README_TXT = [
  "================================================================",
  "SYNTHETIC SPECIMEN - ZERO PROPRIETARY SOURCE CODE",
  "================================================================",
  "",
  "Archive: cronvis-synthetic-audit-specimen-v1.zip",
  "Purpose: Demonstrate client-side Web Crypto SHA-256 tamper-evident",
  "         audit manifests and zero-network offline verification.",
  "",
  "Contents:",
  "- eudr/synthetic_eudr_5_plots.geojson         (5 synthetic plots, 0 PII)",
  "- ppwr/synthetic_ppwr_annex_vii_sku_01.json   (synthetic Art. 15 carton)",
  "- ppwr/synthetic_ppwr_annex_vii_sku_02.json   (synthetic Art. 16 tray)",
  "- AUDIT_MANIFEST.sha256.json                  (SHA-256 digest ledger)",
  "- VERIFY_AUDIT_PACK.html                      (zero-network offline verifier)",
  "- README_SPECIMEN.txt                         (this file)",
  "",
  "How to verify offline in 60 seconds:",
  "1. Extract this ZIP archive into a local folder.",
  "2. Disconnect Wi-Fi / enable airplane mode (optional proof).",
  "3. Open VERIFY_AUDIT_PACK.html directly from disk (file://).",
  "4. Select or drop the extracted data files (and README_SPECIMEN.txt).",
  "5. Confirm every SHA-256 digest and byte size match AUDIT_MANIFEST.sha256.json green.",
  "",
  "Legal & privacy notice:",
  "- 100% synthetic sample data; zero customer, supplier, or personal data.",
  "- Contains ZERO proprietary Cronvis portal source code.",
  "- Engineering integrity utility only; not legal advice or a compliance verdict.",
].join("\r\n");

export async function sha256Hex(input: string | Uint8Array): Promise<string> {
  if (typeof globalThis.crypto === "undefined" || !globalThis.crypto.subtle) {
    throw new Error(
      "Web Crypto API (crypto.subtle) is unavailable in this browser.",
    );
  }
  const bytes =
    typeof input === "string" ? new TextEncoder().encode(input) : input;
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", copy.buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function computeCanonicalManifestDigest(
  entries: readonly AuditManifestFileEntry[],
): Promise<string> {
  const canonical = entries
    .map((entry) => {
      const normalizedPath = normalizeManifestPath(entry.path);
      if (!isSafeManifestPath(normalizedPath)) {
        throw new Error(`Unsafe manifest path rejected: ${entry.path}`);
      }
      return {
        path: normalizedPath,
        bytes: Number(entry.bytes),
        sha256: String(entry.sha256).toLowerCase(),
      };
    })
    .sort((a, b) => compareUtf16(a.path, b.path))
    .map((e) => `${e.path}\t${e.bytes}\t${e.sha256}`)
    .join("\n");
  return sha256Hex(canonical);
}

function escapeJsonForScript(json: string): string {
  return json
    .replace(/&/g, "\\u0026")
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function buildVerifyAuditPackHtml(manifestJson: string): string {
  const safeEmbedded = escapeJsonForScript(manifestJson);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none';">
  <title>Offline SHA-256 Audit Pack Verifier</title>
  <style>
    :root {
      color-scheme: light;
      --paper: #F5F3EC;
      --sheet: #FCFBF8;
      --rule: #D6D0C4;
      --rule-strong: #857E72;
      --ink: #171614;
      --muted: #59554D;
      --accent: #123552;
      --brass: #784E0D;
      --pass: #145339;
      --pass-bg: #E7F2EC;
      --pass-bd: #B2D4C2;
      --fail: #991B2B;
      --fail-bg: #FCEBED;
      --fail-bd: #EAB8BF;
      --warn: #7C4806;
      --warn-bg: #FBF1DF;
      --warn-bd: #E5C48D;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 28px 18px 48px;
      background: var(--paper);
      color: var(--ink);
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      line-height: 1.5;
    }
    main {
      max-width: 960px;
      margin: 0 auto;
      background: var(--sheet);
      border: 1px solid var(--rule);
      border-radius: 4px;
      padding: 28px;
    }
    .kicker {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--brass);
      font-weight: 700;
      margin: 0;
    }
    h1 {
      font-family: Georgia, Cambria, serif;
      font-weight: 500;
      font-size: 28px;
      line-height: 1.15;
      margin: 8px 0 10px;
    }
    p.lead { color: var(--muted); font-size: 14px; margin: 0 0 18px; }
    .meta {
      display: flex;
      flex-wrap: wrap;
      gap: 10px 20px;
      padding: 12px 14px;
      border: 1px solid var(--rule);
      background: var(--paper);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11px;
      margin-bottom: 18px;
      word-break: break-all;
    }
    .dropzone {
      border: 2px dashed var(--rule-strong);
      border-radius: 4px;
      padding: 24px 18px;
      text-align: center;
      background: var(--paper);
      cursor: pointer;
      margin-bottom: 16px;
    }
    .dropzone.drag { border-color: var(--accent); background: #E5ECF2; }
    .dropzone p { margin: 0 0 10px; font-size: 13px; }
    .btn {
      display: inline-block;
      padding: 8px 14px;
      border-radius: 3px;
      border: 1px solid var(--ink);
      background: var(--ink);
      color: #FFFFFF;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-ghost {
      background: var(--sheet);
      color: var(--ink);
      border-color: var(--rule-strong);
      margin-left: 8px;
    }
    input[type="file"] { display: none; }
    .banner {
      display: none;
      padding: 12px 14px;
      border-radius: 3px;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 16px;
      border: 1px solid transparent;
    }
    .banner.show { display: block; }
    .banner.pass { background: var(--pass-bg); border-color: var(--pass-bd); color: var(--pass); }
    .banner.fail { background: var(--fail-bg); border-color: var(--fail-bd); color: var(--fail); }
    .banner.warn { background: var(--warn-bg); border-color: var(--warn-bd); color: var(--warn); }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; min-width: 680px; }
    th, td { border-bottom: 1px solid var(--rule); padding: 9px 8px; text-align: left; vertical-align: top; }
    th {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted);
      background: var(--paper);
    }
    code.hash { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; word-break: break-all; }
    .pill {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 2px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10px;
      font-weight: 700;
      border: 1px solid var(--rule);
      white-space: nowrap;
    }
    .pill.match { background: var(--pass-bg); border-color: var(--pass-bd); color: var(--pass); }
    .pill.mismatch { background: var(--fail-bg); border-color: var(--fail-bd); color: var(--fail); }
    .pill.pending { background: var(--warn-bg); border-color: var(--warn-bd); color: var(--warn); }
    .pill.extra { background: var(--warn-bg); border-color: var(--warn-bd); color: var(--warn); }
    footer {
      margin-top: 20px;
      padding-top: 14px;
      border-top: 1px solid var(--rule);
      font-size: 11px;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <main>
    <p class="kicker">Zero-Network Offline Verifier · Web Crypto SHA-256</p>
    <h1>Audit Pack Integrity Verifier</h1>
    <p class="lead">
      Turn Wi-Fi off and verify every extracted file locally in your browser via native
      <code>crypto.subtle.digest("SHA-256")</code>. Zero network requests leave this file.
    </p>

    <div class="meta" id="manifest-meta"></div>

    <div class="dropzone" id="dropzone" tabindex="0" role="region" aria-label="Drop extracted audit pack files here">
      <p><strong>Drop extracted ZIP files here</strong> (or include <code>AUDIT_MANIFEST.sha256.json</code> to load an external manifest).</p>
      <label class="btn" for="file-input">Select Extracted Files</label>
      <input id="file-input" type="file" multiple>
      <label class="btn btn-ghost" for="dir-input">Select Extracted Folder</label>
      <input id="dir-input" type="file" webkitdirectory multiple>
      <button type="button" class="btn btn-ghost" id="reset-btn">Reset Results</button>
    </div>

    <div id="status-banner" class="banner" role="status" aria-live="polite"></div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th style="width: 24%;">File Path</th>
            <th style="width: 10%;">Bytes</th>
            <th style="width: 12%;">Status</th>
            <th style="width: 27%;">Expected SHA-256</th>
            <th style="width: 27%;">Observed SHA-256</th>
          </tr>
        </thead>
        <tbody id="results-body"></tbody>
      </table>
    </div>

    <footer>
      Verification executes 100% locally in browser RAM under CSP
      <code>default-src 'none'; form-action 'none'; base-uri 'none'</code>.
      Tamper-evident hashing confirms byte integrity only; it does not constitute legal advice or a regulatory compliance verdict.
    </footer>
  </main>

  <script type="application/json" id="embedded-manifest">${safeEmbedded}</script>
  <script>
    (function () {
      "use strict";
      var manifestEl = document.getElementById("embedded-manifest");
      var metaEl = document.getElementById("manifest-meta");
      var bodyEl = document.getElementById("results-body");
      var bannerEl = document.getElementById("status-banner");
      var dropzone = document.getElementById("dropzone");
      var fileInput = document.getElementById("file-input");
      var dirInput = document.getElementById("dir-input");
      var resetBtn = document.getElementById("reset-btn");

      var manifest = { schema: "unknown", algorithm: "SHA-256", generatedAt: "", manifestDigest: "", files: [] };
      var rootDigestMatch = false;
      var rootDigestObserved = "";
      var manifestError = "";

      function normPath(p) {
        return String(p || "").replace(/\\\\/g, "/");
      }

      function cmpUtf16(a, b) {
        return a < b ? -1 : a > b ? 1 : 0;
      }

      function isSafePath(p) {
        var np = normPath(p);
        if (!np || /[\\r\\n\\0]/.test(np)) return false;
        if (np.charAt(0) === "/" || /^[A-Za-z]:/.test(np)) return false;
        var segs = np.split("/");
        for (var i = 0; i < segs.length; i++) {
          if (!segs[i] || segs[i] === "." || segs[i] === "..") return false;
        }
        return true;
      }

      function normBase(p) {
        var parts = normPath(p).split("/");
        return parts[parts.length - 1];
      }

      function hexFromBuffer(buf) {
        var bytes = new Uint8Array(buf);
        var out = "";
        for (var i = 0; i < bytes.length; i++) {
          out += bytes[i].toString(16).padStart(2, "0");
        }
        return out;
      }

      function showBanner(kind, text) {
        bannerEl.className = "banner show " + kind;
        bannerEl.textContent = text;
      }

      function validateManifestEntries(raw) {
        var list = Array.isArray(raw && raw.files) ? raw.files : [];
        var seen = new Set();
        var clean = [];
        for (var i = 0; i < list.length; i++) {
          var item = list[i];
          if (!item || typeof item.path !== "string" || !isSafePath(item.path)) {
            return { ok: false, error: "Unsafe or invalid path detected in manifest.", entries: [] };
          }
          var np = normPath(item.path);
          if (seen.has(np)) {
            return { ok: false, error: "Duplicate manifest path detected: " + np, entries: [] };
          }
          seen.add(np);
          clean.push({
            path: np,
            bytes: Number(item.bytes),
            sha256: String(item.sha256 || "").toLowerCase()
          });
        }
        clean.sort(function (a, b) { return cmpUtf16(a.path, b.path); });
        return { ok: true, error: "", entries: clean };
      }

      async function verifyRootDigest(targetManifest) {
        manifestError = "";
        rootDigestMatch = false;
        rootDigestObserved = "";
        var check = validateManifestEntries(targetManifest);
        if (!check.ok) {
          manifestError = check.error;
          return;
        }
        if (!window.crypto || !window.crypto.subtle) {
          manifestError = "Web Crypto API (crypto.subtle) is unavailable in this browser.";
          return;
        }
        var canonical = check.entries
          .map(function (e) { return e.path + "\\t" + e.bytes + "\\t" + e.sha256; })
          .join("\\n");
        var encoded = new TextEncoder().encode(canonical);
        var buf = await window.crypto.subtle.digest("SHA-256", encoded);
        rootDigestObserved = hexFromBuffer(buf);
        var expectedRoot = String(targetManifest.manifestDigest || "").toLowerCase();
        rootDigestMatch = Boolean(expectedRoot) && rootDigestObserved === expectedRoot;
        if (!rootDigestMatch) {
          manifestError = "Canonical root manifest digest mismatch.";
        }
      }

      try {
        manifest = JSON.parse(manifestEl.textContent || "{}");
      } catch (e) {
        manifestError = "Embedded manifest JSON could not be parsed.";
      }

      var fileState = new Map();
      var hasRelPaths = false;

      function renderMeta() {
        metaEl.textContent = "";
        var items = [
          "Schema: " + (manifest.schema || "unknown"),
          "Algorithm: " + (manifest.algorithm || "SHA-256"),
          "Generated: " + (manifest.generatedAt || "n/a"),
          "Files: " + ((manifest.files && manifest.files.length) || 0),
          "Root SHA-256: " + (manifest.manifestDigest || "missing")
        ];
        if (manifest.synthetic) items.push("SYNTHETIC SPECIMEN");
        for (var i = 0; i < items.length; i++) {
          var span = document.createElement("span");
          span.textContent = items[i];
          metaEl.appendChild(span);
        }
      }

      function makeCell(text, isHash) {
        var td = document.createElement("td");
        if (isHash) {
          var c = document.createElement("code");
          c.className = "hash";
          c.textContent = text;
          td.appendChild(c);
        } else {
          td.textContent = text;
        }
        return td;
      }

      function makeStatusCell(cls, label) {
        var td = document.createElement("td");
        var span = document.createElement("span");
        span.className = "pill " + cls;
        span.textContent = label;
        td.appendChild(span);
        return td;
      }

      function renderTable() {
        bodyEl.textContent = "";
        var check = validateManifestEntries(manifest);
        var entries = check.ok ? check.entries : [];
        var matched = 0;
        var mismatched = 0;
        var missing = 0;
        var usedKeys = new Set();

        for (var i = 0; i < entries.length; i++) {
          var entry = entries[i];
          var relKey = entry.path;
          var baseKey = normBase(entry.path);
          var hit = null;

          if (fileState.has(relKey)) {
            hit = fileState.get(relKey);
            usedKeys.add(relKey);
          } else if (!hasRelPaths) {
            fileState.forEach(function (val, key) {
              if (!hit && normBase(key) === baseKey && !usedKeys.has(key)) {
                hit = val;
                usedKeys.add(key);
              }
            });
          }

          var tr = document.createElement("tr");
          tr.appendChild(makeCell(entry.path, false));

          if (!hit) {
            missing++;
            tr.appendChild(makeCell(String(entry.bytes), false));
            tr.appendChild(makeStatusCell("pending", "MISSING"));
            tr.appendChild(makeCell(entry.sha256, true));
            tr.appendChild(makeCell("Drop file to verify", false));
          } else {
            var sizeOk = Number(hit.bytes) === Number(entry.bytes);
            var hashOk = hit.hash === entry.sha256;
            tr.appendChild(makeCell(String(hit.bytes) + (sizeOk ? "" : " (exp " + entry.bytes + ")"), false));
            if (sizeOk && hashOk) {
              matched++;
              tr.appendChild(makeStatusCell("match", "MATCH"));
            } else {
              mismatched++;
              tr.appendChild(makeStatusCell("mismatch", sizeOk ? "HASH MISMATCH" : "SIZE MISMATCH"));
            }
            tr.appendChild(makeCell(entry.sha256, true));
            tr.appendChild(makeCell(hit.hash, true));
          }
          bodyEl.appendChild(tr);
        }

        var extraCount = 0;
        fileState.forEach(function (val, key) {
          if (usedKeys.has(key)) return;
          var bn = normBase(key);
          if (bn === "AUDIT_MANIFEST.sha256.json" || bn === "VERIFY_AUDIT_PACK.html") {
            return;
          }
          extraCount++;
          var tr = document.createElement("tr");
          tr.appendChild(makeCell(key, false));
          tr.appendChild(makeCell(String(val.bytes), false));
          tr.appendChild(makeStatusCell("extra", "EXTRA"));
          tr.appendChild(makeCell("Not listed in manifest", false));
          tr.appendChild(makeCell(val.hash, true));
          bodyEl.appendChild(tr);
        });

        if (manifestError) {
          showBanner("fail", "INTEGRITY FAILURE: " + manifestError);
        } else if (fileState.size === 0) {
          bannerEl.className = "banner";
          bannerEl.textContent = "";
        } else if (mismatched > 0) {
          showBanner("fail", "INTEGRITY FAILURE: " + mismatched + " file hash/size mismatch(es) detected.");
        } else if (missing === 0 && extraCount === 0 && rootDigestMatch && matched === entries.length && entries.length > 0) {
          showBanner("pass", "VERIFIED GREEN: All " + matched + "/" + entries.length + " files match SHA-256, byte size, and canonical root manifest digest (0 extra).");
        } else if (missing === 0 && extraCount > 0 && rootDigestMatch) {
          showBanner("warn", "AMBER WARNING: All " + matched + " manifest files match, but " + extraCount + " unexpected EXTRA file(s) present.");
        } else {
          showBanner("warn", "INCOMPLETE CHECK: " + matched + " matched, " + missing + " missing, " + mismatched + " mismatched, " + extraCount + " extra.");
        }
      }

      async function handleFiles(fileList) {
        if (!window.crypto || !window.crypto.subtle) {
          showBanner("fail", "Web Crypto API (crypto.subtle) is unavailable in this browser context.");
          return;
        }
        var files = Array.prototype.slice.call(fileList || []);
        for (var i = 0; i < files.length; i++) {
          if (files[i].webkitRelativePath && files[i].webkitRelativePath.indexOf("/") !== -1) {
            hasRelPaths = true;
          }
        }
        for (var j = 0; j < files.length; j++) {
          var f = files[j];
          var relKey = f.webkitRelativePath
            ? normPath(f.webkitRelativePath).replace(/^[^/]+\\//, "")
            : normPath(f.name);
          if (!isSafePath(relKey)) {
            showBanner("fail", "Rejected unsafe file path: " + relKey);
            continue;
          }
          if (normBase(f.name) === "AUDIT_MANIFEST.sha256.json") {
            try {
              var loaded = JSON.parse(await f.text());
              manifest = loaded;
              await verifyRootDigest(manifest);
              renderMeta();
            } catch (e) {
              manifestError = "Selected AUDIT_MANIFEST.sha256.json could not be parsed.";
              rootDigestMatch = false;
            }
            continue;
          }
          var buf = await f.arrayBuffer();
          var digest = await window.crypto.subtle.digest("SHA-256", buf);
          fileState.set(relKey, { hash: hexFromBuffer(digest), bytes: f.size });
        }
        renderTable();
      }

      fileInput.addEventListener("change", function (e) {
        void handleFiles(e.target.files);
        fileInput.value = "";
      });
      dirInput.addEventListener("change", function (e) {
        void handleFiles(e.target.files);
        dirInput.value = "";
      });

      resetBtn.addEventListener("click", function () {
        fileState.clear();
        hasRelPaths = false;
        renderTable();
      });

      dropzone.addEventListener("dragover", function (e) {
        e.preventDefault();
        dropzone.classList.add("drag");
      });
      dropzone.addEventListener("dragleave", function () {
        dropzone.classList.remove("drag");
      });
      dropzone.addEventListener("drop", function (e) {
        e.preventDefault();
        dropzone.classList.remove("drag");
        if (e.dataTransfer && e.dataTransfer.files) {
          void handleFiles(e.dataTransfer.files);
        }
      });

      renderMeta();
      void verifyRootDigest(manifest).then(renderTable);
    })();
  </script>
</body>
</html>`;
}

export async function downloadSyntheticSpecimenZip(): Promise<SpecimenDownloadResult> {
  const { default: JSZip } = await import("jszip");
  const encoder = new TextEncoder();

  const dataFiles: Array<{ path: string; content: string }> = [
    {
      path: "eudr/synthetic_eudr_5_plots.geojson",
      content: JSON.stringify(SYNTHETIC_EUDR_SPECIMEN_GEOJSON, null, 2),
    },
    {
      path: "ppwr/synthetic_ppwr_annex_vii_sku_01.json",
      content: JSON.stringify(SYNTHETIC_PPWR_SKU_01, null, 2),
    },
    {
      path: "ppwr/synthetic_ppwr_annex_vii_sku_02.json",
      content: JSON.stringify(SYNTHETIC_PPWR_SKU_02, null, 2),
    },
    {
      path: "README_SPECIMEN.txt",
      content: SYNTHETIC_README_TXT,
    },
  ];

  const manifestEntries: AuditManifestFileEntry[] = [];
  for (const file of dataFiles) {
    const normalizedPath = normalizeManifestPath(file.path);
    if (!isSafeManifestPath(normalizedPath)) {
      throw new Error(`Unsafe specimen path: ${file.path}`);
    }
    const encoded = encoder.encode(file.content);
    const hash = await sha256Hex(encoded);
    manifestEntries.push({
      path: normalizedPath,
      bytes: encoded.byteLength,
      sha256: hash,
    });
  }
  manifestEntries.sort((a, b) => compareUtf16(a.path, b.path));
  const manifestDigest = await computeCanonicalManifestDigest(manifestEntries);

  const manifest: AuditManifest = {
    schema: "cronvis-audit-manifest-v1",
    synthetic: true,
    algorithm: "SHA-256",
    generatedAt: new Date().toISOString(),
    notice: "SYNTHETIC SPECIMEN - ZERO PROPRIETARY SOURCE CODE",
    manifestDigest,
    files: manifestEntries,
  };

  const manifestJson = JSON.stringify(manifest, null, 2);
  const manifestSha256 = await sha256Hex(manifestJson);
  const verifierHtml = buildVerifyAuditPackHtml(manifestJson);

  const zip = new JSZip();
  for (const file of dataFiles) {
    zip.file(file.path, file.content);
  }
  zip.file("AUDIT_MANIFEST.sha256.json", manifestJson);
  zip.file("VERIFY_AUDIT_PACK.html", verifierHtml);

  const blob = await zip.generateAsync({ type: "blob" });
  const filename = "cronvis-synthetic-audit-specimen-v1.zip";

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return {
    filename,
    fileCount: dataFiles.length + 2,
    manifestSha256,
  };
}
