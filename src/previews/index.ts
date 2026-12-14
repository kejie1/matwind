import type { PlaygroundSpec } from "../playground";

/**
 * Docs-only playground specs, one lazy chunk per catalog group.
 * The CLI registry never reads this folder (scripts/build-registry.mjs walks src/components).
 */
export type PreviewMap = Record<string, PlaygroundSpec>;

const loaders: Record<string, () => Promise<{ previews: PreviewMap }>> = {
  inputs: () => import("./inputs"),
  "data-display": () => import("./data-display"),
  feedback: () => import("./feedback"),
  surfaces: () => import("./surfaces"),
  navigation: () => import("./navigation"),
  layout: () => import("./layout"),
  utils: () => import("./utils"),
};

const cache = new Map<string, PreviewMap>();

export function cachedPreviews(group: string): PreviewMap | undefined {
  return cache.get(group);
}

export async function loadPreviews(group: string): Promise<PreviewMap> {
  const hit = cache.get(group);
  if (hit) return hit;
  const load = loaders[group];
  if (!load) return {};
  const { previews } = await load();
  cache.set(group, previews);
  return previews;
}
