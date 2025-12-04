// scripts/generate-missing-stubs.mjs
// Auto-generates minimal stub modules for missing local imports.
//
// It looks for imports like "@/foo/bar", "./x", "../y",
// resolves them against the project root, and if there is
// no matching .ts/.tsx/.js/.jsx file, it creates a stub.
//
// It NEVER overwrites existing files.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const CODE_EXTS = [".ts", ".tsx", ".js", ".jsx"];
const IGNORE_DIRS = new Set(["node_modules", ".next", ".git", "dist", "out", "coverage"]);

function walkFiles(dir, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      walkFiles(fullPath, files);
    } else {
      const ext = path.extname(entry.name);
      if (CODE_EXTS.includes(ext)) {
        files.push(fullPath);
      }
    }
  }

  return files;
}

function isAssetPath(spec) {
  return /\.(css|scss|sass|less|json|png|jpe?g|gif|webp|svg|ico|mp3|mp4|webm)$/i.test(spec);
}

function parseImportClause(clause) {
  clause = clause.trim();
  const result = {
    defaultNames: [],
    namedNames: [],
    namespaceNames: []
  };

  if (!clause) return result;

  // Side-effect only imports (import "x";) are handled before this
  if (clause.startsWith("*")) {
    // * as NS
    const match = clause.match(/\*\s+as\s+([A-Za-z0-9_$]+)/);
    if (match) {
      result.namespaceNames.push(match[1]);
    }
    return result;
  }

  // Default only or default + named
  // e.g. Foo
  // e.g. Foo, { A, B as C }
  const hasBraces = clause.includes("{");
  if (!hasBraces) {
    // Default only
    const name = clause.split(/\s+/)[0].trim();
    if (name) result.defaultNames.push(name);
    return result;
  }

  // Possibly default + named
  const parts = clause.split(",");
  const first = parts[0].trim();
  if (first && !first.startsWith("{")) {
    const name = first.split(/\s+/)[0].trim();
    if (name) result.defaultNames.push(name);
  }

  const braceStart = clause.indexOf("{");
  const braceEnd = clause.lastIndexOf("}");
  if (braceStart !== -1 && braceEnd !== -1 && braceEnd > braceStart) {
    const inner = clause.slice(braceStart + 1, braceEnd);
    const namedParts = inner.split(",");
    for (const p of namedParts) {
      const part = p.trim();
      if (!part) continue;
      const [orig, alias] = part.split(/\s+as\s+/);
      const name = (alias || orig).trim();
      if (name) result.namedNames.push(name);
    }
  }

  return result;
}

function collectImports() {
  const files = walkFiles(projectRoot, []);
  const imports = [];

  const importRegex = /import\s+([^'"]+?)\s+from\s+['"]([^'"]+)['"]/g;
  const sideEffectImportRegex = /import\s+['"]([^'"]+)['"]/g;

  for (const file of files) {
    const src = fs.readFileSync(file, "utf8");

    // Proper imports
    let m;
    while ((m = importRegex.exec(src)) !== null) {
      const clause = m[1].trim();
      const spec = m[2].trim();
      if (!spec.startsWith("./") && !spec.startsWith("../") && !spec.startsWith("@/")) continue;
      if (isAssetPath(spec)) continue;

      const parsed = parseImportClause(clause);
      imports.push({
        filePath: file,
        specifier: spec,
        defaultNames: parsed.defaultNames,
        namedNames: parsed.namedNames,
        namespaceNames: parsed.namespaceNames
      });
    }

    // Side-effect imports with a specifier (import "./something.css";)
    let m2;
    while ((m2 = sideEffectImportRegex.exec(src)) !== null) {
      const spec = m2[1].trim();
      if (!spec.startsWith("./") && !spec.startsWith("../") && !spec.startsWith("@/")) continue;
      if (isAssetPath(spec)) continue;

      imports.push({
        filePath: file,
        specifier: spec,
        defaultNames: [],
        namedNames: [],
        namespaceNames: []
      });
    }
  }

  return imports;
}

function fileExistsWithAnyExt(basePath) {
  // If basePath itself exists as a file, we consider it present.
  if (fs.existsSync(basePath) && fs.statSync(basePath).isFile()) return true;

  for (const ext of CODE_EXTS) {
    const candidate = basePath + ext;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return true;
    }
  }

  // Directory + index.*
  if (fs.existsSync(basePath) && fs.statSync(basePath).isDirectory()) {
    for (const ext of CODE_EXTS) {
      const candidate = path.join(basePath, "index" + ext);
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return true;
      }
    }
  }

  return false;
}

function chooseExt(targetBase) {
  // Heuristic: components → TSX, everything else → TS
  if (targetBase.includes(`${path.sep}components${path.sep}`)) return ".tsx";
  return ".ts";
}

function resolveStubPath(fromFile, specifier) {
  let basePath;

  if (specifier.startsWith("@/")) {
    const rel = specifier.slice(2); // drop '@/'
    basePath = path.join(projectRoot, rel);
  } else {
    // relative ./ or ../
    const fromDir = path.dirname(fromFile);
    basePath = path.resolve(fromDir, specifier);
  }

  // If it already exists as something resolvable, we don't stub.
  if (fileExistsWithAnyExt(basePath)) {
    return null;
  }

  let ext = path.extname(basePath);
  let finalBase = basePath;

  if (ext && CODE_EXTS.includes(ext)) {
    // basePath already has an extension, keep it
  } else {
    // No extension → decide on TS vs TSX
    ext = chooseExt(basePath);
    finalBase = basePath;
  }

  // If path is a directory (or should be treated as one), create index file
  if (fs.existsSync(basePath) && fs.statSync(basePath).isDirectory()) {
    return path.join(basePath, "index" + ext);
  }

  // Otherwise, create the direct file
  return finalBase.endsWith(ext) ? finalBase : finalBase + ext;
}

function toIdentifier(name) {
  const cleaned = name.replace(/[^A-Za-z0-9_$]/g, "_");
  if (!cleaned) return "_stub";
  if (/^[0-9]/.test(cleaned)) return "_" + cleaned;
  return cleaned;
}

function generateStubContent(stubPath, moduleInfo) {
  const ext = path.extname(stubPath);
  const isTsx = ext === ".tsx";
  const allDefaultNames = Array.from(moduleInfo.defaultNames || []);
  const allNamedNames = Array.from(moduleInfo.namedNames || []);
  const allNamespaceNames = Array.from(moduleInfo.namespaceNames || []);

  if (isTsx) {
    let content = `// AUTO-GENERATED STUB for ${moduleInfo.specs.join(", ")}\n`;
    content += `// TODO: Replace with real implementation.\n\n`;
    content += `import React from "react";\n\n`;
    content += `const __stub: React.FC<any> = (_props) => null;\n\n`;
    const used = new Set();

    for (const n of allDefaultNames) {
      const id = toIdentifier(n);
      if (!used.has(id)) {
        content += `export const ${id} = __stub;\n`;
        used.add(id);
      }
    }

    for (const n of allNamedNames) {
      const id = toIdentifier(n);
      if (!used.has(id)) {
        content += `export const ${id} = __stub;\n`;
        used.add(id);
      }
    }

    for (const n of allNamespaceNames) {
      const id = toIdentifier(n);
      if (!used.has(id)) {
        content += `export const ${id} = {} as any;\n`;
        used.add(id);
      }
    }

    content += `\nexport default __stub;\n`;
    return content;
  } else {
    let content = `// AUTO-GENERATED STUB for ${moduleInfo.specs.join(", ")}\n`;
    content += `// TODO: Replace with real implementation.\n\n`;
    content += `const __stub = (..._args: any[]): any => null;\n\n`;
    const used = new Set();

    for (const n of allDefaultNames) {
      const id = toIdentifier(n);
      if (!used.has(id)) {
        content += `export const ${id} = __stub;\n`;
        used.add(id);
      }
    }

    for (const n of allNamedNames) {
      const id = toIdentifier(n);
      if (!used.has(id)) {
        content += `export const ${id} = __stub;\n`;
        used.add(id);
      }
    }

    for (const n of allNamespaceNames) {
      const id = toIdentifier(n);
      if (!used.has(id)) {
        content += `export const ${id} = {} as any;\n`;
        used.add(id);
      }
    }

    content += `\nexport default __stub;\n`;
    return content;
  }
}

function main() {
  console.log("Scanning project for missing local imports...");
  const imports = collectImports();

  const stubsByPath = new Map();

  for (const imp of imports) {
    const stubPath = resolveStubPath(imp.filePath, imp.specifier);
    if (!stubPath) continue; // module already exists or is external/asset

    let info = stubsByPath.get(stubPath);
    if (!info) {
      info = {
        specs: new Set(),
        defaultNames: new Set(),
        namedNames: new Set(),
        namespaceNames: new Set()
      };
      stubsByPath.set(stubPath, info);
    }
    info.specs.add(imp.specifier);
    for (const n of imp.defaultNames) info.defaultNames.add(n);
    for (const n of imp.namedNames) info.namedNames.add(n);
    for (const n of imp.namespaceNames) info.namespaceNames.add(n);
  }

  if (stubsByPath.size === 0) {
    console.log("No missing local imports detected. Nothing to generate.");
    return;
  }

  console.log(`Generating ${stubsByPath.size} stub module(s)...`);

  for (const [stubPath, info] of stubsByPath.entries()) {
    if (fs.existsSync(stubPath)) {
      // Shouldn't happen due to earlier checks, but be extra safe.
      console.log(`Skipping existing file: ${path.relative(projectRoot, stubPath)}`);
      continue;
    }

    const dir = path.dirname(stubPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const moduleInfo = {
      specs: Array.from(info.specs),
      defaultNames: Array.from(info.defaultNames),
      namedNames: Array.from(info.namedNames),
      namespaceNames: Array.from(info.namespaceNames)
    };

    const content = generateStubContent(stubPath, moduleInfo);
    fs.writeFileSync(stubPath, content, "utf8");
    console.log(`  ▸ Created stub: ${path.relative(projectRoot, stubPath)}`);
  }

  console.log("Done. Re-run `npm run build` to see remaining issues.");
}

main();
