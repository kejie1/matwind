# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
The version in `cli/package.json` is the version of the `matwind` npm package, and each
release is tagged `vX.Y.Z`. `npx matwind add` copies component source from that tag.

## [Unreleased]

## [1.4.3] - 2026-12-14

### Fixed

- **`npx matwind` did nothing.** npx and npm install the CLI as a symlink (`node_modules/.bin/matwind`), and the entry-point check compared that symlink path with the module's real path, so every command exited silently with status 0. Affected 1.4.1 and 1.4.2. The CLI now compares real paths, and `npm run check` runs it through a symlinked bin.
- `useRipple` (used by `Button` and other ripple components) cleared its fade-out timers only when they fired, so unmounting during a ripple set state on an unmounted component. Pending timers are now cleared on unmount. Re-run `npx matwind add <component>` (or edit `components/ripple.tsx`) to pick it up.

## [1.4.2] - 2026-12-14

Pull requests: [#3](https://github.com/kejie1/matwind/pull/3), [#4](https://github.com/kejie1/matwind/pull/4), [#5](https://github.com/kejie1/matwind/pull/5), [#6](https://github.com/kejie1/matwind/pull/6), and the release PR.

### Changed (behavior)

- **`add` no longer overwrites files you edited.** An existing file that differs from matwind's version is skipped and listed in a `WARNING`; pass `--overwrite` (`-o`) to replace it. Files that already match are reported as `unchanged` (line-ending differences alone do not count). This covers shared helpers such as `lib/cn.ts` too. Earlier versions overwrote the files of the components you named without asking.
- **Projects without `src/` now get the files at the project root** (`components/`, `lib/`, `material.css`). Earlier versions always wrote to `src/` and created it if missing. Use `--dir src` or `{ "dir": "src" }` in `matwind.json` for the old layout.
- Unknown commands and options are errors instead of being ignored (`matwind add button --forse` fails, `matwind ad` fails).
- Missing npm dependencies are only reported when they are not already in `package.json`, with the command for your package manager (`npm install`, `pnpm add`, `yarn add`, `bun add`).

### Added

- `add --overwrite` / `-o` and `add --dry-run` (show what would change, write nothing).
- `matwind list [--json]`, `matwind --help` / `-h` / `help`, `matwind --version` / `-v`.
- `add --dir <path>`, `matwind.json` `{ "dir": "..." }`, and auto-detection (`src/` if it exists, else the project root). An auto-detected directory is saved to `matwind.json` and printed, with how to change it. `--dry-run` and `--dir` never write `matwind.json`.
- `add --install` installs missing npm dependencies with the detected package manager (`packageManager` field, else the nearest lockfile, else npm).
- MCP tools `list_components` and `get_component` (read-only). The MCP `add` tool accepts `overwrite`, `dryRun`, `dir` and `install`; it never overwrites edited files or installs packages unless asked, and reports when it saved `matwind.json`.
- `registry.json`, generated from `src/catalog.ts` with the TypeScript compiler (`npm run registry`, also run by `npm run build`) and committed, so each tag carries it. The CLI reads it instead of parsing `catalog.ts` with regular expressions; older tags without it still work through the old parser. `npm run check` fails when it is stale.
- Component tests (`npm test`, Vitest + Testing Library + vitest-axe): keyboard behaviour and ARIA for `Select`, `Menu`, `Tabs` and `Slider`, real change events for `Checkbox`, `Switch` and `Radio`, and axe scans of every tested component.
- GitHub Actions CI (`.github/workflows/ci.yml`): `npm ci`, `npm run build`, `npm run check` and `npm test` on Node 20 and 22 for every pull request and every push to `main`.
- Dependabot (`.github/dependabot.yml`): weekly updates for npm and GitHub Actions. Minor and patch npm updates are grouped into one PR.
- `CHANGELOG.md`, an expanded root `README.md`, and `cli/README.md` so the npm page is no longer empty. `cli/package.json` gains `keywords`, `homepage` and `bugs`.

### Security

- Update `vite` to 6.4.6 (was 6.4.3) and `source-map-js` to 1.3.0 in the lockfile. This clears the two high-severity `npm audit` findings (dev server only; they never affected the published CLI).

### Upgrading from 1.4.1

- Nothing changes in the components themselves.
- If your project has no `src/` and you want new components next to the ones 1.4.1 put in `src/`, create `matwind.json` with `{ "dir": "src" }` before running `add`, or pass `--dir src`.
- To refresh a component you have not edited, just run `add` again. To replace one you edited, add `--overwrite` (try `--dry-run` first).

## [1.4.1] - 2026-12-11

Published to npm with provenance, from tag `v1.4.1`.
Pull requests: [#1](https://github.com/kejie1/matwind/pull/1), [#2](https://github.com/kejie1/matwind/pull/2).

### Breaking changes / Migration

See [Migrating to 1.4.1](#migrating-to-141) below.

- **`tailwind-merge` is now required.** The copied `src/lib/cn.ts` imports it.
- **`Checkbox` and `Switch` `onChange` receive the real React change event**, not `{ target: { checked } }`.
- **`Radio` now has an `onChange` prop** (it was omitted from the props type before).
- `className` conflicts resolve by source order (a later utility wins), not by stylesheet order.

### Added

- `tailwind-merge` in `cn`: `className="px-2"` now replaces a built-in `px-4`, while non-conflicting classes such as `text-sm` and `text-[var(--md-primary)]` both stay.
- `forwardRef` on the public components, pointing at the main element: the `<input>` for `TextField`, `Checkbox`, `Switch`, `Radio`, `Slider` and `NativeSelect` (so `react-hook-form`'s `register` works), the trigger button for `Select`, and the root or item element elsewhere. `displayName` is set.
- `TabPanel`, linked to its tab with `aria-controls` / `aria-labelledby`. Existing `<Tabs>` / `<Tab>` markup keeps working without it.
- Keyboard support: arrow keys, Home and End in `Tabs` (with roving `tabindex`); arrows, Home, End, Enter, Space, Esc and Tab in `Select` and `Menu`, with focus returning to the trigger on Esc.
- `npm run check` now also connects through the official `@modelcontextprotocol/sdk` client.
- `MATWIND_REF` environment variable to copy from another branch or tag.
- `wrangler.jsonc` for deploying the docs site as static assets on Cloudflare.
- GitHub Actions workflow that publishes the CLI to npm with Trusted Publishing when a `v*` tag is pushed.

### Changed

- `npx matwind add` fetches source from the git tag `v<cli version>` instead of `main`, so an already-published CLI no longer follows later commits. A missing tag is an error; there is no fallback to `main`.
- `npx matwind add` and the MCP `add` tool print `npm install tailwind-merge` when the copied files import it.
- The MCP server reports the version from `cli/package.json` instead of a hard-coded `1.3.0`. The root and CLI packages are both 1.4.1.
- `Tooltip` sets `aria-describedby` on its child while open; `TextField` helper text is linked with `aria-describedby` and the input gets `aria-invalid` on error.
- `Menu`, `Select` and `Popover` reposition on scroll and window resize instead of measuring once during render.

### Fixed

- **MCP over stdio.** `npx matwind mcp` framed messages with LSP `Content-Length` headers. The MCP stdio transport is newline-delimited JSON-RPC, so Cursor and Claude Desktop never got a reply to `initialize`. It now reads and writes one JSON message per line.
- `Slider` rendered `NaN` widths when `max === min`.
- `Snackbar` restarted its auto-hide timer whenever an inline `onClose` changed identity.

### Migrating to 1.4.1

If you copied components with an earlier version, re-run `npx matwind add <component>` to get the new source (it overwrites the files of the components you name), then:

**1. Install `tailwind-merge`.** Without it the copied `src/lib/cn.ts` does not compile.

```bash
npm i tailwind-merge
```

**2. `Checkbox` / `Switch` `onChange` gets the real event.**

```tsx
// Before (1.3.x and earlier): a plain object
<Checkbox
  onChange={(e: { target: { checked: boolean } }) => setOn(e.target.checked)}
/>

// After (1.4.1): React.ChangeEvent<HTMLInputElement>
<Checkbox onChange={(e) => setOn(e.target.checked)} />
```

`e.target.checked` keeps working, so most code needs no change. Only code that typed the argument as `{ target: { checked: boolean } }`, or that built that object itself to call the handler, must be updated: use `React.ChangeEvent<HTMLInputElement>` as the type. `Switch` is the same. The event now also has `preventDefault`, `currentTarget` and the rest.

**3. `Radio` gains `onChange`.** It is called with the input's change event after the group has updated. `RadioGroup`'s `onChange` is unchanged and still receives the selected value as a string.

```tsx
<RadioGroup name="size" value={size} onChange={(value) => setSize(value)}>
  <Radio value="s" onChange={(e) => console.log(e.target.value)} />
</RadioGroup>
```

**4. Class order now decides conflicts.** `<Button className="px-2">` replaces the built-in `px-4`. If you relied on a built-in class winning over `className` because of stylesheet order, put it later in the class string.

## Earlier releases

Versions 1.1.0 to 1.4.0 (September 2026) added the Material 2 token set and ripple, the copy-paste components, the bilingual docs site with per-component playgrounds, `npx matwind add`, and the first `npx matwind mcp` server. They were not documented in a changelog; see the [git history](https://github.com/kejie1/matwind/commits/v1.4.0) for details.

[Unreleased]: https://github.com/kejie1/matwind/compare/v1.4.3...HEAD
[1.4.3]: https://github.com/kejie1/matwind/compare/v1.4.2...v1.4.3
[1.4.2]: https://github.com/kejie1/matwind/compare/v1.4.1...v1.4.2
[1.4.1]: https://github.com/kejie1/matwind/compare/v1.4.0...v1.4.1
