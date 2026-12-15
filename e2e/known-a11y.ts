import type { Result } from "axe-core";

/**
 * Accessibility problems that are known, tracked and deliberately not failing CI.
 * Each entry is scoped to ONE axe rule plus a precise match, so every other rule still
 * runs on the same nodes and any new problem fails the suite. Delete an entry once fixed.
 *
 * Currently EMPTY: every page (light and dark) passes axe-core with no exceptions. Add an entry
 * only with a written reason, e.g.
 *   { rule: "color-contrast", why: "...", routes: (p) => p === "/x", match: (n) => n.html.startsWith("<span") }
 */
type Node = Result["nodes"][number];
export type KnownIssue = {
  rule: string;
  why: string;
  /** Route filter (exact path match or any predicate). */
  routes?: (path: string) => boolean;
  /** Matches a failing node. color-contrast nodes carry fgColor / bgColor in their check data. */
  match: (node: Node) => boolean;
};

const contrast = (n: Node) => (n.any[0]?.data ?? {}) as { fgColor?: string; bgColor?: string; contrastRatio?: number };

export const knownIssues: KnownIssue[] = [];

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
