import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import {
  VERSION,
  add,
  detectPackageManager,
  getComponent,
  installCommand,
  listComponents,
  loadRegistry,
  missingDependencies,
  parseAddArgs,
  readSrc,
  resolveTargetDir,
  sourceBase,
  sourceRef,
} from "./matwind.mjs";
import { buildRegistry, importsOf, parseCatalogSource, registryDrift } from "../scripts/build-registry.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const cliPkg = JSON.parse(fs.readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const rootPkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
assert.equal(VERSION, cliPkg.version);
assert.equal(rootPkg.version, cliPkg.version);
assert.equal(sourceBase({}), `https://raw.githubusercontent.com/kejie1/matwind/v${VERSION}`);
assert.equal(sourceRef({ MATWIND_REF: "  " }), `v${VERSION}`);
assert.equal(sourceBase({ MATWIND_REF: "release/next" }), "https://raw.githubusercontent.com/kejie1/matwind/release/next");
assert.doesNotMatch(sourceBase({}), /\/main(?:\/|$)/);

process.env.MATWIND_ROOT = root;
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "matwind-add-"));
// An existing src/ makes auto-detect pick it, like a Vite app.
fs.mkdirSync(path.join(cwd, "src"));
const buttonRel = "src/components/button.tsx";
const buttonPath = path.join(cwd, ...buttonRel.split("/"));
const buttonSrc = fs.readFileSync(path.join(root, ...buttonRel.split("/")), "utf8");
const cnRel = "src/lib/cn.ts";
const cnPath = path.join(cwd, ...cnRel.split("/"));

// Fresh add creates every file.
const first = await add(["button"], { cwd, log() {} });
for (const file of [buttonRel, "src/components/ripple.tsx", cnRel, "src/lib/ripple.ts", "src/material.css"]) {
  assert.ok(first.created.includes(file), file);
  assert.ok(first.written.includes(file), file);
  assert.equal(fs.readFileSync(path.join(cwd, ...file.split("/")), "utf8"), fs.readFileSync(path.join(root, ...file.split("/")), "utf8"));
}
assert.deepEqual([first.updated, first.skipped, first.unchanged], [[], [], []]);

// Re-adding untouched files reports unchanged and writes nothing.
const lines = [];
const second = await add(["button"], { cwd, log: (line) => lines.push(line) });
assert.deepEqual(second.created, []);
assert.deepEqual(second.updated, []);
assert.deepEqual(second.skipped, []);
assert.deepEqual([...second.unchanged].sort(), [...first.created].sort());
assert.ok(lines.includes(`unchanged ${buttonRel}`));
assert.doesNotMatch(lines.join("\n"), /WARNING/);
// CRLF alone (git autocrlf) is not an edit.
fs.writeFileSync(buttonPath, buttonSrc.replace(/\r?\n/g, "\r\n"));
assert.deepEqual((await add(["button"], { cwd, log() {} })).unchanged.includes(buttonRel), true);

// A modified file survives without --overwrite, and a modified shared dependency too.
const edited = `${buttonSrc}\n// my local edit\n`;
fs.writeFileSync(buttonPath, edited);
const editedCn = `${fs.readFileSync(cnPath, "utf8")}\n// my cn edit\n`;
fs.writeFileSync(cnPath, editedCn);
const kept = [];
const guarded = await add(["button"], { cwd, log: (line) => kept.push(line) });
assert.deepEqual([...guarded.skipped].sort(), [buttonRel, cnRel].sort());
assert.deepEqual(guarded.written, []);
assert.equal(fs.readFileSync(buttonPath, "utf8"), edited);
assert.equal(fs.readFileSync(cnPath, "utf8"), editedCn);
assert.match(kept.join("\n"), /WARNING: 2 file\(s\)/);
assert.match(kept.join("\n"), /--overwrite/);
assert.ok(kept.includes(`skipped ${buttonRel} (exists and differs)`));

// --dry-run writes nothing, whatever it reports.
const dry = await add(["button"], { cwd, dryRun: true, overwrite: true, log() {} });
assert.deepEqual([...dry.updated].sort(), [buttonRel, cnRel].sort());
assert.equal(fs.readFileSync(buttonPath, "utf8"), edited);
assert.equal(fs.readFileSync(cnPath, "utf8"), editedCn);
const dryDir = fs.mkdtempSync(path.join(os.tmpdir(), "matwind-dry-"));
const dryLog = [];
const dryFresh = await add(["button"], { cwd: dryDir, dryRun: true, log: (l) => dryLog.push(l) });
assert.equal(dryFresh.configSaved, false);
assert.ok(dryLog.includes('would save target directory "." (auto-detected: no src/, using the project root) to matwind.json.'));
// No src/ here, so auto-detect targets the project root.
assert.ok(dryFresh.created.includes("components/button.tsx"));
assert.deepEqual(fs.readdirSync(dryDir), []);
fs.rmSync(dryDir, { recursive: true, force: true });

// --overwrite replaces the modified files.
const forced = await add(["button"], { cwd, overwrite: true, log() {} });
assert.deepEqual([...forced.updated].sort(), [buttonRel, cnRel].sort());
assert.deepEqual(forced.skipped, []);
assert.equal(fs.readFileSync(buttonPath, "utf8"), buttonSrc);
assert.equal(fs.readFileSync(cnPath, "utf8"), fs.readFileSync(path.join(root, ...cnRel.split("/")), "utf8"));

await assert.rejects(() => add(["nope"], { cwd, log() {} }), /unknown/);

// Argument parsing and the real CLI process.
assert.deepEqual(parseAddArgs(["button", "-o", "--dry-run", "dialog"]), { ids: ["button", "dialog"], overwrite: true, dryRun: true, install: false });
assert.deepEqual(parseAddArgs(["button", "--overwrite"]), { ids: ["button"], overwrite: true, dryRun: false, install: false });
assert.deepEqual(parseAddArgs(["button", "--dir", "app/ui", "--install"]), { ids: ["button"], overwrite: false, dryRun: false, install: true, dir: "app/ui" });
assert.deepEqual(parseAddArgs(["--dir=lib/x", "button"]).dir, "lib/x");
assert.throws(() => parseAddArgs(["button", "--dir"]), /--dir needs a path/);
assert.throws(() => parseAddArgs(["button", "--dir", "--install"]), /--dir needs a path/);
assert.throws(() => parseAddArgs(["button", "--force"]), /unknown option: --force/);
function runCli(args) {
  return spawnSync(process.execPath, [path.join(root, "cli/matwind.mjs"), ...args], {
    cwd,
    env: { ...process.env, MATWIND_ROOT: root },
    encoding: "utf8",
  });
}
fs.writeFileSync(buttonPath, edited);
const cliKeep = runCli(["add", "button"]);
assert.equal(cliKeep.status, 0, cliKeep.stderr);
assert.match(cliKeep.stdout, /skipped src\/components\/button\.tsx/);
assert.match(cliKeep.stdout, /WARNING/);
assert.equal(fs.readFileSync(buttonPath, "utf8"), edited);
const cliDry = runCli(["add", "button", "--dry-run", "-o"]);
assert.equal(cliDry.status, 0, cliDry.stderr);
assert.match(cliDry.stdout, /would update src\/components\/button\.tsx/);
assert.equal(fs.readFileSync(buttonPath, "utf8"), edited);
const cliForce = runCli(["add", "button", "-o"]);
assert.equal(cliForce.status, 0, cliForce.stderr);
assert.match(cliForce.stdout, /update src\/components\/button\.tsx/);
assert.equal(fs.readFileSync(buttonPath, "utf8"), buttonSrc);
fs.writeFileSync(buttonPath, edited);
const cliBad = runCli(["add", "button", "--forse"]);
assert.notEqual(cliBad.status, 0);
assert.match(cliBad.stderr, /unknown option: --forse/);
assert.match(cliBad.stderr, /usage: matwind add/);
assert.equal(fs.readFileSync(buttonPath, "utf8"), edited);
assert.notEqual(runCli(["add"]).status, 0);
fs.rmSync(cwd, { recursive: true, force: true });

const savedFetch = globalThis.fetch;
const savedRoot = process.env.MATWIND_ROOT;
const savedRef = process.env.MATWIND_REF;
try {
  delete process.env.MATWIND_ROOT;
  delete process.env.MATWIND_REF;
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    return new Response("missing", { status: 404 });
  };
  await assert.rejects(() => readSrc("src/__missing_tag_probe__.txt"), new RegExp(`could not find git tag v${VERSION.replaceAll(".", "\\.")}`));
  assert.deepEqual(calls, [
    `https://raw.githubusercontent.com/kejie1/matwind/v${VERSION}/src/__missing_tag_probe__.txt`,
    `https://raw.githubusercontent.com/kejie1/matwind/v${VERSION}/package.json`,
  ]);

  globalThis.fetch = async (url) => {
    if (String(url).endsWith("/package.json")) return new Response("{}", { status: 200 });
    return new Response("missing", { status: 404 });
  };
  await assert.rejects(() => readSrc("src/__missing_file_probe__.txt"), /fetch src\/__missing_file_probe__\.txt: 404/);

  process.env.MATWIND_REF = "feature/pin-test";
  globalThis.fetch = async (url) => {
    assert.equal(String(url), "https://raw.githubusercontent.com/kejie1/matwind/feature/pin-test/src/__ref_probe__.txt");
    return new Response("ref-body", { status: 200 });
  };
  assert.equal(await readSrc("src/__ref_probe__.txt"), "ref-body");
} finally {
  globalThis.fetch = savedFetch;
  process.env.MATWIND_ROOT = savedRoot;
  if (savedRef === undefined) delete process.env.MATWIND_REF;
  else process.env.MATWIND_REF = savedRef;
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function startMcp(dir) {
  const child = spawn(process.execPath, [path.join(root, "cli/matwind.mjs"), "mcp"], {
    cwd: dir,
    env: { ...process.env, MATWIND_ROOT: root },
    stdio: ["pipe", "pipe", "pipe"],
  });
  let buf = "";
  let stderr = "";
  let failed = null;
  const waiters = new Map();
  const unexpected = [];
  child.stderr.on("data", (chunk) => {
    stderr += chunk.toString("utf8");
  });
  child.stdin.on("error", () => {});
  child.on("error", (err) => fail(err));

  function fail(err) {
    if (failed) return;
    failed = err;
    for (const waiter of waiters.values()) waiter.reject(err);
    waiters.clear();
  }

  child.stdout.on("data", (chunk) => {
    const text = chunk.toString("utf8");
    if (text.includes("Content-Length") || text.includes("\r")) {
      fail(new Error(`stdout is not newline-delimited JSON-RPC: ${JSON.stringify(text)}`));
      return;
    }
    buf += text;
    for (;;) {
      const nl = buf.indexOf("\n");
      if (nl < 0) break;
      const line = buf.slice(0, nl);
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let msg;
      try {
        msg = JSON.parse(line);
      } catch (err) {
        fail(new Error(`stdout line is not JSON: ${line} (${err.message})`));
        return;
      }
      if (msg.id == null || !waiters.has(msg.id)) {
        unexpected.push(line);
        continue;
      }
      const waiter = waiters.get(msg.id);
      waiters.delete(msg.id);
      waiter.resolve(msg);
    }
  });

  function writeRaw(text) {
    child.stdin.write(text);
  }

  function expect(id) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        waiters.delete(id);
        reject(new Error(`timeout id=${id}\nstdout=${JSON.stringify(buf)}\nstderr=${stderr}\nunexpected=${unexpected.join(" | ")}`));
      }, 8000);
      waiters.set(id, {
        resolve: (msg) => {
          clearTimeout(timer);
          resolve(msg);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      });
    });
  }

  function request(id, method, params, ending = "\n") {
    const pending = expect(id);
    const msg = { jsonrpc: "2.0", id, method };
    if (params !== undefined) msg.params = params;
    writeRaw(JSON.stringify(msg) + ending);
    return pending;
  }

  function notify(method, params) {
    const msg = { jsonrpc: "2.0", method };
    if (params !== undefined) msg.params = params;
    writeRaw(JSON.stringify(msg) + "\n");
  }

  async function close() {
    child.stdin.end();
    const code = await Promise.race([
      child.exitCode != null ? Promise.resolve(child.exitCode) : new Promise((resolve) => child.once("close", resolve)),
      delay(4000).then(() => {
        child.kill();
        throw new Error(`mcp did not exit after stdin closed\nstderr=${stderr}`);
      }),
    ]);
    assert.equal(buf, "");
    assert.equal(failed, null);
    return code;
  }

  return { child, writeRaw, expect, request, notify, close, unexpected, stderr: () => stderr };
}

const clientInfo = { name: "check", version: "0" };
const mcpCwd = fs.mkdtempSync(path.join(os.tmpdir(), "matwind-mcp-"));
fs.mkdirSync(path.join(mcpCwd, "src"));
const session = startMcp(mcpCwd);
try {
  let partialDone = false;
  const partial = session.expect(1).then((msg) => {
    partialDone = true;
    return msg;
  });
  session.writeRaw('{"jsonrpc":"2.0","id":1,"method":"ping"');
  await delay(150);
  assert.equal(partialDone, false, "server answered a partial line before the newline");
  session.writeRaw("}\n");
  assert.deepEqual((await partial).result, {});

  const early = await session.request(2, "tools/list");
  assert.equal(early.error.code, -32002);

  const stringId = await session.request("ping-str", "ping");
  assert.equal(stringId.id, "ping-str");
  assert.deepEqual(stringId.result, {});

  const init = await session.request(
    3,
    "initialize",
    { protocolVersion: "2025-11-25", capabilities: {}, clientInfo },
    "\r\n",
  );
  assert.equal(init.result.protocolVersion, "2025-11-25");
  assert.equal(init.result.serverInfo.name, "matwind");
  assert.equal(init.result.serverInfo.version, VERSION);
  assert.deepEqual(init.result.capabilities.tools, {});
  assert.match(init.result.instructions, /npx matwind add/);

  const older = await session.request(4, "initialize", {
    protocolVersion: "2024-11-05",
    capabilities: {},
    clientInfo,
  });
  assert.equal(older.result.protocolVersion, "2024-11-05");
  const unknown = await session.request(5, "initialize", {
    protocolVersion: "2099-01-01",
    capabilities: {},
    clientInfo,
  });
  assert.equal(unknown.result.protocolVersion, "2025-11-25");

  const listed = session.expect(6);
  session.writeRaw(
    [
      JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
      JSON.stringify({ jsonrpc: "2.0", method: "notifications/cancelled", params: { requestId: 2, reason: "test" } }),
      JSON.stringify({ jsonrpc: "2.0", id: 6, method: "tools/list" }),
      "",
    ].join("\n"),
  );
  const tools = await listed;
  assert.deepEqual(session.unexpected, []);
  assert.deepEqual(tools.result.tools.map((t) => t.name), ["add", "list_components", "get_component"]);
  for (const t of tools.result.tools) assert.equal(t.inputSchema.type, "object", t.name);
  assert.equal(tools.result.tools[0].inputSchema.properties.dir.type, "string");
  assert.equal(tools.result.tools[0].inputSchema.properties.install.type, "boolean");
  assert.deepEqual(tools.result.tools[2].inputSchema.required, ["name"]);
  assert.equal(tools.result.tools[0].name, "add");
  assert.equal(tools.result.tools[0].inputSchema.type, "object");
  assert.deepEqual(tools.result.tools[0].inputSchema.required, ["components"]);
  assert.equal(tools.result.tools[0].inputSchema.properties.overwrite.type, "boolean");
  assert.equal(tools.result.tools[0].inputSchema.properties.dryRun.type, "boolean");

  const called = await session.request(7, "tools/call", { name: "add", arguments: { components: ["button"] } });
  assert.equal(called.error, undefined);
  assert.equal(called.result.isError, undefined);
  assert.match(called.result.content[0].text, /create src\/components\/button\.tsx/);
  assert.match(called.result.content[0].text, /import "\.\/src\/material\.css"/);
  assert.ok(fs.existsSync(path.join(mcpCwd, "src/components/button.tsx")));
  assert.ok(fs.existsSync(path.join(mcpCwd, "src/components/ripple.tsx")));
  // Auto-detected dir is saved and the result says so.
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(mcpCwd, "matwind.json"), "utf8")), { dir: "src" });
  assert.match(called.result.content[0].text, /target directory: "src" \(auto-detected: src\/ exists\), saved to matwind\.json/);
  assert.match(called.result.content[0].text, /Tell the user the components went to "src"/);

  const buttonFile = path.join(mcpCwd, "src/components/button.tsx");
  const mcpEdit = fs.readFileSync(buttonFile, "utf8") + "\n// mcp local edit\n";
  fs.writeFileSync(buttonFile, mcpEdit);
  const safe = await session.request(12, "tools/call", { name: "add", arguments: { components: ["button"] } });
  assert.equal(safe.result.isError, undefined);
  assert.equal(fs.readFileSync(buttonFile, "utf8"), mcpEdit);
  assert.match(safe.result.content[0].text, /skipped src\/components\/button\.tsx/);
  assert.match(safe.result.content[0].text, /unchanged src\/components\/ripple\.tsx/);
  assert.match(safe.result.content[0].text, /overwrite/i);
  const dryCall = await session.request(13, "tools/call", { name: "add", arguments: { components: ["button"], overwrite: true, dryRun: true } });
  assert.match(dryCall.result.content[0].text, /would update src\/components\/button\.tsx/);
  assert.equal(fs.readFileSync(buttonFile, "utf8"), mcpEdit);
  const forcedCall = await session.request(14, "tools/call", { name: "add", arguments: { components: ["button"], overwrite: true } });
  assert.match(forcedCall.result.content[0].text, /update src\/components\/button\.tsx/);
  assert.notEqual(fs.readFileSync(buttonFile, "utf8"), mcpEdit);

  const bad = await session.request(8, "tools/call", { name: "add", arguments: { components: ["nope"] } });
  assert.equal(bad.result.isError, true);
  assert.match(bad.result.content[0].text, /unknown/);
  assert.equal(bad.error, undefined);

  // mcpCwd has no package.json, so tailwind-merge is reported, not installed.
  assert.match(called.result.content[0].text, /missing dependencies: tailwind-merge/);
  assert.match(called.result.content[0].text, /run: npm install tailwind-merge/);
  assert.match(called.result.content[0].text, /install: true/);

  const listedComponents = await session.request(20, "tools/call", { name: "list_components", arguments: {} });
  assert.equal(listedComponents.result.isError, undefined);
  const comps = JSON.parse(listedComponents.result.content[0].text);
  assert.ok(comps.length >= 40);
  const btn = comps.find((x) => x.id === "button");
  assert.deepEqual(btn, { id: "button", title: "Button", group: "inputs", dependencies: ["tailwind-merge"], registryDependencies: [] });
  assert.deepEqual(comps.find((x) => x.id === "icon-button").registryDependencies, ["button"]);
  assert.equal(comps.some((x) => x.id === "autocomplete"), false);

  const got = await session.request(21, "tools/call", { name: "get_component", arguments: { name: "button" } });
  assert.equal(got.result.isError, undefined);
  const gotJson = JSON.parse(got.result.content[0].text);
  assert.equal(gotJson.file, "src/components/button.tsx");
  assert.deepEqual(gotJson.files.map((x) => x.path), ["src/components/button.tsx"]);
  assert.equal(gotJson.files[0].content, buttonSrc);
  assert.deepEqual(gotJson.dependencies, { "tailwind-merge": rootPkg.dependencies["tailwind-merge"] });
  assert.ok(gotJson.omittedFiles.includes("src/lib/cn.ts"));
  assert.ok(gotJson.sharedFiles.includes("src/material.css"));
  const gotAll = JSON.parse(
    (await session.request(22, "tools/call", { name: "get_component", arguments: { name: "button", includeShared: true } })).result.content[0].text,
  );
  assert.ok(gotAll.files.some((x) => x.path === "src/lib/cn.ts" && x.content.includes("twMerge")));
  assert.equal(gotAll.omittedFiles, undefined);
  const before = fs.readdirSync(mcpCwd).sort();
  const gotMissing = await session.request(23, "tools/call", { name: "get_component", arguments: { name: "nope" } });
  assert.equal(gotMissing.result.isError, true);
  assert.match(gotMissing.result.content[0].text, /unknown: nope/);
  const gotSkip = await session.request(24, "tools/call", { name: "get_component", arguments: { name: "autocomplete" } });
  assert.match(gotSkip.result.content[0].text, /out of scope/);
  const gotNoName = await session.request(25, "tools/call", { name: "get_component", arguments: {} });
  assert.equal(gotNoName.result.isError, true);
  assert.deepEqual(fs.readdirSync(mcpCwd).sort(), before, "get_component must not write");

  const unknownTool = await session.request(9, "tools/call", { name: "missing", arguments: {} });
  assert.equal(unknownTool.error.code, -32602);

  const prompts = await session.request(10, "prompts/list");
  assert.equal(prompts.error.code, -32601);

  session.notify("notifications/initialized");
  const ping = await session.request(11, "ping");
  assert.deepEqual(ping.result, {});
  assert.deepEqual(session.unexpected, []);

  assert.equal(await session.close(), 0);
} finally {
  if (session.child.exitCode == null && !session.child.killed) {
    session.child.kill();
    await new Promise((resolve) => session.child.once("close", resolve));
  }
  fs.rmSync(mcpCwd, { recursive: true, force: true, maxRetries: 8, retryDelay: 50 });
}

const sdkCwd = fs.mkdtempSync(path.join(os.tmpdir(), "matwind-sdk-"));
fs.mkdirSync(path.join(sdkCwd, "src"));
let sdkErr = "";
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [path.join(root, "cli/matwind.mjs"), "mcp"],
  cwd: sdkCwd,
  env: { ...process.env, MATWIND_ROOT: root },
  stderr: "pipe",
});
transport.stderr.on("data", (chunk) => {
  sdkErr += chunk.toString("utf8");
});
const client = new Client({ name: "matwind-check", version: "0.0.0" });
try {
  await client.connect(transport);
  assert.equal(client.getServerVersion()?.name, "matwind");
  assert.equal(client.getServerVersion()?.version, VERSION);
  assert.match(client.getInstructions() ?? "", /npx matwind add/);
  assert.ok(client.getServerCapabilities()?.tools);
  const listed = await client.listTools();
  assert.ok(listed.tools.some((tool) => tool.name === "add"));
  const called = await client.callTool({ name: "add", arguments: { components: ["button"] } });
  assert.notEqual(called.isError, true);
  assert.match(called.content[0].text, /create src\/components\/button\.tsx/);
  const sdkButton = path.join(sdkCwd, "src/components/button.tsx");
  assert.equal(fs.readFileSync(sdkButton, "utf8"), fs.readFileSync(path.join(root, "src/components/button.tsx"), "utf8"));
  // Default params must not overwrite a modified file.
  fs.appendFileSync(sdkButton, "\n// sdk local edit\n");
  const guarded = await client.callTool({ name: "add", arguments: { components: ["button"] } });
  assert.notEqual(guarded.isError, true);
  assert.match(guarded.content[0].text, /skipped src\/components\/button\.tsx/);
  assert.match(fs.readFileSync(sdkButton, "utf8"), /sdk local edit/);
  const bad = await client.callTool({ name: "add", arguments: { components: ["nope"] } });
  assert.equal(bad.isError, true);
  assert.match(bad.content[0].text, /unknown/);
  await client.close();
} catch (err) {
  throw new Error(`${err.message ?? err}\nsdk stderr:\n${sdkErr}`, { cause: err });
} finally {
  fs.rmSync(sdkCwd, { recursive: true, force: true, maxRetries: 8, retryDelay: 50 });
}

// ---------------------------------------------------------------------------
// registry.json
// ---------------------------------------------------------------------------
assert.equal(registryDrift(root), null, "registry.json is stale: run node scripts/build-registry.mjs and commit it");
if (process.env.CI && fs.existsSync(path.join(root, ".git"))) {
  // In CI, "npm run build" already rewrote registry.json; the committed copy must match it.
  const diff = spawnSync("git", ["diff", "--exit-code", "--", "registry.json"], { cwd: root, encoding: "utf8" });
  assert.equal(diff.status, 0, `committed registry.json is stale:\n${diff.stdout}`);
}
const registry = JSON.parse(fs.readFileSync(path.join(root, "registry.json"), "utf8"));
assert.equal(registry.schemaVersion, 1);
assert.deepEqual(registry, buildRegistry(root));
const regIds = registry.components.map((x) => x.id);
assert.equal(new Set(regIds).size, regIds.length);
for (const id of ["button", "select", "menu", "tabs", "slider", "dialog", "badge", "skeleton", "transitions"]) assert.ok(regIds.includes(id), id);
assert.deepEqual(registry.skipped, ["autocomplete", "box", "grid", "stack"]);
const regButton = registry.components.find((x) => x.id === "button");
assert.deepEqual(regButton, {
  id: "button",
  title: "Button",
  group: "inputs",
  file: "src/components/button.tsx",
  files: ["src/components/button.tsx", "src/components/ripple.tsx", "src/lib/cn.ts", "src/lib/ref.ts", "src/lib/ripple.ts", "src/material.css"],
  registryDependencies: [],
  sharedFiles: ["src/components/ripple.tsx", "src/lib/cn.ts", "src/lib/ref.ts", "src/lib/ripple.ts", "src/material.css"],
  dependencies: { "tailwind-merge": rootPkg.dependencies["tailwind-merge"] },
});
assert.deepEqual(registry.components.find((x) => x.id === "badge").file, "src/components/avatar.tsx");
for (const comp of registry.components) {
  assert.equal(comp.files[0], comp.file, comp.id);
  assert.ok(comp.files.includes("src/material.css"), comp.id);
  for (const file of comp.files) assert.ok(fs.existsSync(path.join(root, ...file.split("/"))), `${comp.id}: ${file}`);
}
assert.deepEqual(registry.components.find((x) => x.id === "icon-button").registryDependencies, ["button"]);

// The TypeScript-based parsers handle what the old regexes could not.
const oddCatalog = `
export const catalog = [
  {
    id: 'inputs',
    title: "Inputs",
    items: [
      { id: "a", title: 'A "quoted" title', file: "a.tsx", description: "First" },
      {
        title: "B",
        id: "b",
        file: \`b.tsx\`,
      },
      { id: "c", title: "C", skip: true },
    ] as const,
  },
];
`;
assert.deepEqual(parseCatalogSource(oddCatalog), [
  {
    id: "inputs",
    title: "Inputs",
    items: [
      { id: "a", title: 'A "quoted" title', file: "a.tsx", description: "First" },
      { title: "B", id: "b", file: "b.tsx" },
      { id: "c", title: "C", skip: true },
    ],
  },
]);
const oddImports = `
import "./side.css";
import def from "./def";
import { x } from '../lib/x';
import type { T } from "type-only-pkg";
export { y } from "./y";
export * from "@scope/pkg/sub";
const lazy = () => import("./lazy");
`;
assert.deepEqual(
  importsOf(oddImports, "src/components/z.tsx").map((i) => [i.spec, i.typeOnly]),
  [["./side.css", false], ["./def", false], ["../lib/x", false], ["type-only-pkg", true], ["./y", false], ["@scope/pkg/sub", false], ["./lazy", false]],
);
assert.deepEqual(importsOf('@import "./base.css";\n.a{}', "src/x.css").map((i) => i.spec), ["./base.css"]);

// Library API
const listed = await listComponents();
assert.equal(listed.source, "registry");
assert.deepEqual(listed.components.map((x) => x.id), regIds);

// ---------------------------------------------------------------------------
// CLI commands
// ---------------------------------------------------------------------------
const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "matwind-cmd-"));
function cli(args, { cwd: dir = tmpBase, env = {} } = {}) {
  return spawnSync(process.execPath, [path.join(root, "cli/matwind.mjs"), ...args], {
    cwd: dir,
    env: { ...process.env, MATWIND_ROOT: root, ...env },
    encoding: "utf8",
  });
}
for (const flag of ["--version", "-v"]) {
  const res = cli([flag]);
  assert.equal(res.status, 0, res.stderr);
  assert.equal(res.stdout.trim(), VERSION);
}
for (const args of [["--help"], ["-h"], ["help"], ["add", "--help"], ["list", "-h"]]) {
  const res = cli(args);
  assert.equal(res.status, 0, `${args.join(" ")}: ${res.stderr}`);
  assert.match(res.stdout, /usage: matwind <command>/);
  assert.match(res.stdout, /--install/);
  assert.match(res.stdout, /--dir <path>/);
  assert.match(res.stdout, /list_components/);
}
// npx runs the bin through a symlink (node_modules/.bin/matwind -> ../matwind/matwind.mjs).
// 1.4.1 and 1.4.2 compared argv[1] to import.meta.url and silently did nothing there.
{
  const binDir = path.join(tmpBase, "node_modules", ".bin");
  fs.mkdirSync(binDir, { recursive: true });
  const link = path.join(binDir, "matwind");
  let linked = true;
  try {
    fs.symlinkSync(path.join(root, "cli/matwind.mjs"), link);
  } catch (err) {
    // Windows without symlink rights: nothing to test there.
    if (err.code !== "EPERM") throw err;
    linked = false;
  }
  if (linked) {
    const viaLink = spawnSync(process.execPath, [link, "--version"], { cwd: tmpBase, encoding: "utf8" });
    assert.equal(viaLink.status, 0, viaLink.stderr);
    assert.equal(viaLink.stdout.trim(), VERSION, "CLI must run when started through a symlinked bin");
    const listLink = spawnSync(process.execPath, [link, "list", "--json"], { cwd: tmpBase, env: { ...process.env, MATWIND_ROOT: root }, encoding: "utf8" });
    assert.equal(listLink.status, 0, listLink.stderr);
    assert.ok(JSON.parse(listLink.stdout).length > 0);
  }
}
const noArgs = cli([]);
assert.equal(noArgs.status, 1);
assert.match(noArgs.stderr, /usage: matwind <command>/);
const badCmd = cli(["ad", "button"]);
assert.equal(badCmd.status, 1);
assert.match(badCmd.stderr, /unknown command: ad/);

const listText = cli(["list"]);
assert.equal(listText.status, 0, listText.stderr);
const listLines = listText.stdout.trim().split("\n");
assert.match(listLines[0], /^ID\s+TITLE\s+NPM DEPS\s+USES$/);
assert.equal(listLines.length, regIds.length + 1);
assert.match(listText.stdout, /^button\s+Button\s+tailwind-merge\s+-$/m);
assert.match(listText.stdout, /^icon-button\s+Icon Button\s+tailwind-merge\s+button$/m);
const listJson = cli(["list", "--json"]);
assert.equal(listJson.status, 0, listJson.stderr);
const listArr = JSON.parse(listJson.stdout);
assert.deepEqual(listArr.map((x) => x.id), regIds);
assert.deepEqual(listArr.find((x) => x.id === "select").dependencies, ["tailwind-merge"]);
const listBad = cli(["list", "--jsno"]);
assert.notEqual(listBad.status, 0);
assert.match(listBad.stderr, /unknown option: --jsno/);

// ---------------------------------------------------------------------------
// Target directory: auto-detect, --dir, matwind.json
// ---------------------------------------------------------------------------
function project(name, { src = false, pkg, files = {} } = {}) {
  const dir = path.join(tmpBase, name);
  fs.mkdirSync(dir, { recursive: true });
  if (src) fs.mkdirSync(path.join(dir, "src"));
  if (pkg) fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify(pkg));
  for (const [f, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), text);
  }
  return dir;
}
const exists = (dir, rel) => fs.existsSync(path.join(dir, ...rel.split("/")));

/** Every relative import in the copied tree must resolve to a copied file. */
function assertImportsResolve(base) {
  const all = [];
  const visit = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) visit(p);
      else if (/\.(tsx?|css)$/.test(e.name)) all.push(p);
    }
  };
  visit(base);
  let checked = 0;
  for (const file of all) {
    for (const { spec } of importsOf(fs.readFileSync(file, "utf8"), file)) {
      if (!spec.startsWith(".")) continue;
      const target = path.resolve(path.dirname(file), spec);
      const ok = ["", ".tsx", ".ts", ".css"].some((ext) => fs.existsSync(target + ext) && fs.statSync(target + ext).isFile());
      assert.ok(ok, `${path.relative(base, file)} imports ${spec}, which was not copied`);
      checked++;
    }
  }
  assert.ok(checked > 0);
}

const nextApp = project("next-no-src", { pkg: { dependencies: { "tailwind-merge": "^3" } }, files: { "app/page.tsx": "" } });
assert.deepEqual(resolveTargetDir(nextApp), { dir: ".", from: "auto" });
const autoRoot = cli(["add", "select", "tabs"], { cwd: nextApp });
assert.equal(autoRoot.status, 0, autoRoot.stderr);
for (const rel of ["components/select.tsx", "components/tabs.tsx", "components/ripple.tsx", "lib/cn.ts", "lib/keys.ts", "material.css"]) {
  assert.ok(exists(nextApp, rel), rel);
}
assert.equal(exists(nextApp, "src"), false);
assert.match(autoRoot.stdout, /import "\.\/material\.css"/);
// The auto-detected choice is made visible and persisted.
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(nextApp, "matwind.json"), "utf8")), { dir: "." });
assert.match(autoRoot.stdout, /target directory: "\." \(auto-detected: no src\/, using the project root\), saved to matwind\.json\. To change it, edit "dir" in matwind\.json or pass --dir <path>\./);
assert.deepEqual(resolveTargetDir(nextApp), { dir: ".", from: "matwind.json" });
// Once saved, later runs follow matwind.json and do not announce it again.
const autoAgain = cli(["add", "button"], { cwd: nextApp });
assert.equal(autoAgain.status, 0, autoAgain.stderr);
assert.doesNotMatch(autoAgain.stdout, /saved to matwind\.json/);
assertImportsResolve(nextApp);

const viteApp = project("vite-src", { src: true });
assert.deepEqual(resolveTargetDir(viteApp), { dir: "src", from: "auto" });
const custom = cli(["add", "dialog", "--dir", path.join("app", "ui")], { cwd: viteApp });
assert.equal(custom.status, 0, custom.stderr);
assert.ok(exists(viteApp, "app/ui/components/dialog.tsx"));
assert.ok(exists(viteApp, "app/ui/lib/cn.ts"));
assert.ok(exists(viteApp, "app/ui/material.css"));
assert.equal(fs.readdirSync(path.join(viteApp, "src")).length, 0, "--dir must win over src/");
assert.equal(exists(viteApp, "matwind.json"), false, "--dir must not write matwind.json");
assert.doesNotMatch(custom.stdout, /matwind\.json/);
assert.match(custom.stdout, /create app\/ui\/components\/dialog\.tsx/);
assertImportsResolve(path.join(viteApp, "app/ui"));
const viteDefault = await add(["checkbox"], { cwd: viteApp, log() {} });
assert.equal(viteDefault.dir, "src");
assert.ok(viteDefault.created.includes("src/components/checkbox.tsx"));
assert.equal(viteDefault.configSaved, true);
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(viteApp, "matwind.json"), "utf8")), { dir: "src" });
// Other keys in an existing matwind.json without "dir" are kept.
const otherCfg = project("other-config", { src: true, files: { "matwind.json": JSON.stringify({ note: "keep" }) } });
assert.equal((await add(["chip"], { cwd: otherCfg, log() {} })).configSaved, true);
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(otherCfg, "matwind.json"), "utf8")), { note: "keep", dir: "src" });

const configured = project("configured", { src: true, files: { "matwind.json": JSON.stringify({ dir: "src/ui" }) } });
assert.deepEqual(resolveTargetDir(configured), { dir: "src/ui", from: "matwind.json" });
const cfgAdd = await add(["chip"], { cwd: configured, log() {} });
assert.ok(cfgAdd.created.includes("src/ui/components/chip.tsx"));
assert.equal(cfgAdd.configSaved, false);
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(configured, "matwind.json"), "utf8")), { dir: "src/ui" });
assert.deepEqual(resolveTargetDir(configured, "other"), { dir: "other", from: "--dir" });
const badCfg = project("bad-config", { files: { "matwind.json": "{ nope" } });
await assert.rejects(() => add(["button"], { cwd: badCfg, log() {} }), /matwind\.json: invalid JSON/);
const emptyCfg = project("empty-config", { files: { "matwind.json": JSON.stringify({ dir: "" }) } });
assert.throws(() => resolveTargetDir(emptyCfg), /"dir" must be a non-empty string/);

// ---------------------------------------------------------------------------
// npm dependencies and package managers
// ---------------------------------------------------------------------------
const hasMerge = project("has-merge", { src: true, pkg: { dependencies: { react: "18", "tailwind-merge": "^3.0.0" } } });
const quiet = [];
const quietRes = await add(["button"], { cwd: hasMerge, log: (l) => quiet.push(l) });
assert.deepEqual(quietRes.dependencies, ["tailwind-merge"]);
assert.deepEqual(quietRes.missingDependencies, []);
assert.doesNotMatch(quiet.join("\n"), /tailwind-merge|missing|install/);
const devMerge = project("dev-merge", { pkg: { devDependencies: { "tailwind-merge": "^3.0.0" } } });
assert.deepEqual(missingDependencies(devMerge, ["tailwind-merge"]).missing, []);

const noMerge = project("no-merge", { src: true, pkg: { dependencies: { react: "18" } }, files: { "pnpm-lock.yaml": "" } });
const loud = [];
const loudRes = await add(["button"], { cwd: noMerge, log: (l) => loud.push(l) });
assert.deepEqual(loudRes.missingDependencies, ["tailwind-merge"]);
assert.equal(loudRes.packageManager, "pnpm");
assert.equal(loudRes.installCommand, "pnpm add tailwind-merge");
assert.ok(loud.includes("missing dependencies: tailwind-merge"));
assert.match(loud.join("\n"), /run: pnpm add tailwind-merge {3}\(or rerun with --install\)/);
assert.deepEqual(loudRes.installed, []);
const noPkg = project("no-pkg");
const noPkgLog = [];
assert.deepEqual((await add(["button"], { cwd: noPkg, dryRun: true, log: (l) => noPkgLog.push(l) })).missingDependencies, ["tailwind-merge"]);
assert.match(noPkgLog.join("\n"), /no package\.json/);

assert.equal(detectPackageManager(project("pm-npm", { files: { "package-lock.json": "{}" } })), "npm");
assert.equal(detectPackageManager(project("pm-yarn", { files: { "yarn.lock": "" } })), "yarn");
assert.equal(detectPackageManager(project("pm-bun", { files: { "bun.lock": "" } })), "bun");
assert.equal(detectPackageManager(project("pm-bunb", { files: { "bun.lockb": "" } })), "bun");
assert.equal(detectPackageManager(project("pm-field", { pkg: { packageManager: "pnpm@9.1.0" }, files: { "package-lock.json": "{}" } })), "pnpm");
const mono = project("mono", { files: { "pnpm-lock.yaml": "", "apps/web/package.json": "{}" } });
assert.equal(detectPackageManager(path.join(mono, "apps", "web")), "pnpm");
assert.deepEqual(installCommand("npm", ["a", "@s/b"]), ["npm", ["install", "a", "@s/b"]]);
assert.deepEqual(installCommand("yarn", ["a"]), ["yarn", ["add", "a"]]);
assert.deepEqual(installCommand("bun", ["a"]), ["bun", ["add", "a"]]);

// --install --dry-run prints the command and runs nothing.
const yarnApp = project("yarn-app", { src: true, pkg: { dependencies: {} }, files: { "yarn.lock": "" } });
const dryInstall = cli(["add", "button", "--install", "--dry-run"], { cwd: yarnApp, env: { PATH: "" } });
assert.equal(dryInstall.status, 0, dryInstall.stderr);
assert.match(dryInstall.stdout, /would run: yarn add tailwind-merge/);
assert.equal(exists(yarnApp, "src/components/button.tsx"), false);

// --install runs the detected package manager. A stub on PATH stands in for pnpm (no network).
let stubBin = "";
if (process.platform !== "win32") {
  stubBin = path.join(tmpBase, "bin");
  fs.mkdirSync(stubBin);
  const stub = (name, code) => {
    const p = path.join(stubBin, name);
    fs.writeFileSync(p, `#!/bin/sh\necho "stub ${name} $@"\necho "$@" > "$PWD/.${name}-args"\nexit ${code}\n`);
    fs.chmodSync(p, 0o755);
  };
  stub("pnpm", 0);
  stub("yarn", 3);
  const pathEnv = `${stubBin}${path.delimiter}${process.env.PATH}`;
  const pnpmApp = project("pnpm-app", { src: true, pkg: { dependencies: {} }, files: { "pnpm-lock.yaml": "" } });
  const installed = cli(["add", "button", "--install"], { cwd: pnpmApp, env: { PATH: pathEnv } });
  assert.equal(installed.status, 0, installed.stderr);
  assert.equal(fs.readFileSync(path.join(pnpmApp, ".pnpm-args"), "utf8").trim(), "add tailwind-merge");
  assert.match(installed.stdout, /running: pnpm add tailwind-merge/);
  assert.match(installed.stdout, /installed tailwind-merge/);
  assert.ok(exists(pnpmApp, "src/components/button.tsx"));
  // Already listed in package.json: nothing to install, the stub is not called.
  const hasIt = project("pnpm-has", { src: true, pkg: { dependencies: { "tailwind-merge": "^3" } }, files: { "pnpm-lock.yaml": "" } });
  assert.equal(cli(["add", "button", "--install"], { cwd: hasIt, env: { PATH: pathEnv } }).status, 0);
  assert.equal(exists(hasIt, ".pnpm-args"), false);
  // A failing install fails the command with its exit code and output.
  const failing = cli(["add", "button", "--install"], { cwd: yarnApp, env: { PATH: pathEnv } });
  assert.notEqual(failing.status, 0);
  assert.match(failing.stderr, /yarn add tailwind-merge failed with exit code 3/);
  // CLI installs inherit stdio, so the package manager's own output reaches the terminal.
  assert.match(failing.stdout, /stub yarn add tailwind-merge/);
}

// ---------------------------------------------------------------------------
// MCP list_components / get_component / add install through the SDK client
// ---------------------------------------------------------------------------
{
  const dir = project("mcp-sdk-install", { src: true, pkg: { dependencies: {} }, files: { "pnpm-lock.yaml": "" } });
  const env = { ...process.env, MATWIND_ROOT: root };
  if (stubBin) env.PATH = `${stubBin}${path.delimiter}${process.env.PATH}`;
  const t = new StdioClientTransport({ command: process.execPath, args: [path.join(root, "cli/matwind.mjs"), "mcp"], cwd: dir, env, stderr: "pipe" });
  let errText = "";
  t.stderr.on("data", (chunk) => {
    errText += chunk.toString("utf8");
  });
  const c = new Client({ name: "matwind-check-2", version: "0.0.0" });
  try {
    await c.connect(t);
    const names = (await c.listTools()).tools.map((x) => x.name);
    assert.deepEqual(names, ["add", "list_components", "get_component"]);
    const lc = await c.callTool({ name: "list_components", arguments: {} });
    assert.deepEqual(JSON.parse(lc.content[0].text).map((x) => x.id), regIds);
    const gc = await c.callTool({ name: "get_component", arguments: { name: "Select" } });
    const gcJson = JSON.parse(gc.content[0].text);
    assert.equal(gcJson.id, "select");
    assert.equal(gcJson.files[0].content, fs.readFileSync(path.join(root, "src/components/select.tsx"), "utf8"));
    assert.deepEqual(fs.readdirSync(path.join(dir, "src")), []);
    const report = await c.callTool({ name: "add", arguments: { components: ["button"] } });
    assert.match(report.content[0].text, /missing dependencies: tailwind-merge/);
    assert.match(report.content[0].text, /run: pnpm add tailwind-merge/);
    assert.equal(exists(dir, ".pnpm-args"), false, "MCP must not install without install: true");
    if (stubBin) {
      // The stub prints to stdout; that must not leak into the JSON-RPC stream.
      const inst = await c.callTool({ name: "add", arguments: { components: ["button"], install: true } });
      assert.notEqual(inst.isError, true, inst.content[0].text);
      assert.match(inst.content[0].text, /installed tailwind-merge/);
      assert.match(inst.content[0].text, /stub pnpm add tailwind-merge/);
      assert.equal(fs.readFileSync(path.join(dir, ".pnpm-args"), "utf8").trim(), "add tailwind-merge");
    }
    const inDir = await c.callTool({ name: "add", arguments: { components: ["chip"], dir: "app/ui" } });
    assert.match(inDir.content[0].text, /create app\/ui\/components\/chip\.tsx/);
    await c.close();
  } catch (err) {
    throw new Error(`${err.message ?? err}\nsdk stderr:\n${errText}`, { cause: err });
  }
}

// ---------------------------------------------------------------------------
// Fallback for tags without registry.json (v1.4.1 and older)
// ---------------------------------------------------------------------------
const legacyRoot = path.join(tmpBase, "legacy-root");
fs.cpSync(path.join(root, "src"), path.join(legacyRoot, "src"), { recursive: true });
fs.copyFileSync(path.join(root, "package.json"), path.join(legacyRoot, "package.json"));
assert.equal(fs.existsSync(path.join(legacyRoot, "registry.json")), false);
process.env.MATWIND_ROOT = legacyRoot;
try {
  const legacy = await loadRegistry();
  assert.equal(legacy.source, "legacy");
  // The legacy walk must resolve the same files and npm deps as the registry, for every component.
  for (const comp of registry.components) {
    const old = await legacy.resolve(legacy.components.find((x) => x.id === comp.id));
    assert.deepEqual(old.files, comp.files, comp.id);
    assert.deepEqual(old.dependencies, comp.dependencies, comp.id);
    assert.deepEqual(old.registryDependencies, comp.registryDependencies, comp.id);
  }
  const legacyList = await listComponents();
  assert.equal(legacyList.source, "legacy");
  assert.deepEqual(legacyList.components.map((x) => x.id), regIds);
  const legacyApp = project("legacy-app", { src: true });
  const legacyAdd = await add(["button"], { cwd: legacyApp, log() {} });
  assert.equal(legacyAdd.source, "legacy");
  assert.deepEqual(legacyAdd.created, regButton.files.map((x) => x));
  assert.deepEqual(legacyAdd.missingDependencies, ["tailwind-merge"]);
  await assert.rejects(() => add(["autocomplete"], { cwd: legacyApp, log() {} }), /out of scope/);
  assert.match((await getComponent("button")).files[0].content, /forwardRef/);
  const legacyCli = cli(["list", "--json"], { env: { MATWIND_ROOT: legacyRoot } });
  assert.equal(legacyCli.status, 0, legacyCli.stderr);
  assert.equal(JSON.parse(legacyCli.stdout).length, regIds.length);
} finally {
  process.env.MATWIND_ROOT = root;
}

// Same fallback over HTTP: registry.json 404s at a tag that exists.
{
  const savedFetch2 = globalThis.fetch;
  const savedRef2 = process.env.MATWIND_REF;
  delete process.env.MATWIND_ROOT;
  process.env.MATWIND_REF = "v1.4.1-fallback-test";
  const prefix = "https://raw.githubusercontent.com/kejie1/matwind/v1.4.1-fallback-test/";
  const requested = [];
  try {
    globalThis.fetch = async (url) => {
      const rel = String(url).slice(prefix.length);
      requested.push(rel);
      const file = path.join(legacyRoot, ...rel.split("/"));
      return fs.existsSync(file) ? new Response(fs.readFileSync(file, "utf8"), { status: 200 }) : new Response("404", { status: 404 });
    };
    const httpApp = project("http-legacy", { src: true });
    const res = await add(["icon-button"], { cwd: httpApp, log() {} });
    assert.equal(res.source, "legacy");
    assert.ok(res.created.includes("src/components/button.tsx"));
    assert.equal(requested[0], "registry.json");
    assert.ok(requested.includes("src/catalog.ts"));

    // A tag that does not exist at all is still a clear error, not a silent fallback.
    process.env.MATWIND_REF = "v0.0.0-missing";
    globalThis.fetch = async () => new Response("404", { status: 404 });
    await assert.rejects(() => listComponents(), /could not find git tag v0\.0\.0-missing/);

    // With registry.json present at the tag it is used directly; no catalog.ts fetch.
    process.env.MATWIND_REF = "v-registry-test";
    const regPrefix = "https://raw.githubusercontent.com/kejie1/matwind/v-registry-test/";
    const regRequested = [];
    globalThis.fetch = async (url) => {
      const rel = String(url).slice(regPrefix.length);
      regRequested.push(rel);
      const file = path.join(root, ...rel.split("/"));
      return fs.existsSync(file) ? new Response(fs.readFileSync(file, "utf8"), { status: 200 }) : new Response("404", { status: 404 });
    };
    assert.equal((await listComponents()).source, "registry");
    assert.deepEqual(regRequested, ["registry.json"]);
  } finally {
    globalThis.fetch = savedFetch2;
    process.env.MATWIND_ROOT = root;
    if (savedRef2 === undefined) delete process.env.MATWIND_REF;
    else process.env.MATWIND_REF = savedRef2;
  }
}

fs.rmSync(tmpBase, { recursive: true, force: true, maxRetries: 8, retryDelay: 50 });

console.log("ok");
