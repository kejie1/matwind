import { createContext, forwardRef, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useMergeRefs } from "../lib/ref";

/** Lets DialogTitle name its Dialog (aria-labelledby) without the caller wiring ids. */
const TitleCtx = createContext<{ id: string; register: (on: boolean) => void } | null>(null);

export const DialogTitle = forwardRef<HTMLHeadingElement, { children: ReactNode; id?: string }>(function DialogTitle(
  { children, id },
  ref,
) {
  const ctx = useContext(TitleCtx);
  const register = ctx?.register;
  useLayoutEffect(() => {
    if (!register || id) return;
    register(true);
    return () => register(false);
  }, [register, id]);
  return (
    <h2 ref={ref} id={id ?? ctx?.id} className="m-0 px-6 pb-0 pt-4 text-xl font-medium leading-[1.6] tracking-[0.0075em]">
      {children}
    </h2>
  );
});
DialogTitle.displayName = "DialogTitle";

export const DialogContent = forwardRef<HTMLDivElement, { children: ReactNode; className?: string }>(function DialogContent(
  { children, className },
  ref,
) {
  return (
    <div ref={ref} className={cn("px-6 py-5 text-[1rem] leading-[1.5] tracking-[0.00938em] text-[var(--md-text-secondary)]", className)}>
      {children}
    </div>
  );
});
DialogContent.displayName = "DialogContent";

export const DialogActions = forwardRef<HTMLDivElement, { children: ReactNode }>(function DialogActions({ children }, ref) {
  return (
    <div ref={ref} className="flex justify-end gap-2 px-2 py-2">
      {children}
    </div>
  );
});
DialogActions.displayName = "DialogActions";

export const DialogContentText = forwardRef<HTMLParagraphElement, { children: ReactNode }>(function DialogContentText(
  { children },
  ref,
) {
  return (
    <p ref={ref} className="m-0 text-base leading-[1.5] tracking-[0.00938em] text-[var(--md-text-secondary)]">
      {children}
    </p>
  );
});
DialogContentText.displayName = "DialogContentText";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  { open, onClose, children, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy },
  ref,
) {
  const local = useRef<HTMLDialogElement>(null);
  const setRef = useMergeRefs(local, ref);
  const titleId = useId();
  const [hasTitle, setHasTitle] = useState(false);
  const [title] = useState(() => ({ id: titleId, register: setHasTitle }));

  useEffect(() => {
    const el = local.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={setRef}
      className="md-dialog"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy ?? (hasTitle && !ariaLabel ? titleId : undefined)}
      aria-describedby={ariaDescribedBy}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === local.current) onClose();
      }}
    >
      <div className="md-dialog-paper" onClick={(e) => e.stopPropagation()}>
        <TitleCtx.Provider value={title}>{children}</TitleCtx.Provider>
      </div>
    </dialog>
  );
});
Dialog.displayName = "Dialog";
