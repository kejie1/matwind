# matwind

Copy Material 2 components into your React + Tailwind app. Like shadcn/ui, but Material: no Emotion, no `sx`, no `@mui/*`. Looks like the `@mui/material` default Material 2 theme, light and dark.

- Docs and live demos: https://material-kit.huangchuandong520.workers.dev
- Source and issues: https://github.com/kejie1/matwind
- Changelog and migration notes: https://github.com/kejie1/matwind/blob/main/CHANGELOG.md

Requires Node 18+. Components need React 18 and Tailwind v4.

## Quick start

```bash
npx matwind list
npx matwind add button dialog --install
```

Then import `material.css` once from your CSS entry (`@import "./material.css";`) and import components from `./components/<name>`. Override styles with `className`; later utilities win (`tailwind-merge`).

## Commands

```bash
npx matwind list                  # list every component (--json for JSON)
npx matwind add button dialog     # copy components and the helpers they import
npx matwind --help
npx matwind --version
```

Unknown commands and options are errors, so a typo such as `--forse` fails instead of being ignored.

### `add` options

| Option | Effect |
| --- | --- |
| `-o, --overwrite` | Replace files that differ from matwind's version. Default: they are skipped, so your edits are kept. |
| `--dry-run` | Show what would be created, updated, skipped or left unchanged. Writes and installs nothing. |
| `--dir <path>` | Directory to copy into (also `--dir=path`). |
| `--install` | Install missing npm dependencies with your package manager. |

### Your edits are safe

`add` never silently replaces a file you changed. For each file it reports one of:

- `create`: the file did not exist and was written
- `unchanged`: the file already matches matwind's version (line-ending differences alone count as unchanged, so Windows `autocrlf` is fine)
- `skipped`: the file exists and differs; it is left alone and listed in a `WARNING` at the end
- `update`: the file differed and `--overwrite` replaced it

This applies to shared helpers such as `lib/cn.ts` and `material.css` as well as components. Run `add <component> --dry-run --overwrite` first to see what an overwrite would touch.

### Target directory

Decided in this order:

1. `--dir <path>`
2. `"dir"` in `matwind.json` at the project root, e.g. `{ "dir": "src/ui" }`
3. `src/`, if it exists
4. otherwise the project root (for example a Next.js `app/` project without `src/`)

When the directory is auto-detected (steps 3 and 4), `add` saves it to `matwind.json` and prints a line such as:

```text
target directory: "src" (auto-detected: src/ exists), saved to matwind.json. To change it, edit "dir" in matwind.json or pass --dir <path>.
```

Later runs then follow `matwind.json`. `--dry-run` and `--dir` never write `matwind.json`; other keys already in the file are kept.

Inside that directory `add` writes `components/`, `lib/` and `material.css`. Components import each other with relative paths, so any directory works. Import `material.css` once from your CSS entry; `add` prints the exact path the first time it creates it.

> **Changed in 1.4.2:** earlier versions always wrote to `src/` and created it if missing. A project without `src/` now gets the files at the project root. Pass `--dir src` (or put `{ "dir": "src" }` in `matwind.json`) to keep the old layout.

### npm dependencies

If the components need npm packages (currently `tailwind-merge`) that are not in your `package.json`, `add` prints the install command for your package manager, e.g. `pnpm add tailwind-merge`. Packages you already have are not mentioned. With `--install` it runs the command for you (`--install --dry-run` only prints it). The package manager comes from the `packageManager` field in `package.json`, else the nearest lockfile (pnpm, yarn, bun or npm, searching parent directories for monorepos), else npm.

## MCP (for AI agents)

`npx matwind mcp` runs a stdio MCP server (newline-delimited JSON-RPC) with three tools:

| Tool | What it does |
| --- | --- |
| `list_components` | Lists every component with its title, group, npm dependencies and the components it uses. |
| `get_component` | Returns a component's source and dependencies without writing anything. Arguments: `name` (required), `includeShared` (also return `lib/cn.ts`, `material.css` and other shared files; default false). |
| `add` | Same as `npx matwind add` in the agent's working directory. Arguments: `components` (array of ids), `overwrite`, `dryRun`, `dir`, `install`. It never overwrites edited files unless `overwrite: true`, and installs npm dependencies only with `install: true`. When it auto-detects the directory it saves it to `matwind.json` and says so in the result. |

Add this to your MCP client config (Cursor: `.cursor/mcp.json` in the project or `~/.cursor/mcp.json`; Claude Desktop: `claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "matwind": {
      "command": "npx",
      "args": ["-y", "matwind", "mcp"]
    }
  }
}
```

On Windows, if the client cannot start `npx` directly, use `"command": "cmd"` with `"args": ["/c", "npx", "-y", "matwind", "mcp"]`.

## Source and environment variables

`add`, `list` and the MCP tools read from the git tag `v` + the CLI version (for example `v1.4.3`), not from `main`, so a published CLI always copies the code it was released with. A missing tag is an error; there is no fallback to `main`.

Each tag carries a generated `registry.json` listing every component, its files, the other components it uses and its npm dependencies. The CLI reads that file. For older tags without it (such as `v1.4.1`, used with `MATWIND_REF`) it falls back to parsing `src/catalog.ts` and following imports.

| Variable | Effect |
| --- | --- |
| `MATWIND_REF` | Copy from this branch or tag of `kejie1/matwind` instead of `v<version>`, e.g. `MATWIND_REF=main npx matwind add button`. |
| `MATWIND_ROOT` | Read the source from a local checkout of this repo instead of GitHub, e.g. `MATWIND_ROOT=~/code/matwind npx matwind add button`. When set, `MATWIND_REF` is not used. |

## License

MIT
