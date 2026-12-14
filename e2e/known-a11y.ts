import type { Result } from "axe-core";
import { catalog } from "../src/catalog";

/**
 * Accessibility problems that are known, tracked and deliberately not failing CI yet.
 * Each entry is scoped to ONE axe rule plus a precise match, so every other rule still
 * runs on the same nodes and any new problem fails the suite. Delete an entry once fixed.
 */
type Node = Result["nodes"][number];
export type KnownIssue = {
  rule: string;
  why: string;
  /** Route prefix filter (exact path, or prefix ending in "/"). */
  routes?: (path: string) => boolean;
  /** Matches a failing node. color-contrast nodes carry fgColor / bgColor in their check data. */
  match: (node: Node) => boolean;
};

const contrast = (n: Node) => (n.any[0]?.data ?? {}) as { fgColor?: string; bgColor?: string; contrastRatio?: number };
const pair = (fg: string, bgs: string[]) => (n: Node) => {
  const d = contrast(n);
  return d.fgColor === fg && (bgs.length === 0 || bgs.includes(d.bgColor ?? ""));
};
const html = (re: RegExp) => (n: Node) => re.test(n.html);
/** Needs AxeBuilder.options({ ancestry: true }): full DOM path selectors of the node. */
const ancestry = (re: RegExp) => (n: Node) => re.test((n.ancestry ?? []).flat().join(" "));

const GROUP_PAGES = new Set(["/components", ...catalog.map((g) => "/" + g.id)]);

export const knownIssues: KnownIssue[] = [
  // ---------- color-contrast: component theme (material.css tokens) ----------
  {
    rule: "color-contrast",
    // TODO(a11y/theme): --md-primary #1976d2 (MUI's default primary) is 4.60:1 on pure white, which
    // passes, but drops to 4.44:1 on the preview canvas (#fafbfc), 4.40:1 on MobileStepper's #fafafa
    // and 4.36:1 on the docs page background (#f8f9fa). Affects text/outlined buttons, tabs, links
    // and the docs "Copy" buttons. Fix by rendering previews/docs on #fff, or darken the primary (MUI's
    // primary.dark #1565c0 is 5.75:1) — a palette decision, so not changed here.
    why: "--md-primary text on off-white backgrounds",
    match: pair("#1976d2", ["#fafbfc", "#f8f9fa", "#fafafa"]),
  },
  {
    rule: "color-contrast",
    // TODO(a11y/theme): "selected" states draw primary text on an 8% primary tint: ToggleButton
    // (#e8f0f9 on the canvas, 4.0:1) and the selected Select option (#edf4fb, 4.14:1). Same as MUI;
    // needs a darker selected text color.
    why: "selected ToggleButton / Select option text",
    match: pair("#1976d2", ["#e8f0f9", "#edf4fb"]),
  },
  {
    rule: "color-contrast",
    // TODO(a11y/theme): letter Avatar default = white on --md-avatar #bdbdbd: 1.87:1 (MUI default).
    // Needs a darker default (e.g. #757575 is 4.61:1) — a visual change, left to the theme owner.
    why: "letter Avatar default colors",
    match: pair("#ffffff", ["#bdbdbd"]),
  },
  // ---------- other rules: docs site structure ----------
  {
    rule: "page-has-heading-one",
    // TODO(a11y/docs): the component index and group pages use <h3> section titles with no <h1>.
    why: "group/index pages have no h1",
    routes: (p) => GROUP_PAGES.has(p),
    match: () => true,
  },
  {
    rule: "heading-order",
    // TODO(a11y/docs): landing page footer jumps to <h4>. The Typography preview renders h1–h6 on
    // purpose as a demo, so it will always "skip" levels.
    why: "landing footer h4 / Typography demo headings",
    routes: (p) => p === "/" || p === "/data-display/typography",
    match: html(/^<h4/),
  },
  {
    rule: "empty-table-header",
    // TODO(a11y/docs): the Api table on /docs has an empty first column header.
    why: "docs Api table empty th",
    routes: (p) => p === "/docs",
    match: html(/^<th[^>]*><\/th>$/),
  },
  {
    rule: "label",
    // TODO(a11y/docs): the live thumbnails on the component index render real Checkbox / Switch
    // inputs (inside a link) without labels. Thumbnails should be inert/decorative.
    why: "component index thumbnails",
    routes: (p) => GROUP_PAGES.has(p),
    match: ancestry(/ > a(:nth-child\(\d+\))? > div/),
  },
];

export function unexpected(violations: Result[], path: string): Result[] {
  const out: Result[] = [];
  for (const v of violations) {
    const nodes = v.nodes.filter(
      (n) => !knownIssues.some((k) => k.rule === v.id && (!k.routes || k.routes(path)) && k.match(n)),
    );
    if (nodes.length) out.push({ ...v, nodes });
  }
  return out;
}

export function describeViolations(violations: Result[]) {
  return violations
    .flatMap((v) =>
      v.nodes.map((n) => {
        const d = contrast(n);
        const extra = v.id === "color-contrast" ? ' (' + d.fgColor + ' on ' + d.bgColor + ' = ' + d.contrastRatio + ':1)' : "";
        return '[' + v.id + '] ' + n.target.join(" ") + extra + '\n    ' + n.html.slice(0, 200);
      }),
    )
    .join("\n");
}
