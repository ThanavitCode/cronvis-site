import fs from "node:fs";
import path from "node:path";

if (process.platform !== "win32") {
  console.log("fix-win-export-segments: non-Windows platform, skipping.");
  process.exit(0);
}

const outDir = path.resolve(process.cwd(), "out");
if (!fs.existsSync(outDir)) {
  console.log("fix-win-export-segments: out/ not found, skipping.");
  process.exit(0);
}

let movedFiles = 0;
let removedDirs = 0;

function collectFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function walkAndFlatten(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const entryPath = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) {
      const parentDir = path.dirname(entryPath);
      const files = collectFiles(entryPath);
      for (const filePath of files) {
        const relParts = path.relative(entryPath, filePath).split(path.sep);
        const flatName = `${entry.name}.${relParts.join(".")}`;
        const destPath = path.join(parentDir, flatName);
        if (fs.existsSync(destPath)) {
          fs.rmSync(destPath, { force: true });
        }
        fs.renameSync(filePath, destPath);
        movedFiles += 1;
      }
      fs.rmSync(entryPath, { recursive: true, force: true });
      removedDirs += 1;
    } else {
      walkAndFlatten(entryPath);
    }
  }
}

walkAndFlatten(outDir);
console.log(
  `fix-win-export-segments: flattened ${movedFiles} segment file(s) across ${removedDirs} Windows __next.* dir(s).`,
);
