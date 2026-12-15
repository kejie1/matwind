# matwind

Open-source Material 2 components you copy into a React + Tailwind app, in the style of shadcn/ui.

Looks like the [`@mui/material`](https://mui.com/material-ui/) **default Material 2 theme**, with **light and dark** modes. No Emotion, no `sx`, no `@mui/*`. **MIT licensed.**

- **Docs and live demos:** https://material-kit.huangchuandong520.workers.dev
- **Changelog and migration notes:** [CHANGELOG.md](./CHANGELOG.md)
- **npm:** [`matwind`](https://www.npmjs.com/package/matwind)

## What it is

matwind is not a dependency you import. The CLI copies the component source (React 18, Tailwind v4, TypeScript) into your project, so you own the code and can edit it. Override styles with `className`; dynamic pixel values go in `style`; theme with the `--md-*` CSS variables.

## Quick start

Requires Node 18+, and a React 18 project with Tailwind v4.

```bash
npx matwind list                    # see what is available
npx matwind add button --install    # copy Button and install tailwind-merge if missing
```

In a project with `src/`, `add` writes:

- `src/components/`, the components you asked for plus the components they use
- `src/lib/`, helpers such as `cn`
- `src/material.css`, the Material 2 tokens

(Without `src/`, the same folders go to the project root. See [Target directory](#target-directory).)

Import the CSS once, in your CSS entry:

```css
@import "./material.css";
```

Then use the component:

```tsx
import { Button } from "./components/button";

<Button variant="contained">Save</Button>
```

`cn` uses `tailwind-merge`, so a later utility wins: `className="px-2"` replaces a built-in `px-4`.

## Dark mode

`material.css` ships light and dark tokens (Material 2 dark: `#121212` surfaces with elevation overlays, desaturated colors). Each color is `light-dark(light, dark)`, so:

| Markup | Result |
| --- | --- |
| `<html class="dark">` (or any ancestor) | dark |
| `<html class="light">` | light, ignores the OS |
| no class | follows `prefers-color-scheme` |

Tailwind `dark:` utilities follow the same rules. When you change a color, set both: `--md-primary: light-dark(#1565c0, #90caf9);`

## CLI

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

## Where the source comes from

`add`, `list` and the MCP tools read from the git tag `v` + the CLI version (for example `v1.4.3`), not from `main`, so a published CLI always copies the code it was released with. A missing tag is an error; there is no fallback to `main`.

Each tag carries a generated `registry.json` listing every component, its files, the other components it uses and its npm dependencies. The CLI reads that file. For older tags without it (such as `v1.4.1`, used with `MATWIND_REF`) it falls back to parsing `src/catalog.ts` and following imports.

| Variable | Effect |
| --- | --- |
| `MATWIND_REF` | Copy from this branch or tag of `kejie1/matwind` instead of `v<version>`, e.g. `MATWIND_REF=main npx matwind add button`. |
| `MATWIND_ROOT` | Read the source from a local checkout of this repo instead of GitHub, e.g. `MATWIND_ROOT=~/code/matwind npx matwind add button`. When set, `MATWIND_REF` is not used. |

## Development

```bash
npm ci
npm run dev        # docs site at http://localhost:5177/
npm run build      # regenerate registry.json, type-check and build the docs site
npm run check      # test the CLI and the MCP server (offline), and that registry.json is up to date
npm test           # component tests: keyboard behaviour, ARIA and axe scans (Vitest + Testing Library)
npm run registry   # regenerate registry.json from src/catalog.ts
```

`registry.json` is generated from `src/catalog.ts` with the TypeScript compiler and committed, so every tag has it. Commit it whenever you add or change a component; `npm run check` (and CI) fails if it is stale. CI runs build, check and test on Node 22 and 24 for every pull request and push to `main`. Developing in this repo needs Node `^22.22.2 || >=24.15.0` (see `.nvmrc`); the published CLI (`npx matwind`) still runs on Node 18+.

Struck-through catalog names are out of scope (Autocomplete, Box, Grid, Stack, DatePicker, DataGrid, dark mode).

## Releasing

Releases are automated with [release-please](https://github.com/googleapis/release-please):

1. Write [Conventional Commit](https://www.conventionalcommits.org/) messages (or squash-merge titles): `feat: …` bumps the minor version, `fix: …` / `perf: …` bump the patch version, `feat!: …` or a `BREAKING CHANGE:` footer bumps the major version. `docs`, `chore`, `ci`, `test`, `refactor` and `build` commits are left out of the changelog and do not trigger a release on their own.
2. On every push to `main`, release-please opens or updates a release PR (`chore: release X.Y.Z`) that bumps `package.json`, `package-lock.json` and `cli/package.json` and adds the new entries to [CHANGELOG.md](./CHANGELOG.md). It also runs CI on that PR. You can edit the PR before merging.
3. Merging the release PR tags `vX.Y.Z`, creates the GitHub Release, and runs `publish.yml`, which builds, checks and publishes the CLI to npm with provenance.

Manual fallback: bump the versions yourself (`npm run check` verifies they match), then push a matching tag (`git tag -a v1.2.3 -m v1.2.3 && git push origin v1.2.3`), or run **Publish to npm** from the Actions tab on the tag. `publish.yml` skips versions that are already on npm.

## License

MIT
