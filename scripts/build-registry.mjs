#!/usr/bin/env node
// Generates registry.json at the repo root from src/catalog.ts and the import
// graph of every component. The CLI (cli/matwind.mjs) reads that file from the
// release tag, so it must be committed. "npm run build" regenerates it and
// "npm run check" fails when the committed copy is stale.
//
//   node scripts/build-registry.mjs          write registry.json
//   node scripts/build-registry.mjs --check  exit 1 if registry.json is stale
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

export const REGISTRY_FILE = "registry.json";
export const REGISTRY_SCHEMA_VERSION = 1;
/** Copied with every component; components use its --md-* variables and classes. */
const ALWAYS = ["src/material.css"];
/** Every React + Tailwind app already has these; never report them as missing. */
const HOST_PACKAGES = new Set(["react", "react-dom"]);
const RESOLVE_EXTS = [".tsx", ".ts", ".jsx", ".js", ".mjs", ".css"];

const defaultRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const toPosix = (p) => p.split(path.sep).join("/");

function literal(node, where) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isArrayLiteralExpression(node)) return node.elements.map((e) => literal(e, where));
  if (ts.isObjectLiteralExpression(node)) {
    const out = {};
    for (const prop of node.properties) {
      if (!ts.isPropertyAssignment(prop)) throw new Error(where + ": only plain properties are supported in catalog entries");
      const key = ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name) ? prop.name.text : null;
      if (key == null) throw new Error(where + ": computed keys are not supported in catalog entries");
      out[key] = literal(prop.initializer, where);
    }
    return out;
  }
  if (ts.isAsExpression(node) || ts.isSatisfiesExpression?.(node) || ts.isParenthesizedExpression(node)) return literal(node.expression, where);
  throw new Error(where + ": catalog must be a literal (found " + ts.SyntaxKind[node.kind] + ")");
}

/** Reads `export const catalog = [...]` with the TypeScript parser (no regex). */
export function parseCatalogSource(text, fileName = "src/catalog.ts") {
  const sf = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  for (const stmt of sf.statements) {
    if (!ts.isVariableStatement(stmt)) continue;
    for (const decl of stmt.declarationList.declarations) {
      if (ts.isIdentifier(decl.name) && decl.name.text === "catalog" && decl.initializer) {
        const groups = literal(decl.initializer, fileName);
        if (!Array.isArray(groups)) throw new Error(fileName + ": catalog is not an array");
        return groups;
      }
    }
  }
  throw new Error(fileName + ": no `catalog` export found");
}

/** Module specifiers a file depends on: static/side-effect imports, export-from, dynamic import(), require(). */
export function importsOf(text, fileName) {
  if (fileName.endsWith(".css")) {
    const out = [];
    for (const m of text.matchAll(/@import\s+(?:url\()?\s*["']([^"']+)["']/g)) out.push({ spec: m[1], typeOnly: false });
    return out;
  }
  const kind = fileName.endsWith(".tsx") || fileName.endsWith(".jsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, kind);
  const out = [];
  const visit = (node) => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      out.push({ spec: node.moduleSpecifier.text, typeOnly: !!node.importClause?.isTypeOnly });
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      out.push({ spec: node.moduleSpecifier.text, typeOnly: !!node.isTypeOnly });
    } else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) {
      const e = node.moduleReference.expression;
      if (ts.isStringLiteral(e)) out.push({ spec: e.text, typeOnly: !!node.isTypeOnly });
    } else if (ts.isCallExpression(node)) {
      const arg = node.arguments[0];
      const isImport = node.expression.kind === ts.SyntaxKind.ImportKeyword;
      const isRequire = ts.isIdentifier(node.expression) && node.expression.text === "require";
      if ((isImport || isRequire) && arg && (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg))) {
        out.push({ spec: arg.text, typeOnly: false });
      }
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) {
      out.push({ spec: node.argument.literal.text, typeOnly: true });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}

/** "tailwind-merge/foo" -> "tailwind-merge", "@scope/pkg/x" -> "@scope/pkg" */
export function packageName(spec) {
  const parts = spec.split("/");
  return spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

function resolveRelative(root, fromFile, spec) {
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), spec));
  const candidates = [base];
  for (const ext of RESOLVE_EXTS) candidates.push(base + ext);
  for (const ext of RESOLVE_EXTS) candidates.push(base + "/index" + ext);
  for (const c of candidates) {
    const abs = path.join(root, ...c.split("/"));
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) return c;
  }
  throw new Error(fromFile + ": cannot resolve import " + JSON.stringify(spec));
}

/** Transitive closure of repo-relative files reachable from start, plus npm packages imported at runtime. */
export function closure(root, start) {
  const files = [];
  const seen = new Set();
  const npm = new Set();
  const queue = [start];
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    files.push(file);
    const text = fs.readFileSync(path.join(root, ...file.split("/")), "utf8");
    for (const { spec, typeOnly } of importsOf(text, file)) {
      if (spec.startsWith("./") || spec.startsWith("../")) {
        const next = resolveRelative(root, file, spec);
        if (!next.startsWith("src/")) throw new Error(file + ": import " + JSON.stringify(spec) + " leaves src/");
        queue.push(next);
      } else if (spec.startsWith("/") || spec.startsWith("@/") || spec.startsWith("~/") || spec.startsWith("#")) {
        // Aliases would break once copied into someone else's project.
        throw new Error(file + ": non-relative local import " + JSON.stringify(spec) + "; use a relative path");
      } else if (!spec.startsWith("node:") && !typeOnly) {
        const name = packageName(spec);
        if (!HOST_PACKAGES.has(name)) npm.add(name);
      }
    }
  }
  return { files, npm: [...npm].sort() };
}

export function buildRegistry(root = defaultRoot) {
  const catalogText = fs.readFileSync(path.join(root, "src", "catalog.ts"), "utf8");
  const groups = parseCatalogSource(catalogText);
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const versions = { ...pkg.devDependencies, ...pkg.dependencies };
  const items = [];
  const skipped = [];
  for (const g of groups) {
    for (const item of g.items ?? []) {
      if (item.skip) skipped.push(item.id);
      else if (!item.file) throw new Error("catalog item " + item.id + " has no file and no skip");
      else items.push({ ...item, group: g.id });
    }
  }
  const ids = new Set();
  for (const item of items) {
    if (ids.has(item.id)) throw new Error("duplicate catalog id " + item.id);
    ids.add(item.id);
  }
  // A file owned by a catalog id; several ids can share one file (badge/avatar).
  const ownerOf = new Map();
  for (const item of items) {
    const f = "src/components/" + item.file;
    if (!ownerOf.has(f)) ownerOf.set(f, item.id);
  }
  const components = items.map((item) => {
    const main = "src/components/" + item.file;
    const { files, npm } = closure(root, main);
    for (const f of ALWAYS) if (!files.includes(f)) files.push(f);
    files.splice(0, files.length, main, ...files.filter((f) => f !== main).sort());
    const registryDependencies = [];
    const sharedFiles = [];
    for (const f of files) {
      if (f === main) continue;
      const owner = ownerOf.get(f);
      if (owner) registryDependencies.push(owner);
      else sharedFiles.push(f);
    }
    const dependencies = {};
    for (const name of npm) dependencies[name] = versions[name] ?? "*";
    const entry = { id: item.id, title: item.title };
    if (typeof item.description === "string" && item.description) entry.description = item.description;
    Object.assign(entry, {
      group: item.group,
      file: main,
      files,
      registryDependencies: [...new Set(registryDependencies)].sort(),
      sharedFiles: sharedFiles.sort(),
      dependencies,
    });
    return entry;
  });
  return {
    $comment: "Generated by scripts/build-registry.mjs from src/catalog.ts. Do not edit by hand.",
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    name: "matwind",
    components,
    skipped: skipped.sort(),
  };
}

export function serializeRegistry(registry) {
  return JSON.stringify(registry, null, 2) + "\n";
}

/** Returns null when registry.json on disk matches the sources, else a reason. */
export function registryDrift(root = defaultRoot) {
  const want = serializeRegistry(buildRegistry(root));
  const file = path.join(root, REGISTRY_FILE);
  if (!fs.existsSync(file)) return REGISTRY_FILE + " is missing";
  const have = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  return have === want ? null : REGISTRY_FILE + " is stale";
}

const entry = process.argv[1] && path.resolve(process.argv[1]);
if (entry && import.meta.url === pathToFileURL(entry).href) {
  if (process.argv.includes("--check")) {
    const drift = registryDrift();
    if (drift) {
      console.error(drift + ". Run: node scripts/build-registry.mjs (or npm run build) and commit " + REGISTRY_FILE + ".");
      process.exit(1);
    }
    console.log(REGISTRY_FILE + " is up to date");
  } else {
    const reg = buildRegistry();
    fs.writeFileSync(path.join(defaultRoot, REGISTRY_FILE), serializeRegistry(reg));
    console.log("wrote " + REGISTRY_FILE + " (" + reg.components.length + " components)");
  }
}
