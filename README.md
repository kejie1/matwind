# matwind

Open-source Material 2 components you copy into a React + Tailwind app, in the style of shadcn/ui.

Looks like [`@mui/material`](https://mui.com/material-ui/) **9.3.1 default light**. No Emotion, no `sx`, no `@mui/*`. **MIT licensed.**

- **Docs and live demos:** https://material-kit.huangchuandong520.workers.dev
- **Changelog and migration notes:** [CHANGELOG.md](./CHANGELOG.md)
- **npm:** [`matwind`](https://www.npmjs.com/package/matwind)

## What it is

matwind is not a dependency you import. The CLI copies the component source (React 18, Tailwind v4, TypeScript) into your project, so you own the code and can edit it. Override styles with `className`; dynamic pixel values go in `style`; theme with the `--md-*` CSS variables.

## Quick start

Requires Node 18+, and a React 18 project with Tailwind v4.

```bash
npx matwind add button
npm install tailwind-merge   # once; cn() uses it
```

`add` writes into the current project:

- `src/components/`, the components you asked for plus the components they use
- `src/lib/`, helpers such as `cn`
- `src/material.css`, the Material 2 tokens (copied once)

Import the CSS once, in your CSS entry:

```css
@import "./material.css";
```

Then use the component:

```tsx
import { Button } from "./components/button";

<Button variant="contained">Save</Button>
```

`cn` uses `tailwind-merge`, so a later utility wins: `className="px-2"` replaces a built-in `px-4`. You can add several components at once: `npx matwind add button dialog select`.

## MCP (for AI agents)

`npx matwind mcp` runs a stdio MCP server (newline-delimited JSON-RPC) with one tool, `add`, which does the same as `npx matwind add` in the agent's working directory. Add this to your MCP client config (Cursor: `.cursor/mcp.json`; Claude Desktop: `claude_desktop_config.json`):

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

`add` copies source from the git tag `v` + the CLI version in `cli/package.json` (for example `v1.4.1`), not from `main`, so a published CLI always copies the code it was released with. A missing tag is an error; there is no fallback to `main`. Two environment variables change that:

| Variable | Effect |
| --- | --- |
| `MATWIND_REF` | Copy from this branch or tag of `kejie1/matwind` instead of `v<version>`, e.g. `MATWIND_REF=main npx matwind add button`. |
| `MATWIND_ROOT` | Read the source from a local checkout of this repo instead of GitHub, e.g. `MATWIND_ROOT=~/code/matwind npx matwind add button`. When set, `MATWIND_REF` is not used. |

## Development

```bash
npm ci
npm run dev      # docs site at http://localhost:5177/
npm run build    # type-check and build the docs site
npm run check    # test the CLI and the MCP server
```

Struck-through catalog names are out of scope (Autocomplete, Box, Grid, Stack, DatePicker, DataGrid, dark mode).

## Releasing

Bump the version in `cli/package.json` and `package.json`, update [CHANGELOG.md](./CHANGELOG.md), then push a tag that matches: `git tag v1.2.3 && git push origin v1.2.3`. GitHub Actions publishes the CLI to npm.

## License

MIT
