// Docs-only previews for the layout group. Not part of the CLI registry.
import { Container } from "../components/container";
import { ImageList, ImageListItem, ImageListItemBar } from "../components/image-list";
import { emit, type PlaygroundSpec } from "../playground";

export const previews: Record<string, PlaygroundSpec> = {
  container: {
    file: "container.tsx",
    note: ["宽度对标 MUI：xs 444、sm 600、md 900、lg 1200、xl 1536。", "Widths match MUI: xs 444, sm 600, md 900, lg 1200, xl 1536."],
    defaults: { maxWidth: "xs", disableGutters: false },
    controls: [
      { name: "maxWidth", kind: "select", options: ["xs", "sm", "md", "lg", "xl"] },
      { name: "disableGutters", kind: "boolean" },
    ],
    props: [
      ["maxWidth", '"xs" | "sm" | "md" | "lg" | "xl" | false', '"lg"'],
      ["disableGutters", "boolean", "", ["去掉 16/24px padding", "drop 16/24px padding"]],
    ],
    code: (p) => emit("Container", p, "Content"),
    Preview: ({ p }) => (
      <Container maxWidth={p.maxWidth} disableGutters={p.disableGutters} className="bg-[var(--md-action-hover)] py-2 text-center text-xs">
        Container maxWidth={p.maxWidth}
      </Container>
    ),
  },
  "image-list": {
    file: "image-list.tsx",
    note: ["标准 CSS grid，不做 masonry。", "Standard CSS grid. No masonry."],
    defaults: { cols: "3" },
    controls: [{ name: "cols", kind: "radio", options: ["2", "3"] }],
    props: [
      ["cols", "number", "2"],
      ["gap", "number", "4"],
      ["rowHeight", 'number | "auto"', "180"],
    ],
    code: (p) => `<ImageList cols={${p.cols}} gap={8} rowHeight={100}>\n  <ImageListItem>…</ImageListItem>\n</ImageList>`,
    Preview: ({ p }) => (
      <ImageList cols={Number(p.cols)} gap={8} rowHeight={100} className="w-72">
        {["#1976d2", "#9c27b0", "#2e7d32"].map((c) => (
          <ImageListItem key={c} rowHeight={100}>
            <div className="size-full" style={{ background: c }} />
            <ImageListItemBar title={c} />
          </ImageListItem>
        ))}
      </ImageList>
    ),
  },
};
