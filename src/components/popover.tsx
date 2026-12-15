import { forwardRef, useEffect, useRef, type ReactNode } from "react";
import { useAnchorBox } from "../lib/anchor";
import { cn } from "../lib/cn";
import { useMergeRefs } from "../lib/ref";

type AwayProps = { onClickAway: () => void; children: ReactNode };

export const ClickAwayListener = forwardRef<HTMLDivElement, AwayProps>(function ClickAwayListener(
  { onClickAway, children },
  ref,
) {
  const local = useRef<HTMLDivElement>(null);
  const setRef = useMergeRefs(local, ref);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!local.current?.contains(e.target as Node)) onClickAway();
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [onClickAway]);
  return <div ref={setRef}>{children}</div>;
});
ClickAwayListener.displayName = "ClickAwayListener";

type PopoverProps = {
  open: boolean;
  onClose: () => void;
  anchor: HTMLElement | null;
  children: ReactNode;
};

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(function Popover({ open, onClose, anchor, children }, ref) {
  const box = useRef<HTMLDivElement>(null);
  const setBox = useMergeRefs(box, ref);
  const place = useAnchorBox(open, open ? anchor : null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (box.current?.contains(t) || anchor?.contains(t)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, anchor]);

  const shown = open && !!anchor && !!place;
  const anchorRef = useRef(anchor);
  anchorRef.current = anchor;

  // Focus management (as MUI): move focus into the paper when it appears and give it back to the
  // anchor when it goes away. If the user already moved focus to some other control (e.g. clicked
  // away onto an input), leave it there.
  useEffect(() => {
    if (!shown) return;
    const el = box.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    el?.focus({ preventScroll: true });
    return () => {
      const active = document.activeElement;
      const lost = !active || active === document.body || !!el?.contains(active);
      if (!lost) return;
      const target = anchorRef.current?.isConnected ? anchorRef.current : opener;
      target?.focus({ preventScroll: true });
    };
  }, [shown]);

  if (!shown) return null;
  return (
    <div
      ref={setBox}
      tabIndex={-1}
      className={cn("rounded-[var(--md-radius)] bg-[var(--md-surface-8)] text-[var(--md-text)] shadow-[var(--md-elev-8)] outline-none")}
      style={{ position: "fixed", top: place.bottom + 8, left: place.left, zIndex: 1300 }}
    >
      {children}
    </div>
  );
});
Popover.displayName = "Popover";
