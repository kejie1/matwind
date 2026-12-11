import { useLayoutEffect, useState } from "react";

export type AnchorBox = { top: number; left: number; width: number; bottom: number };

/** Viewport box of `el`, refreshed on scroll and resize while `open`. */
export function useAnchorBox(open: boolean, el: HTMLElement | null): AnchorBox | null {
  const [box, setBox] = useState<AnchorBox | null>(null);
  useLayoutEffect(() => {
    if (!open || !el) {
      setBox(null);
      return;
    }
    const update = () => {
      const r = el.getBoundingClientRect();
      const next = { top: r.top, left: r.left, width: r.width, bottom: r.bottom };
      setBox((prev) =>
        prev && prev.top === next.top && prev.left === next.left && prev.width === next.width && prev.bottom === next.bottom
          ? prev
          : next,
      );
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, el]);
  return box;
}
