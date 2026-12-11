# matwind

Open-source Material 2 components you copy into a React + Tailwind app.

Looks like [`@mui/material`](https://mui.com/material-ui/) **9.3.1 default light**. No Emotion, no `sx`, no `@mui/*`. **MIT licensed.**

```bash
npx matwind add button
```

Writes `src/components/`, `src/lib/`, and `src/material.css` into the current project. Import the CSS once. Override with `className` (`cn` uses `tailwind-merge`, so a later utility wins: `className="px-2"` replaces a built-in `px-4`). Run `npm install tailwind-merge` once. Dynamic pixels: `style`. Theme: `--md-*`.

Agents: `npx matwind mcp` (same add).

`add` copies source from the git tag `v` + the CLI version in `cli/package.json`, not from `main`.

- **Docs:** clone and `npm run dev` (http://localhost:5177/)
- **Source:** https://github.com/kejie1/matwind

Struck-through catalog names are out of scope (Autocomplete, Box, Grid, Stack, DatePicker, DataGrid, dark mode).

## License

MIT
