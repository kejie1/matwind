import { forwardRef, useEffect, useRef, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useMergeRefs } from "../lib/ref";

type Props = {
  open: boolean;
  onClose: () => void;
  anchor?: "left" | "right" | "top" | "bottom";
  children: ReactNode;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

export const Drawer = forwardRef<HTMLDialogElement, Props>(function Drawer({ open, onClose, anchor = "left", children, ...aria }, ref) {
  const local = useRef<HTMLDialogElement>(null);
  const setRef = useMergeRefs(local, ref);

  useEffect(() => {
    const el = local.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      {...aria}
      ref={setRef}
      className={cn("md-drawer", `md-drawer-${anchor}`)}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === local.current) onClose();
      }}
    >
      <div className="md-drawer-paper" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </dialog>
  );
});
Drawer.displayName = "Drawer";
