# matwind

Copy Material 2 components into your React + Tailwind app. Like shadcn/ui, but Material: no Emotion, no `sx`, no `@mui/*`. Looks like `@mui/material` 9.3.1 default light.

- Docs and live demos: https://material-kit.huangchuandong520.workers.dev
- Source and issues: https://github.com/kejie1/matwind
- Changelog and migration notes: https://github.com/kejie1/matwind/blob/main/CHANGELOG.md

Requires Node 18+. Components need React 18 and Tailwind v4.

## Usage

### `npx matwind add <component>...`

```bash
npx matwind add button
npx matwind add dialog select tabs
npm install tailwind-merge   # once
```

Copies the component source into the current directory:

- `src/components/`: the components you asked for, plus the components they depend on
- `src/lib/`: helpers such as `cn`
- `src/material.css`: the Material 2 tokens (copied once)

Import the CSS once in your CSS entry (`@import "./material.css";`), then import components from `./components/<name>`. Override styles with `className`; later utilities win (`tailwind-merge`).

Files of the components you name are overwritten. Dependency files that already exist are skipped. Commit your work before re-running `add`.

### `npx matwind mcp`

Starts a stdio MCP server for AI agents. It exposes one tool, `add` (argument `components`: an array of component ids), which does the same as `npx matwind add` in the agent's working directory.

## MCP client config

Cursor (`.cursor/mcp.json` in the project, or `~/.cursor/mcp.json`) and Claude Desktop (`claude_desktop_config.json`) use the same block:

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

## Environment variables

`add` copies source from the git tag `v<version>` of this package (for example `v1.4.1`), not from `main`. If that tag does not exist, it fails instead of falling back to `main`.

| Variable | Effect |
| --- | --- |
| `MATWIND_REF` | Copy from this branch or tag of `kejie1/matwind` instead of `v<version>`. |
| `MATWIND_ROOT` | Read the source from a local checkout of the repo instead of GitHub. When set, `MATWIND_REF` is not used. |

## License

MIT
