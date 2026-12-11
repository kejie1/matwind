import { useCallback, useRef, type MutableRefObject, type Ref } from "react";

type MaybeRef<T> = Ref<T> | undefined | null;

export function assignRef<T>(ref: MaybeRef<T>, node: T | null) {
  if (ref == null) return;
  if (typeof ref === "function") ref(node);
  else (ref as MutableRefObject<T | null>).current = node;
}

/** Stable callback that writes the node into every ref. Safe to pass to `ref={}`. */
export function useMergeRefs<T>(...refs: Array<MaybeRef<T> | MaybeRef<HTMLElement> | MaybeRef<SVGElement>>) {
  const latest = useRef(refs);
  latest.current = refs;
  return useCallback((node: T | null) => {
    for (const ref of latest.current) assignRef(ref as MaybeRef<T>, node);
  }, []);
}
