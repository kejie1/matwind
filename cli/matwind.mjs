#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const VERSION = JSON.parse(fs.readFileSync(new URL("./package.json", import.meta.url), "utf8")).version;

const GITHUB_REPO = "kejie1/matwind";

/** Git ref this CLI copies from. A release tag, so older publishes do not follow main. */
export function sourceRef(env = process.env) {
  const ref = typeof env.MATWIND_REF === "string" ? env.MATWIND_REF.trim() : "";
  return ref || `v${VERSION}`;
}

export function sourceBase(env = process.env) {
  return `https://raw.githubusercontent.com/${GITHUB_REPO}/${sourceRef(env)}`;
}

function missingTagError(ref) {
  return (
    `matwind ${VERSION} could not find git tag ${ref} on https://github.com/${GITHUB_REPO}. ` +
    `Component source is pinned to that tag so this CLI does not follow main. ` +
    `Push it before publishing: git tag ${ref} && git push origin ${ref}. ` +
    `Set MATWIND_ROOT to a local checkout, or MATWIND_REF to a branch or tag that exists.`
  );
}

const cache = new Map();

export async function readSrc(rel) {
  const root = process.env.MATWIND_ROOT;
  const key = root ? `file:${root}:${rel}` : `git:${sourceRef()}:${rel}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const text = root ? fs.readFileSync(path.join(root, ...rel.split("/")), "utf8") : await fetchPinned(rel);
  cache.set(key, text);
  return text;
}

async function fetchPinned(rel) {
  const base = sourceBase();
  const url = `${base}/${rel}`;
  const res = await fetchUrl(url, rel);
  if (res.ok) return await res.text();
  if (res.status !== 404) {
    await drain(res);
    throw new Error(`fetch ${rel}: ${res.status} (${url})`);
  }
  await drain(res);

  const ref = sourceRef();
  const probeUrl = `${base}/package.json`;
  if (probeUrl !== url) {
    const probe = await fetchUrl(probeUrl, "package.json");
    if (probe.ok) {
      await drain(probe);
      throw new Error(`fetch ${rel}: 404 (${url})`);
    }
    const probeStatus = probe.status;
    await drain(probe);
    if (probeStatus !== 404) throw new Error(`fetch ${rel}: 404 (${url}); tag check returned ${probeStatus}`);
  }
  throw new Error(missingTagError(ref));
}

async function fetchUrl(url, rel) {
  try {
    return await fetch(url);
  } catch (err) {
    throw new Error(`fetch ${rel}: ${err.message ?? err} (${url})`);
  }
}

async function drain(res) {
  try {
    await res.arrayBuffer();
  } catch {
    /* already consumed or closed */
  }
}

function parseCatalog(src) {
  const skip = new Set();
  const files = new Map();
  for (const m of src.matchAll(/\{ id: "([^"]+)", title: "[^"]+", (skip: true|file: "([^"]+)") \}/g)) {
    if (m[2] === "skip: true") skip.add(m[1]);
    else files.set(m[1], m[3]);
  }
  return { skip, files };
}

async function loadMaybe(rel) {
  if (path.posix.extname(rel)) {
    try {
      return { file: rel, text: await readSrc(rel) };
    } catch {
      return null;
    }
  }
  for (const ext of [".tsx", ".ts"]) {
    try {
      const file = rel + ext;
      return { file, text: await readSrc(file) };
    } catch {
      /* next */
    }
  }
  return null;
}

async function walk(startFile) {
  const out = new Map();
  const queue = [startFile];
  while (queue.length) {
    const file = queue.pop();
    if (out.has(file)) continue;
    const loaded = await loadMaybe(file);
    if (!loaded) throw new Error(`missing ${file}`);
    out.set(loaded.file, loaded.text);
    const dir = path.posix.dirname(loaded.file);
    for (const m of loaded.text.matchAll(/from ["'](\.\.?\/[^"']+)["']/g)) {
      const next = path.posix.normalize(path.posix.join(dir, m[1]));
      if (!next.startsWith("src/")) continue;
      queue.push(next);
    }
  }
  return out;
}

/** Line endings differ between editors and git autocrlf; do not treat that as an edit. */
function sameText(a, b) {
  return a === b || a.replace(/\r\n/g, "\n") === b.replace(/\r\n/g, "\n");
}

const ADD_USAGE = "usage: matwind add <component>... [--overwrite|-o] [--dry-run]";

/** Split `matwind add` arguments into component ids and flags. Unknown flags throw. */
export function parseAddArgs(args) {
  const ids = [];
  const opts = { overwrite: false, dryRun: false };
  for (const arg of args) {
    if (arg === "--overwrite" || arg === "-o") opts.overwrite = true;
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg.startsWith("-")) throw new Error(`unknown option: ${arg}\n${ADD_USAGE}`);
    else ids.push(arg);
  }
  return { ids, ...opts };
}

/**
 * Copy catalog ids into cwd. Same function for CLI add and MCP.
 * Existing files are never replaced unless `overwrite` is set. `dryRun` writes nothing.
 */
export async function add(ids, { cwd = process.cwd(), log = console.log, overwrite = false, dryRun = false } = {}) {
  const names = ids.map((id) => String(id).trim().toLowerCase()).filter(Boolean);
  if (!names.length) throw new Error(ADD_USAGE);
  const { skip, files } = parseCatalog(await readSrc("src/catalog.ts"));
  const unknown = [];
  const starts = [];
  for (const id of names) {
    if (skip.has(id)) throw new Error(`${id} is out of scope`);
    const file = files.get(id);
    if (!file) unknown.push(id);
    else starts.push({ id, file: `src/components/${file}` });
  }
  if (unknown.length) {
    throw new Error(`unknown: ${unknown.join(", ")}\ntry: ${[...files.keys()].sort().join(", ")}`);
  }
  const created = [];
  const updated = [];
  const skipped = [];
  const unchanged = [];
  const bundle = new Map();
  for (const s of starts) {
    for (const [file, text] of await walk(s.file)) bundle.set(file, text);
  }
  if (!bundle.has("src/material.css")) {
    bundle.set("src/material.css", await readSrc("src/material.css"));
  }
  for (const [file, text] of bundle) {
    const dest = path.join(cwd, ...file.split("/"));
    const exists = fs.existsSync(dest);
    if (exists && sameText(fs.readFileSync(dest, "utf8"), text)) {
      unchanged.push(file);
      continue;
    }
    if (exists && !overwrite) {
      skipped.push(file);
      continue;
    }
    if (!dryRun) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, text);
    }
    (exists ? updated : created).push(file);
  }
  const prefix = dryRun ? "would " : "";
  for (const f of created) log(`${prefix}create ${f}`);
  for (const f of updated) log(`${prefix}update ${f}`);
  for (const f of unchanged) log(`unchanged ${f}`);
  for (const f of skipped) log(`skipped ${f} (exists and differs)`);
  log(
    `${dryRun ? "dry run, nothing written: " : ""}${created.length} created, ${updated.length} updated, ` +
      `${skipped.length} skipped, ${unchanged.length} unchanged`,
  );
  if (skipped.length) {
    log(
      `WARNING: ${skipped.length} file(s) differ from matwind's version and were NOT overwritten, so your edits are safe:\n` +
        skipped.map((f) => `  ${f}`).join("\n") +
        "\nRerun with --overwrite (-o) to replace them.",
    );
  }
  if (!dryRun) {
    log('import "./src/material.css" from your CSS entry (once).');
    if ([...bundle.values()].some((text) => text.includes('from "tailwind-merge"'))) {
      log("npm install tailwind-merge");
    }
  }
  return { created, updated, skipped, unchanged, written: [...created, ...updated] };
}

// MCP stdio is one JSON-RPC message per line. Content-Length framing is LSP;
// Cursor and Claude Desktop never send it, so a server that waits for those
// headers never answers initialize.
const PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05", "2024-10-07"];
const MAX_MESSAGE = 10 * 1024 * 1024;

function negotiateProtocol(requested) {
  return typeof requested === "string" && PROTOCOL_VERSIONS.includes(requested) ? requested : PROTOCOL_VERSIONS[0];
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function fail(id, code, message) {
  const error = { code, message };
  if (id === undefined) send({ jsonrpc: "2.0", error });
  else send({ jsonrpc: "2.0", id, error });
}

function requestId(msg) {
  const id = msg?.id;
  if (typeof id === "string") return id;
  if (typeof id === "number" && Number.isInteger(id)) return id;
  return undefined;
}

const ADD_TOOL = {
  name: "add",
  description:
    "Copy matwind component source into the current project. Same as `npx matwind add button`. " +
    "Existing files that differ are skipped unless overwrite is true; tell the user which files were skipped. " +
    "Do not npm i @mui/material.",
  inputSchema: {
    type: "object",
    properties: {
      components: {
        type: "array",
        items: { type: "string" },
        description: "Catalog ids, e.g. button, dialog",
      },
      overwrite: {
        type: "boolean",
        description: "Replace existing files that differ from matwind's version. Default false: they are skipped, keeping local edits.",
      },
      dryRun: {
        type: "boolean",
        description: "Only report which files would be created, updated, skipped or unchanged. Writes nothing. Default false.",
      },
    },
    required: ["components"],
  },
};

let initialized = false;

async function onMcp(msg) {
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) {
    fail(undefined, -32600, "Invalid Request");
    return;
  }
  const method = msg.method;
  const id = requestId(msg);
  // Notifications (no id), including notifications/initialized and
  // notifications/cancelled, get no response. A reply desynchronizes the client.
  if (id === undefined) return;
  if (method === "initialize") {
    initialized = true;
    send({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: negotiateProtocol(msg.params?.protocolVersion),
        capabilities: { tools: {} },
        serverInfo: { name: "matwind", version: VERSION },
        instructions:
          "Copy Material 2 component source into this project with the add tool (same as `npx matwind add`). Do not install @mui/material.",
      },
    });
    return;
  }
  if (method === "ping") {
    send({ jsonrpc: "2.0", id, result: {} });
    return;
  }
  if (!initialized) {
    fail(id, -32002, "Server not initialized");
    return;
  }
  if (method === "tools/list") {
    send({ jsonrpc: "2.0", id, result: { tools: [ADD_TOOL] } });
    return;
  }
  if (method === "tools/call") {
    if (msg.params?.name !== "add") {
      fail(id, -32602, `Unknown tool: ${msg.params?.name ?? ""}`);
      return;
    }
    const args = msg.params?.arguments;
    const raw = args?.components;
    const names = Array.isArray(raw) ? raw : raw ? [raw] : [];
    try {
      const lines = [];
      await add(names, {
        overwrite: args?.overwrite === true,
        dryRun: args?.dryRun === true,
        log(line) {
          lines.push(line);
        },
      });
      // add() logs created/updated/unchanged/skipped lines with a summary and,
      // unless dry-run, the material.css import and `npm install tailwind-merge` reminders.
      const text = lines.join("\n");
      send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text }] } });
    } catch (err) {
      send({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: String(err.message ?? err) }], isError: true },
      });
    }
    return;
  }
  fail(id, -32601, `Method not found: ${method}`);
}

export async function mcp() {
  let buf = Buffer.alloc(0);
  for await (const chunk of process.stdin) {
    buf = Buffer.concat([buf, Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)]);
    if (buf.length > MAX_MESSAGE) {
      process.stderr.write("matwind mcp: message exceeds 10MB\n");
      return;
    }
    for (;;) {
      const nl = buf.indexOf(0x0a);
      if (nl < 0) break;
      const line = buf.subarray(0, nl).toString("utf8").replace(/\r$/, "");
      buf = buf.subarray(nl + 1);
      if (!line.trim()) continue;
      let msg;
      try {
        msg = JSON.parse(line);
      } catch {
        // Omit id. The MCP SDK rejects JSON-RPC errors whose id is null.
        fail(undefined, -32700, "Parse error");
        continue;
      }
      try {
        await onMcp(msg);
      } catch (err) {
        const id = requestId(msg);
        if (id !== undefined) fail(id, -32603, String(err.message ?? err));
        else process.stderr.write(`${err.message ?? err}\n`);
      }
    }
  }
}

function usage() {
  console.error(`${ADD_USAGE}\n       matwind mcp`);
  process.exit(1);
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (cmd === "add") {
    let parsed;
    try {
      parsed = parseAddArgs(rest);
    } catch (err) {
      console.error(err.message ?? err);
      process.exit(1);
    }
    const { ids, ...opts } = parsed;
    await add(ids, opts);
  }
  else if (cmd === "mcp") await mcp();
  else usage();
}

const entry = process.argv[1] && path.resolve(process.argv[1]);
if (entry && import.meta.url === pathToFileURL(entry).href) {
  main().catch((err) => {
    console.error(err.message ?? err);
    process.exit(1);
  });
}
