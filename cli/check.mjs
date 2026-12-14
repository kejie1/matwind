import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { VERSION, add, parseAddArgs, readSrc, sourceBase, sourceRef } from "./matwind.mjs";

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
const dryFresh = await add(["button"], { cwd: dryDir, dryRun: true, log() {} });
assert.ok(dryFresh.created.includes(buttonRel));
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
assert.deepEqual(parseAddArgs(["button", "-o", "--dry-run", "dialog"]), { ids: ["button", "dialog"], overwrite: true, dryRun: true });
assert.deepEqual(parseAddArgs(["button", "--overwrite"]), { ids: ["button"], overwrite: true, dryRun: false });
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
  assert.equal(tools.result.tools.length, 1);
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

console.log("ok");
