// tools/auto-fix.js
// Node-based "fix pipeline" for your TS monorepo.
// Runs ESLint --fix, applies project-specific codemods, optionally tweaks tsconfig,
// then runs tsc --noEmit to show remaining errors.

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

function log(msg) {
  console.log(`[auto-fix] ${msg}`);
}

function run(cmd) {
  log(`Running: ${cmd}`);
  try {
    execSync(cmd, { stdio: "inherit" });
  } catch (err) {
    log(`Command failed (continuing): ${cmd}`);
  }
}

/**
 * Recursively walk a directory and return all file paths that match the filter
 */
function walkDir(dir, filterFn) {
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      // Skip some noise folders
      if (
        entry.name === "node_modules" ||
        entry.name === ".next" ||
        entry.name === "dist" ||
        entry.name === "coverage"
      ) {
        continue;
      }
      results.push(...walkDir(full, filterFn));
    } else {
      if (filterFn(full)) {
        results.push(full);
      }
    }
  }

  return results;
}

/**
 * Apply replacement patterns to all TS/TSX files
 *
 * patterns: Array<{ description: string, regex: RegExp, replace: string }>
 */
function applyPatterns(rootDir, patterns) {
  const files = walkDir(rootDir, (file) =>
    file.endsWith(".ts") || file.endsWith(".tsx")
  );

  log(`Scanning ${files.length} TS/TSX files for codemod patterns...`);

  let touchedFiles = 0;

  for (const filePath of files) {
    let source = fs.readFileSync(filePath, "utf8");
    let updated = source;
    let modified = false;

    for (const pattern of patterns) {
      const before = updated;
      updated = updated.replace(pattern.regex, pattern.replace);
      if (before !== updated) {
        modified = true;
        log(`  [${pattern.description}] ${filePath}`);
      }
    }

    if (modified) {
      fs.writeFileSync(filePath, updated, "utf8");
      touchedFiles++;
    }
  }

  log(`Codemods applied to ${touchedFiles} file(s).`);
}

/**
 * Optionally adjust tsconfig for triage:
 * - Temporarily exclude tests to reduce noise while refactoring.
 * - You can comment this out if you want tests included all the time.
 */
function patchTsconfig(tsconfigPath = "tsconfig.json") {
  if (!fs.existsSync(tsconfigPath)) {
    log(`No ${tsconfigPath} found, skipping tsconfig patch.`);
    return;
  }

  const raw = fs.readFileSync(tsconfigPath, "utf8");
  let json;
  try {
    json = JSON.parse(raw);
  } catch (e) {
    log(`Failed to parse ${tsconfigPath}, skipping patch.`);
    return;
  }

  const backupPath = tsconfigPath + ".auto-fix.bak";
  if (!fs.existsSync(backupPath)) {
    fs.writeFileSync(backupPath, raw, "utf8");
    log(`Backup created: ${backupPath}`);
  }

  json.exclude = json.exclude || [];
  const toAdd = ["tests", ".next"];

  for (const item of toAdd) {
    if (!json.exclude.includes(item)) {
      json.exclude.push(item);
    }
  }

  fs.writeFileSync(tsconfigPath, JSON.stringify(json, null, 2), "utf8");
  log(`Patched ${tsconfigPath} (exclude: ${json.exclude.join(", ")})`);
}

/**
 * Main pipeline:
 * 1) Patch tsconfig (optional triage)
 * 2) Apply codemod patterns
 * 3) Run ESLint --fix
 * 4) Run tsc --noEmit to see remaining errors
 */
function main() {
  const rootDir = process.cwd();
  log(`Project root: ${rootDir}`);

  // 1. Triage tsconfig (comment this out if you don't want tests excluded temporarily)
  patchTsconfig(path.join(rootDir, "tsconfig.json"));

  // 2. Codemods for recurring patterns
  const patterns = [
    {
      description: "Rename applyToneSoftener → applyToneSofteners",
      // Handles both imports and direct calls, without touching already-correct code
      regex: /\bapplyToneSoftener\b/g,
      replace: "applyToneSofteners",
    },
    // Example: Fix accidental mis-typed hook path for useVoiceNav (if you have that issue)
    // {
    //   description: "Fix old hooks/accessability path → hooks/accessibility",
    //   regex: /hooks\/accessability\//g,
    //   replace: "hooks/accessibility/",
    // },
    // You can add more entries here following the same structure.
  ];

  applyPatterns(rootDir, patterns);

  // 3. Run ESLint --fix
  // Adjust the path and extensions to match your project structure.
  run("npx eslint . --ext .ts,.tsx --fix");

  // 4. Run TypeScript to see what's left
  run("npx tsc --noEmit");
}

main();
