// Docs-only previews for the surfaces group. Not part of the CLI registry.
import { Accordion, AccordionActions } from "../components/accordion";
import { AppBar, Toolbar } from "../components/app-bar";
import { Button } from "../components/button";
import { Card, CardActions, CardContent, CardHeader, CardMedia } from "../components/card";
import { IconButton } from "../components/icon-button";
import { Paper } from "../components/paper";
import { Typography } from "../components/typography";
import { IconMenu } from "../docs-ui";
import { emit, type PlaygroundSpec } from "../playground";

export const previews: Record<string, PlaygroundSpec> = {
  accordion: {
    file: "accordion.tsx · native details",
    defaults: { title: "Expansion panel 1", defaultOpen: true },
    controls: [
      { name: "title", kind: "text" },
      { name: "defaultOpen", kind: "boolean" },
    ],
    props: [
      ["title", "ReactNode", ""],
      ["defaultOpen", "boolean", ""],
      ["children", "ReactNode", "", ["展开内容", "expanded content"]],
    ],
    code: (p) => `<Accordion title="${p.title}"${p.defaultOpen ? " defaultOpen" : ""}>\n  Hidden until opened.\n</Accordion>`,
    Preview: ({ p }) => (
      <div className="w-full max-w-md">
        <Accordion key={String(p.defaultOpen) + p.title} title={p.title} defaultOpen={p.defaultOpen}>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit.
          <AccordionActions>
            <Button size="small">Cancel</Button>
            <Button size="small">Agree</Button>
          </AccordionActions>
        </Accordion>
      </div>
    ),
  },
  "app-bar": {
    file: "app-bar.tsx",
    note: [
      "Toolbar：dense 高 48px；默认 56px / sm 64px。disableGutters 去掉左右 padding。",
      "Toolbar: dense is 48px; default 56px / sm 64px. disableGutters removes horizontal padding.",
    ],
    defaults: { position: "static", color: "primary" },
    controls: [
      { name: "position", kind: "select", options: ["fixed", "sticky", "static", "relative"] },
      { name: "color", kind: "radio", options: ["primary", "default", "transparent"] },
    ],
    props: [
      ["position", '"fixed" | "sticky" | "static" | "relative"', '"static"'],
      ["color", '"primary" | "default" | "transparent"', '"primary"'],
    ],
    code: (p) => `<AppBar position="${p.position}" color="${p.color}">\n  <Toolbar>…</Toolbar>\n</AppBar>`,
    Preview: ({ p }) => (
      <div className="w-full overflow-hidden rounded-[var(--md-radius)] ring-1 ring-[var(--md-divider)]">
        <AppBar position={p.position === "fixed" || p.position === "sticky" ? "static" : p.position} color={p.color}>
          <Toolbar>
            <IconButton aria-label="menu" className="mr-2" style={{ color: "inherit" }}>
              <IconMenu />
            </IconButton>
            <Typography variant="h6" component="div" className="flex-1">
              News
            </Typography>
            <Button color="inherit">Login</Button>
          </Toolbar>
        </AppBar>
      </div>
    ),
  },
  card: {
    file: "card.tsx · Paper elevation 1",
    note: [
      "CardHeader：title / subheader。CardMedia：src 或 image。CardActionArea：整块可点。",
      "CardHeader: title / subheader. CardMedia: src or image. CardActionArea: the whole block is clickable.",
    ],
    defaults: {},
    controls: [],
    props: [],
    code: () => `<Card>\n  <CardHeader title="Title" subheader="September 14, 2016" />\n  <CardContent>Body</CardContent>\n  <CardActions>\n    <Button size="small">Share</Button>\n  </CardActions>\n</Card>`,
    Preview: () => (
      <Card className="w-72">
        <CardHeader title="Shrimp and Chorizo" subheader="September 14, 2016" />
        <CardMedia className="h-28 bg-[var(--md-primary)]" />
        <CardContent>This impressive paella is a perfect party dish.</CardContent>
        <CardActions>
          <Button size="small">Share</Button>
          <Button size="small">Learn more</Button>
        </CardActions>
      </Card>
    ),
  },
  paper: {
    file: "paper.tsx",
    defaults: { elevation: "2", variant: "elevation" },
    controls: [
      { name: "elevation", kind: "select", options: ["0", "1", "2", "4", "8", "24"] },
      { name: "variant", kind: "radio", options: ["elevation", "outlined"] },
    ],
    props: [
      ["elevation", "0 | 1 | 2 | 4 | 8 | 24", "1"],
      ["variant", '"elevation" | "outlined"', '"elevation"'],
    ],
    code: (p) => emit("Paper", { elevation: Number(p.elevation), variant: p.variant }, "Paper"),
    Preview: ({ p }) => (
      <Paper elevation={Number(p.elevation) as 0 | 1 | 2 | 4 | 8 | 24} variant={p.variant} className="p-4">
        Paper elevation {p.elevation}
      </Paper>
    ),
  },
};
