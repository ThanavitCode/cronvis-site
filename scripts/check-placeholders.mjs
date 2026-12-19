import fs from "node:fs";
import path from "node:path";

const warnOnly = process.argv.includes("--warn");
const targetPath = path.resolve(process.cwd(), "src", "config", "site.ts");

if (!fs.existsSync(targetPath)) {
  console.error(`Missing config file: ${targetPath}`);
  process.exit(1);
}

const content = fs.readFileSync(targetPath, "utf8");
const lines = content.split(/\r?\n/);

const patterns = [
  { label: "placeholder domain", regex: /yourdomain\.com/i },
  { label: "bracketed placeholder", regex: /\[YOUR\s+[^\]]+\]/i },
  { label: "placeholder handle", regex: /your-handle/i },
];

const findings = [];

lines.forEach((line, index) => {
  const trimmed = line.trim();
  if (trimmed.startsWith("*") || trimmed.startsWith("//") || trimmed.startsWith("/**")) {
    return;
  }
  if (trimmed.startsWith("return /")) {
    return;
  }
  for (const { label, regex } of patterns) {
    if (regex.test(line)) {
      findings.push({
        line: index + 1,
        label,
        text: trimmed,
      });
    }
  }
});

if (findings.length === 0) {
  console.log("OK: No placeholders found in src/config/site.ts.");
} else {
  console.log(`Found ${findings.length} placeholder(s) in src/config/site.ts:\n`);
  for (const item of findings) {
    console.log(`  Line ${item.line} (${item.label}): ${item.text}`);
  }

  console.log("\nChecklist before deploying:");
  console.log("  [ ] Set founderName to your real name or studio name");
  console.log("  [ ] Set email to your active B2B inbox");
  console.log("  [ ] Set domain to your deployed HTTPS URL");
  console.log("  [ ] Set bookingUrl to your live booking link (https://... or /#book)");
  console.log("  [ ] Set postalAddress and country for Imprint / Legal Notice");
  console.log("  [ ] Set legalEntity and governingJurisdiction in src/config/site.ts");
  console.log("  [ ] Optionally fill socials (github, linkedin, x)");
}

// Non-blocking deployment hygiene warnings
const codeLines = lines.filter((line) => {
  const trimmed = line.trim();
  return !(
    trimmed.startsWith("*") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/**") ||
    trimmed.startsWith("return /")
  );
});
const codeText = codeLines.join("\n");

function readStringField(fieldName) {
  const re = new RegExp(`^\\s*${fieldName}\\s*:\\s*(?:\\n\\s*)?["']([^"']*)["']`, "m");
  const match = codeText.match(re);
  return match ? match[1] : null;
}

const warnings = [];

// (a) All socials values empty
const socialsMatch = codeText.match(/\bsocials\s*:\s*\{([\s\S]*?)\}/);
if (socialsMatch) {
  const socialValues = [];
  for (const m of socialsMatch[1].matchAll(/^\s*[a-zA-Z0-9_]+\s*:\s*["']([^"']*)["']/gm)) {
    socialValues.push(m[1].trim());
  }
  if (socialValues.length > 0 && socialValues.every((v) => v.length === 0)) {
    warnings.push(
      "All `socials` entries in src/config/site.ts are empty. Recommend adding at least LinkedIn or GitHub for EU buyer trust.",
    );
  }
}

// (b) domain / bookingUrl HTTPS and trailing slash
const domainVal = readStringField("domain");
if (domainVal !== null) {
  if (!/^https:\/\//i.test(domainVal.trim())) {
    warnings.push(`siteConfig.domain ("${domainVal}") does not start with "https://".`);
  }
  if (domainVal.trim().endsWith("/")) {
    warnings.push(
      `siteConfig.domain ("${domainVal}") ends with "/". Remove the trailing slash so sitemap/canonical URLs stay normalized.`,
    );
  }
}

const bookingUrlVal = readStringField("bookingUrl");
if (bookingUrlVal !== null && !/^(\/|https:\/\/)/i.test(bookingUrlVal.trim())) {
  warnings.push(
    `siteConfig.bookingUrl ("${bookingUrlVal}") must start with "/" or "https://".`,
  );
}

// (c) email basic syntax
const emailVal = readStringField("email");
if (emailVal !== null && (!emailVal.includes("@") || !emailVal.includes("."))) {
  warnings.push(
    `siteConfig.email ("${emailVal}") appears invalid (missing "@" or ".").`,
  );
}

// (d) public/_headers presence
const headersPath = path.resolve(process.cwd(), "public", "_headers");
if (!fs.existsSync(headersPath)) {
  warnings.push(
    "public/_headers is missing. Cloudflare Pages security headers and /apple-icon, /opengraph-image Content-Type rules will not be deployed.",
  );
}

if (warnings.length > 0) {
  console.log("\nWarnings (non-blocking):");
  for (const warning of warnings) {
    console.log(`  - ${warning}`);
  }
}

if (findings.length === 0) {
  process.exit(0);
}
process.exit(warnOnly ? 0 : 1);
